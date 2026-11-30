# 데이터베이스 정규화 및 보안 아키텍처 (`v1.5`)

[← 메인 README로 돌아가기](../README.md)

---

## 1. 기존 단일 테이블(`snippets`)의 문제점 분석

기존 `v1.0 ~ v1.4`에서는 모든 데이터를 `snippets` 단일 테이블(`id`, `user_id`, `title`, `language`, `code`, `updated_at`)에 저장하고 있었습니다. 이 구조는 다음과 같은 **데이터베이스 정규화 위배**와 **보안 위협**을 내포하고 있었습니다.

### 1) 정규화 규칙 위배 및 이상 현상 (Anomalies)
- **갱신/삽입 이상 (Update & Insertion Anomaly)**:
  - 식별 키가 단순 자동 증가/랜덤 `id`에만 의존하여, 동일한 사용자가 같은 파일명(`main_script`)으로 저장을 누를 때마다 기존 파일이 갱신되지 않고 중복 레코드가 무한히 쌓이는 무결성 문제가 발생했습니다.
- **제3정규형(3NF) 및 도메인 무결성 위배**:
  - `'python'`, `'javascript'`, `'cpp'` 등 언어 식별자와 런타임 정보가 정규화된 참조 테이블 없이 매 행마다 일반 문자열로 중복 저장되어, 허용되지 않은 임의의 언어 문자열이 삽입될 수 있었습니다.
- **사용자 엔티티와 코드 데이터의 혼재**:
  - 인증 시스템(`auth.users`)과 서비스 도메인 내 사용자 프로필(`profiles`)이 분리되지 않은 채 코드 테이블이 직접 사용자 식별자를 중복 보유하고 있었습니다.

### 2) 보안 및 네트워크 노출 위협
- **사용자 식별 정보와 대용량 코드 뭉치(Blob)의 단일 테이블 혼재**:
  - 저장된 파일 목록 모달을 열 때마다 `SELECT * FROM snippets`가 호출되어, 단순 파일 제목만 필요한 시점에도 **사용자의 모든 소스 코드 원문(`code`) 전체와 `user_id`가 한 번에 네트워크 페이로드로 노출**되었습니다.
- **Keep-Alive 핑의 사용자 테이블 접근**:
  - DB 비활성 중지를 막기 위한 주기적 핑이 실제 사용자 코드가 담긴 테이블을 직접 조회하는 구조였습니다.

---

## 2. 개선된 정규화 데이터베이스 구조도 (ERD)

사용자 인증(`auth.users`), 사용자 프로필(`profiles`), 언어 마스터(`languages`), 파일 메타데이터(`code_files`), 그리고 실제 코드 본문(`code_contents`)을 **4개의 정규화된 테이블로 분리**하고 엄격한 **RLS(Row Level Security)**를 적용한 구조입니다.

```mermaid
erDiagram
    AUTH_USERS ||--|| PROFILES : "1:1 계정-프로필 매핑 (Trigger)"
    PROFILES ||--o{ CODE_FILES : "1:N 파일 소유 (owner_id)"
    LANGUAGES ||--o{ CODE_FILES : "1:N 언어 참조 (language_id)"
    CODE_FILES ||--|| CODE_CONTENTS : "1:1 메타데이터-코드원문 격리 (file_id)"

    AUTH_USERS {
        uuid id PK "Supabase Auth 고유 식별자"
        jsonb raw_user_meta_data "GitHub OAuth 메타데이터"
    }

    PROFILES {
        uuid id PK,FK "auth.users(id) 참조"
        text username "표시 사용자명 (GitHub ID)"
        text avatar_url "프로필 아바타 URL"
        timestamptz created_at "생성 일시"
        timestamptz updated_at "수정 일시"
    }

    LANGUAGES {
        text id PK "언어 코드 (python, java, cpp, kotlin)"
        text display_name "표시명 (Python 3.11, Java 17 등)"
        text runtime_version "컨테이너 런타임 버전"
        text file_extension "파일 확장자 (.py, .java, .cpp, .kt)"
        boolean is_active "활성화 여부"
    }

    CODE_FILES {
        uuid id PK "파일 고유 식별자"
        uuid owner_id FK "profiles(id) 참조 (소유자)"
        text language_id FK "languages(id) 참조"
        text title "파일명 (owner_id+title+language_id UNIQUE)"
        timestamptz created_at "생성 일시"
        timestamptz updated_at "최종 메타데이터 수정 일시"
    }

    CODE_CONTENTS {
        uuid file_id PK,FK "code_files(id) 참조 (ON DELETE CASCADE)"
        text code "격리 보관된 실제 소스 코드 본문"
        timestamptz updated_at "최종 코드 본문 수정 일시"
    }
```

