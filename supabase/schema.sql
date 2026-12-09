-- ============================================================================
-- Solvexa-HQ | Cloud Web IDE (v1.5)
-- 정규화(1NF~3NF) 및 보안 격리(RLS)가 적용된 데이터베이스 스키마 마이그레이션 SQL
-- 실행 위치: Supabase Dashboard -> SQL Editor -> New Query -> 붙여넣기 후 Run
-- ============================================================================

-- 1. 지원 프로그래밍 언어 마스터 테이블 (제3정규형: 언어 속성 중복 제거 및 도메인 무결성 보장)
CREATE TABLE IF NOT EXISTS public.languages (
    id TEXT PRIMARY KEY,                      -- 언어 식별자 ('python', 'java', 'cpp', 'kotlin')
    display_name TEXT NOT NULL,               -- UI 표시 이름 ('Python 3.11', 'Java 17', 'C++ (GCC)', 'Kotlin 1.9')
    runtime_version TEXT NOT NULL,            -- 실행 컨테이너 런타임 버전
    file_extension TEXT NOT NULL,             -- 기본 파일 확장자 ('.py', '.java', '.cpp', '.kt')
    is_active BOOLEAN NOT NULL DEFAULT true,  -- 활성화 여부
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 기본 지원 언어 4종(Python, Java, C++, Kotlin) 시드 데이터 삽입 및 갱신
INSERT INTO public.languages (id, display_name, runtime_version, file_extension, is_active)
VALUES
    ('python', 'Python 3.11', '3.11', '.py', true),
    ('java', 'Java 17', 'OpenJDK 17', '.java', true),
    ('cpp', 'C++ (GCC)', 'GCC 13', '.cpp', true),
    ('kotlin', 'Kotlin 1.9', '1.9.24 (JVM 17)', '.kt', true)
ON CONFLICT (id) DO UPDATE
SET
    display_name = EXCLUDED.display_name,
    runtime_version = EXCLUDED.runtime_version,
    file_extension = EXCLUDED.file_extension,
    is_active = EXCLUDED.is_active;

-- 기존 javascript 파일이 없다면 javascript 언어 행 비활성화 또는 정리
DELETE FROM public.languages
WHERE id = 'javascript'
  AND NOT EXISTS (SELECT 1 FROM public.code_files WHERE language_id = 'javascript');


-- 2. 사용자 프로필 테이블 (인증 계정 auth.users와 코드 데이터 간의 결합도 분리 및 개인정보 격리)
CREATE TABLE IF NOT EXISTS public.profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    username TEXT,                            -- GitHub 사용자명 또는 표시 이름
    avatar_url TEXT,                          -- 프로필 이미지 URL
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 신규 GitHub OAuth 로그인 시 자동으로 profiles 행을 생성하는 트리거 함수
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = public
AS $$
BEGIN
    INSERT INTO public.profiles (id, username, avatar_url, updated_at)
    VALUES (
        NEW.id,
        COALESCE(NEW.raw_user_meta_data->>'user_name', NEW.raw_user_meta_data->>'name', 'developer'),
        NEW.raw_user_meta_data->>'avatar_url',
        now()
    )
    ON CONFLICT (id) DO UPDATE
    SET
        username = EXCLUDED.username,
        avatar_url = EXCLUDED.avatar_url,
        updated_at = now();
    RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- 기존 auth.users 계정이 있다면 profiles 테이블로 백필(Backfill)
INSERT INTO public.profiles (id, username, avatar_url)
SELECT
    id,
    COALESCE(raw_user_meta_data->>'user_name', raw_user_meta_data->>'name', 'developer'),
    raw_user_meta_data->>'avatar_url'
FROM auth.users
ON CONFLICT (id) DO NOTHING;


-- 3. 코드 파일 메타데이터 테이블 (목록 조회 시 코드 원문 노출 방지 및 파일 단위 개체 무결성 보장)
CREATE TABLE IF NOT EXISTS public.code_files (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    owner_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    language_id TEXT NOT NULL REFERENCES public.languages(id) ON UPDATE CASCADE,
    title TEXT NOT NULL CHECK (
        char_length(trim(title)) > 0
        AND char_length(title) <= 100
        AND position(E'\x00' in title) = 0
        AND title !~ '(\.\.|[/\\<>:"|?*])'
    ),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    -- 동일 사용자가 같은 언어로 동일한 파일명을 중복 생성하지 않도록 복합 유니크 제약(갱신 이상 해결)
    CONSTRAINT uq_code_files_owner_title_lang UNIQUE (owner_id, title, language_id)
);

CREATE INDEX IF NOT EXISTS idx_code_files_owner_updated
    ON public.code_files (owner_id, updated_at DESC);


-- 4. 격리된 코드 본문 스토리지 테이블 (메타데이터와 대용량 코드 Blob의 물리적 분리)
CREATE TABLE IF NOT EXISTS public.code_contents (
    file_id UUID PRIMARY KEY REFERENCES public.code_files(id) ON DELETE CASCADE,
    code TEXT NOT NULL DEFAULT '' CHECK (
        octet_length(code) <= 65536
        AND position(E'\x00' in code) = 0
    ),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 기존 테이블에도 보안 CHECK 제약 조건(용량 폭탄·경로 순회·Null Byte 차단)을 안전하게 보강
ALTER TABLE public.code_files DROP CONSTRAINT IF EXISTS chk_code_files_title_safe;
ALTER TABLE public.code_files
    ADD CONSTRAINT chk_code_files_title_safe CHECK (
        char_length(trim(title)) > 0
        AND char_length(title) <= 100
        AND position(E'\x00' in title) = 0
        AND title !~ '(\.\.|[/\\<>:"|?*])'
    );

ALTER TABLE public.code_contents DROP CONSTRAINT IF EXISTS chk_code_contents_size_safe;
ALTER TABLE public.code_contents
    ADD CONSTRAINT chk_code_contents_size_safe CHECK (
        octet_length(code) <= 65536
        AND position(E'\x00' in code) = 0
    );


-- ============================================================================
-- 5. 기존 비정규화 테이블(snippets) 데이터 자동 이관 (존재할 경우에만 안전하게 마이그레이션)
-- ============================================================================
DO $$
DECLARE
    rec RECORD;
    v_file_id UUID;
BEGIN
    IF EXISTS (
        SELECT 1 FROM information_schema.tables
        WHERE table_schema = 'public' AND table_name = 'snippets'
    ) THEN
        FOR rec IN
            SELECT DISTINCT ON (user_id, title, language)
                user_id, title, language, code, updated_at
            FROM public.snippets
            WHERE user_id IS NOT NULL
            ORDER BY user_id, title, language, updated_at DESC
        LOOP
            -- 프로필 존재 보장
            INSERT INTO public.profiles (id, username)
            VALUES (rec.user_id, 'developer')
            ON CONFLICT (id) DO NOTHING;

            -- 파일 메타데이터 삽입 또는 갱신
            INSERT INTO public.code_files (owner_id, language_id, title, updated_at)
            VALUES (
                rec.user_id,
                CASE WHEN rec.language IN ('python', 'javascript', 'cpp') THEN rec.language ELSE 'python' END,
                COALESCE(NULLIF(trim(rec.title), ''), 'main_script'),
                COALESCE(rec.updated_at, now())
            )
            ON CONFLICT (owner_id, title, language_id) DO UPDATE
            SET updated_at = EXCLUDED.updated_at
            RETURNING id INTO v_file_id;

            -- 분리된 코드 본문 저장
            INSERT INTO public.code_contents (file_id, code, updated_at)
            VALUES (v_file_id, COALESCE(rec.code, ''), COALESCE(rec.updated_at, now()))
            ON CONFLICT (file_id) DO UPDATE
            SET code = EXCLUDED.code, updated_at = EXCLUDED.updated_at;
        END LOOP;

        -- 이관 완료 후 기존 비정규화 테이블(snippets) 제거
        DROP TABLE IF EXISTS public.snippets;
    END IF;
END;
$$;


-- ============================================================================
-- 6. Row Level Security (RLS) 보안 정책 설정 (소유자 외 데이터 접근 원천 차단)
-- ============================================================================

ALTER TABLE public.languages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.code_files ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.code_contents ENABLE ROW LEVEL SECURITY;

-- [languages] 누구나 지원 언어 목록 조회 가능 (Keep-Alive 핑 용도로도 안전하게 사용), 수정 불가
DROP POLICY IF EXISTS "Languages are viewable by everyone" ON public.languages;
CREATE POLICY "Languages are viewable by everyone"
    ON public.languages FOR SELECT
    USING (true);

-- [profiles] 본인 프로필만 조회·생성·수정 가능 (타 사용자 프로필 열람 및 유출 차단)
DROP POLICY IF EXISTS "Users can view own profile" ON public.profiles;
CREATE POLICY "Users can view own profile"
    ON public.profiles FOR SELECT
    USING (auth.uid() = id);

DROP POLICY IF EXISTS "Users can insert own profile" ON public.profiles;
CREATE POLICY "Users can insert own profile"
    ON public.profiles FOR INSERT
    WITH CHECK (auth.uid() = id);

DROP POLICY IF EXISTS "Users can update own profile" ON public.profiles;
CREATE POLICY "Users can update own profile"
    ON public.profiles FOR UPDATE
    USING (auth.uid() = id)
    WITH CHECK (auth.uid() = id);

-- [code_files] 본인 소유 파일 메타데이터만 조회·생성·수정·삭제 가능
DROP POLICY IF EXISTS "Users can view own code files" ON public.code_files;
CREATE POLICY "Users can view own code files"
    ON public.code_files FOR SELECT
    USING (auth.uid() = owner_id);

DROP POLICY IF EXISTS "Users can insert own code files" ON public.code_files;
CREATE POLICY "Users can insert own code files"
    ON public.code_files FOR INSERT
    WITH CHECK (auth.uid() = owner_id);

DROP POLICY IF EXISTS "Users can update own code files" ON public.code_files;
CREATE POLICY "Users can update own code files"
    ON public.code_files FOR UPDATE
    USING (auth.uid() = owner_id)
    WITH CHECK (auth.uid() = owner_id);

DROP POLICY IF EXISTS "Users can delete own code files" ON public.code_files;
CREATE POLICY "Users can delete own code files"
    ON public.code_files FOR DELETE
    USING (auth.uid() = owner_id);

-- [code_contents] 해당 file_id의 소유자(code_files.owner_id = auth.uid())만 코드 원문 조회·저장·수정·삭제 가능
DROP POLICY IF EXISTS "Users can view own code contents" ON public.code_contents;
CREATE POLICY "Users can view own code contents"
    ON public.code_contents FOR SELECT
    USING (
        EXISTS (
            SELECT 1 FROM public.code_files cf
            WHERE cf.id = code_contents.file_id AND cf.owner_id = auth.uid()
        )
    );

DROP POLICY IF EXISTS "Users can insert own code contents" ON public.code_contents;
CREATE POLICY "Users can insert own code contents"
    ON public.code_contents FOR INSERT
    WITH CHECK (
        EXISTS (
            SELECT 1 FROM public.code_files cf
            WHERE cf.id = code_contents.file_id AND cf.owner_id = auth.uid()
        )
    );

DROP POLICY IF EXISTS "Users can update own code contents" ON public.code_contents;
CREATE POLICY "Users can update own code contents"
    ON public.code_contents FOR UPDATE
    USING (
        EXISTS (
            SELECT 1 FROM public.code_files cf
            WHERE cf.id = code_contents.file_id AND cf.owner_id = auth.uid()
        )
    )
    WITH CHECK (
        EXISTS (
            SELECT 1 FROM public.code_files cf
            WHERE cf.id = code_contents.file_id AND cf.owner_id = auth.uid()
        )
    );

DROP POLICY IF EXISTS "Users can delete own code contents" ON public.code_contents;
CREATE POLICY "Users can delete own code contents"
    ON public.code_contents FOR DELETE
    USING (
        EXISTS (
            SELECT 1 FROM public.code_files cf
            WHERE cf.id = code_contents.file_id AND cf.owner_id = auth.uid()
        )
    );


-- ============================================================================
-- 7. Phase 3 기초 채점 연동: 사용자별 문제 해결 완료(✅) 기록 테이블 및 RLS
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.solved_problems (
    owner_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    problem_id INTEGER NOT NULL CHECK (problem_id > 0),
    language_id TEXT NOT NULL REFERENCES public.languages(id) ON UPDATE CASCADE,
    solved_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    PRIMARY KEY (owner_id, problem_id)
);

ALTER TABLE public.solved_problems ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can view own solved problems" ON public.solved_problems;
CREATE POLICY "Users can view own solved problems"
    ON public.solved_problems FOR SELECT
    USING (auth.uid() = owner_id);

DROP POLICY IF EXISTS "Users can insert own solved problems" ON public.solved_problems;
CREATE POLICY "Users can insert own solved problems"
    ON public.solved_problems FOR INSERT
    WITH CHECK (auth.uid() = owner_id);

DROP POLICY IF EXISTS "Users can update own solved problems" ON public.solved_problems;
CREATE POLICY "Users can update own solved problems"
    ON public.solved_problems FOR UPDATE
    USING (auth.uid() = owner_id)
    WITH CHECK (auth.uid() = owner_id);