---

## 3. 정규화 및 보안 격리 설계의 핵심 효과

```mermaid
flowchart LR
    subgraph Before["기존 비정규화 구조 (v1.0 ~ v1.4)"]
        S["snippets 단일 테이블\n(user_id + title + language + code 전체 혼재)"]
    end

    subgraph After["신규 정규화 및 보안 격리 구조 (v1.5)"]
        P["1. profiles\n(사용자 프로필 격리)"]
        L["2. languages\n(언어 마스터 3NF 정규화)"]
        CF["3. code_files\n(파일 목록용 경량 메타데이터)"]
        CC["4. code_contents\n(엄격 격리된 소스 코드 원문)"]

        P --> CF
        L --> CF
        CF --> CC
    end

    Before ==>|"정규화 및 수직 분할"| After
```

1. **목록 조회 시 코드 원문 유출 원천 차단 (Lazy Loading & 수직 분할)**
   - 사용자가 **[목록]** 버튼을 누르면 `code_files` 테이블에서 `id, title, language_id, updated_at` 메타데이터만 가져옵니다.
   - 실제 소스 코드(`code_contents.code`)는 사용자가 목록에서 **특정 파일을 클릭해 열 때만** 해당 `file_id` 단건에 대해 RLS 소유권 검증을 거쳐 로드됩니다.
2. **동일 파일 덮어쓰기(Upsert) 및 삭제(Cascade Delete) 무결성 보장**
   - `code_files`에 `UNIQUE (owner_id, title, language_id)` 제약 조건을 부여하여, 같은 파일명으로 저장 시 중복 행이 생성되지 않고 기존 파일의 메타데이터와 `code_contents` 본문이 깔끔하게 업데이트(덮어쓰기)됩니다.
   - 파일을 삭제할 때는 `ON DELETE CASCADE`에 의해 `code_files`와 `code_contents`가 원자적으로 함께 삭제됩니다.
3. **계층별 Row Level Security (RLS) 이중 방어**
   - `profiles`: `auth.uid() = id`인 본인만 조회 및 수정 가능 (타 사용자의 프로필 목록 열람 차단)
   - `code_files`: `auth.uid() = owner_id`인 본인 파일만 조회/생성/수정/삭제 가능
   - `code_contents`: 부모 테이블인 `code_files`의 `owner_id`가 `auth.uid()`와 일치하는지 서브쿼리(`EXISTS`)로 교차 검증하여, 타인의 `file_id`를 추측하더라도 코드 원문에 절대 접근할 수 없도록 차단
   - `languages`: 공개 읽기 전용(`SELECT`) 마스터 테이블로 설정하여, GitHub Actions의 24시간 Keep-Alive 핑(`.github/workflows/supabase-keepalive.yml`)이 사용자 데이터 테이블을 전혀 건드리지 않고 `languages` 테이블만 조회하도록 보안성 향상

---

## 4. Supabase 데이터베이스 적용 방법

1. [Supabase 대시보드](https://supabase.com/dashboard) 접속 → 프로젝트 선택
2. 좌측 메뉴에서 **[SQL Editor]** → **[New query]** 클릭
3. 레포지토리의 **[`supabase/schema.sql`](../supabase/schema.sql)** 파일 내용을 전체 복사하여 붙여넣고 **[Run]** 클릭
   - *(※ `schema.sql` 내부에 자동 마이그레이션 스크립트가 포함되어 있어, 기존 `snippets` 테이블에 저장되어 있던 코드들도 손실 없이 `profiles`, `code_files`, `code_contents`로 자동 이관됩니다.)*
