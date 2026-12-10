# 버전 이력 관리 (Changelog)

[← 메인 README로 돌아가기](../README.md)

본 문서는 초기 `v1.0` 코드를 기준으로 각 버전에서 해결한 문제점, 수정 전/후 비교 및 인프라·보안 개선 내역을 축약 없이 상세히 기록합니다.

---

## v2.0 (현재 버전)
기존 **v1.9** 기준 **대량 동시 요청 제어를 위한 Redis FIFO Queue + 비동기 Worker 아키텍처 전환 및 프론트엔드 실시간 대기 순번 폴링 UI**가 반영되었습니다.

1. **프론트엔드 비동기 Job 제출·폴링 및 대기열 혼잡(`503`) 대응 (`src/App.jsx`)**
   - 코드 실행 및 예제 채점 요청을 기존 동기 방식(`POST /api/execute`)에서 비동기 큐 방식(`POST /api/jobs` → `202 Accepted` → `GET /api/jobs/{job_id}` 350ms 폴링)으로 전환.
   - 작업이 대기열에 있을 때 콘솔에 **`실행 대기열(Redis Queue) 대기 중... (현재 대기 순번: #N)`**, 실행이 시작되면 **`격리 샌드박스 워커에서 코드 실행 중...`** 상태를 실시간 표시.
   - 대기열 상한(`MAX_QUEUE_SIZE=20`) 초과로 `503 Service Unavailable` 수신 시 명확한 혼잡 안내 메시지 출력.

2. **Phase 2 백엔드(`cloud-ide-backend v2.0`) 자원 다이어트 및 멀티 프로젝트 인프라 설계 완료**
   - `redis:7-alpine` + 독립 `worker` 컨테이너 분리, API 게이트웨이(`was`)의 Docker 소켓 제거(보안 격리 강화), 중복 `ide-duckdns` 컨테이너 제거 및 전 컨테이너 `mem_limit` 상한 적용(실측 상주 RAM 합계 91.3MB).
   - 단일 프리티어 EC2에서 복수 프로젝트를 0원으로 공존시키기 위한 [`docs/MULTI_PROJECT_NGINX_GUIDE.md`](https://github.com/Solvexa-HQ/cloud-ide-backend/blob/main/docs/MULTI_PROJECT_NGINX_GUIDE.md) 작성.

---

## v1.9
기존 **v1.8** 기준 **Phase 3 Stage 1 기초 채점(원클릭 예제 PASS/FAIL 검증), 풀이 완료(✅) 기록 및 해결률 UI, 그리고 Phase 3 채점 설계 문서 전용 레포지토리(`Solvexa-HQ/code-judge-engine`) 구축**이 반영되었습니다.

1. **원클릭 예제 채점 및 PASS/FAIL 리포트 UI 구현 (`src/utils/judgeEvaluator.js`, `src/App.jsx`, `src/data/sampleProblems.js`)**
   - 20개 전 문제에 `expectedOutputs` 배열을 정의하고, 4개 언어(`Python`, `Java`, `C++`, `Kotlin`) 기본 코드의 출력 형식을 한 줄에 1테스트케이스씩 출력되도록 통일.
   - 언어별 출력 포맷 차이(따옴표, 콤마 공백, `True`/`true` 대소문자)를 흡수하는 `normalizeOutputValue` 및 `evaluateProblemOutput` 구현.
   - 문제가 선택되어 있을 때 상단에 **`예제 채점`** 버튼을 제공하고, 실행 결과를 대조해 콘솔에 **`테스트 N: 통과 (PASS)` / `실패 (FAIL)` — 기댓값 vs 출력값** 리포트 카드를 표시.

2. **풀이 완료(✅) 기록 및 해결률 진행 바 구현 (`src/components/ProblemPanel.jsx`, `supabase/schema.sql`)**
   - 모든 예제를 통과하면 로컬 스토리지(`solvexa_solved_problems_*`)에 즉시 저장하고, 로그인 사용자는 Supabase `solved_problems` 테이블(RLS 소유자 격리 적용)과 동기화.
   - 문제 패널 상단에 **풀이 진행률 바(`N / 20 해결 · %`)**, 풀이 상태 필터(`전체` / `미해결` / `✅ 해결됨`), 각 문제 카드 및 상세 화면의 **`✅ 완료`** 배지 추가.

3. **Phase 3 채점 설계 문서 레포지토리 신설 (`Solvexa-HQ/code-judge-engine`)**
   - Stage 1(기초 출력 비교) → Stage 2(서버 측 테스트 하네스 주입 검증) → Stage 3(비동기 채점 큐 & 정밀 측정) 진화 아키텍처, 6대 판정 코드(`AC/WA/TLE/MLE/RE/CE`) 기준, 제출 DB 확장 ERD를 정리한 문서 전용 레포지토리를 신설하고 그룹 메인 허브에 연동.

---

## v1.8
기존 **v1.7** 기준 **표준 입력(`stdin`) 실행 지원, 실행 시간(`ms`)·상태 배지 UI 추가, 그리고 EC2 백엔드 인프라의 Phase 2 전용 레포지토리 분리**가 반영되었습니다.

1. **표준 입력(`stdin`) 파이핑 및 실행 메타데이터 표시 (`src/App.jsx` & EC2 WAS)**
   - **기존 (v1.7)**: `input()`, `Scanner`, `cin`, `readln()` 등 표준 입력을 요구하는 코드 실행 시 입력값이 없어 EOF 에러가 발생했으며, 실행 소요 시간과 종료 상태를 한눈에 구분하기 어려웠음.
   - **변경 (v1.8)**:
     - 하단 콘솔 영역을 **`[실행 결과]` / `[입력값 (stdin)]`** 탭 구조로 개선하고 입력값 유무 표시(인디고 점) 및 지우기(`Eraser`) 버튼 추가.
     - 백엔드에서 `STDIN_B64` 환경 변수로 표준 입력(최대 `16KB`, Null Byte 차단)을 안전하게 전달하여 `/workspace/input.txt`로 리다이렉션 실행 (Python/Java/C++/Kotlin 4개 언어 `stdin` 스모크 테스트 통과).
     - 실행 완료 시 콘솔 헤더에 **종료 상태 배지**(`성공`, `오류 (Exit N)`, `시간 초과`)와 **실행 시간(`execution_time_ms`)**을 실시간 표시.

2. **Phase 2 백엔드 레포지토리 분리 및 `Solvexa-HQ` 그룹 구조 재편**
   - 코딩 문제 UI가 Phase 1(`cloud-web-ide`)에 통합됨에 따라, 기존 EC2 인스턴스 내부에만 존재하던 백엔드 실행 서버(`app/main.py`), `Dockerfile`, `jvm-sandbox/Dockerfile`, `docker-compose.yml`(`.env` 시크릿 분리), `nginx.conf.example`을 **[`Solvexa-HQ/cloud-ide-backend`](https://github.com/Solvexa-HQ/cloud-ide-backend)** 레포지토리(Phase 2)로 정식 분리 및 버전 관리화.
   - 그룹 메인 허브(`Solvexa-HQ/solvexa-platform` 및 `Solvexa-HQ/.github`)의 3단계 로드맵을 `Phase 1(Web IDE & 문제 UI)` → `Phase 2(백엔드 & Docker 샌드박스)` → `Phase 3(코딩 검증 프로세스)` 구조로 최신화.

---

## v1.7
기존 **v1.6.1** 기준 **임의의 사용자 코드 입력으로 발생할 수 있는 SQL Injection · Command Injection · 무단 RCE · 컨테이너 탈출 · DoS 공격에 대응하는 전 계층 보안 하드닝(Hardening)**이 반영되었습니다.

1. **AWS EC2 백엔드 서버 보안 하드닝 (`~/ide-was/app/main.py`)**
   - **서버 측 Supabase JWT 토큰 검증 (`401 Unauthorized`)**: 프론트엔드 UI 차단을 우회한 외부 `curl`·Postman 직접 호출을 원천 차단하기 위해 `Authorization: Bearer <token>` 헤더를 Supabase Auth API(`/auth/v1/user`)로 검증하도록 강제.
   - **OS Command Injection 원천 차단**: 사용자 코드를 쉘 커맨드 문자열에 보간하지 않고 환경 변수(`CODE_B64`)로만 전달하여 완전히 고정된 상수 쉘 커맨드만 실행.
   - **최소 권한 비루트(Non-Root) 격리 샌드박스**: `user="65534:65534"`(nobody), `read_only=True`, `cap_drop=["ALL"]`, `security_opt=["no-new-privileges:true"]`, `network_disabled=True`, `tmpfs` 용량 제한(`/workspace` 32MB, `/tmp` 16MB `noexec`) 적용 (4개 언어 스모크 테스트 완료).
   - **DoS 및 리소스 남용 방어**: 사용자당 분당 최대 15회 Rate Limiting(`429`), 코드 입력 최대 `32KB`(`413`), 출력 로그 최대 `64KB` 절삭, CORS 허용 도메인 화이트리스트 제한.

2. **프론트엔드 보안 토큰 연동 및 입력값 사전 정제 (`src/App.jsx`)**
   - `/api/execute` 요청 시 현재 Supabase 세션의 JWT 액세스 토큰을 `Authorization` 헤더에 첨부하고, `401`·`413`·`429` 응답에 대한 안내 메시지 추가.
   - 파일명 정제(`sanitizeFileTitle`: 경로 순회 `..`, `/`, `\`, Null Byte, 위험 특수문자 제거) 및 코드 32KB 상한·Null Byte 사전 검증 추가.

3. **Supabase DB 레벨 `CHECK` 제약 조건 보강 (`supabase/schema.sql`)**
   - PostgREST 파라미터 바인딩(SQL Injection 방어) + RLS에 더해, DB 레벨에서 `code_files.title` 경로 순회·제어문자 정규식 차단 및 `code_contents.code` 64KB·Null Byte 차단 제약 조건 추가.

4. **보안 아키텍처 문서 신설 (`docs/SECURITY.md`)**
   - 4계층 보안 방어 흐름도(Mermaid) 및 위협별 대응 현황 문서화.

---

## v1.6.1
기존 **v1.6** 기준 **코딩테스트 문제 데이터 대폭 확장(4종 → 20종) 및 문제 패널 탐색 UX 강화**가 반영되었습니다.

1. **코딩테스트 문제 풀 확장 (`src/data/sampleProblems.js`, 총 20문제)**
   - 기존 4문제에서 알고리즘 실전 유형을 아우르는 **총 20문제**로 확장:
     - **Lv.1 (8문제)**: 두 수의 합, 올바른 괄호, 완주하지 못한 선수, K번째 수, 유효한 팰린드롬, 예산 최대 지원 부서, 소수 개수 찾기, 달리기 경주 순위 추월
     - **Lv.2 (7문제)**: 격자 미로 최단 거리(BFS), 기능 개발 배포 수(큐), 가장 큰 수 만들기(정렬), 타겟 넘버(DFS), 연속 부분 수열의 합(투 포인터), 더 맵게(최소 힙), 회의실 최대 배정(그리디)
     - **Lv.3 (5문제)**: 정수 삼각형(DP), 네트워크 연결 요소(그래프), 입국심사(이분 탐색), 가장 긴 증가하는 부분 수열(LIS), 최단 시간 배달 가능 마을 수(다익스트라)
   - 모든 문제의 4개 언어(`Python 3.11`, `Java 17`, `C++ GCC`, `Kotlin 1.9`) 기본 코드를 실전 연습에 적합한 **함수 스켈레톤 + TODO 주석 + 예제 테스트 실행 코드** 형식으로 정비.

2. **문제 패널 검색 및 탐색 UX 강화 (`src/components/ProblemPanel.jsx`)**
   - 난이도 필터 칩에 실시간 문제 수 표시(`전체 (20)`, `Lv.1 (8)`, `Lv.2 (7)`, `Lv.3 (5)`).
   - 검색 입력창 우측에 검색어 즉시 초기화(`X`) 버튼 추가.
   - 문제 상세 뷰 하단에 **이전 문제 / 다음 문제** 이동 바 및 현재 인덱스(`n / 20`) 표시 추가.

---

## v1.6
기존 **v1.5** 기준 **프로그래머스 스타일 3분할 코딩테스트 UI 개편 및 모바일 최적화 왼쪽 상단 문제 검색·열기 확장 토글 패널**이 반영되었습니다.

1. **프로그래머스 스타일 3분할 워크스페이스 레이아웃 적용 (`src/App.jsx`)**
   - **기존 (v1.5)**: 에디터 좌측 + 실행 결과 콘솔 우측의 2분할 구조로, 코딩 문제를 보면서 코드를 작성하기 어려웠음.
   - **변경 (v1.6)**:
     - **데스크톱 / 폴더블 펼침 (`>= 768px`)**: 좌측 **문제 칸** + 우측 상단 **코드 입력 칸**(파일명 탭 바 포함) + 우측 하단 **실행 결과 칸**의 3분할 구조로 재배치.
     - 좌우(문제 칸 ↔ 코드/결과 칸) 및 상하(코드 입력 칸 ↔ 실행 결과 칸) 경계선에 드래그 리사이즈 핸들을 추가하여 사용자가 원하는 비율로 자유롭게 조절 가능.

2. **모바일 친화적 왼쪽 상단 확장 토글 및 문제 검색·상세 패널 구현 (`src/components/ProblemPanel.jsx`)**
   - 상단 헤더 최좌측에 **`문제` 확장 토글 버튼**(`PanelLeftOpen` / `PanelLeftClose`)을 배치.
   - **모바일 (`< 768px`)**: 평상시에는 코드 입력 칸과 하단 실행 결과 칸에 화면을 온전히 할당하고, 왼쪽 상단 `문제` 토글 클릭 시 좌측 오버레이 슬라이드 드로어가 열려 문제를 검색·열람한 뒤 즉시 에디터로 복귀 가능.
   - **문제 검색 및 필터링**: 문제 번호, 제목, 알고리즘 태그 검색 및 난이도(`전체`, `Lv.1`, `Lv.2`, `Lv.3`) 필터 지원.
   - **문제 상세 및 기본 코드 연동**: 문제 설명, 제한사항, 입출력 예 테이블을 표시하며, `기본 코드 불러오기` 버튼 및 언어 전환 시 현재 언어(`Python`, `Java`, `C++`, `Kotlin`)에 맞는 문제 스타터 코드를 에디터에 자동 반영.

3. **샘플 코딩테스트 문제 데이터 모듈 분리 (`src/data/sampleProblems.js`)**
   - 추후 2단계 코딩 문제 사이트(Supabase `problems` 테이블 등) 연동 시 API로 손쉽게 교체할 수 있도록 Lv.1~Lv.3 샘플 문제 4종과 4개 언어별 기본 코드를 별도 모듈로 분리.

---

## v1.5
기존 **v1.4** 기준 **데이터베이스 정규화(1NF~3NF), 사용자 프로필 및 코드 본문 보안 격리(수직 분할 + RLS), 그리고 ERD 구조도 문서화(`docs/DATABASE_SCHEMA.md`)**가 반영되었습니다.

1. **기존 `snippets` 단일 테이블의 정규화 위배 및 보안 위협 해결**
   - **문제 배경**:
     - 기존에는 사용자 식별자(`user_id`), 파일명(`title`), 언어 문자열(`language`), 대용량 소스 코드 본문(`code`)이 단일 테이블에 모두 혼재되어 있었음.
     - 이로 인해 ① 동일 파일명 저장 시 수정(Update)되지 않고 중복 행이 무한 생성되는 이상 현상(Anomaly), ② 언어 속성 중복 텍스트 저장(3NF 위배), ③ 파일 목록만 조회할 때도 사용자의 모든 소스 코드 원문 전체가 네트워크 페이로드로 노출되는 보안 위협이 존재했음.
   - **해결 방법 (4개 정규화 테이블로 분리 및 `supabase/schema.sql` 작성)**:
     - **`profiles`**: `auth.users`와 1:1 매핑되는 사용자 프로필 전용 테이블 분리 (OAuth 가입 시 Trigger 자동 생성).
     - **`languages`**: 지원 언어(`python`, `javascript`, `cpp`) 마스터 테이블 분리로 제3정규형(3NF) 및 참조 무결성(FK) 확보.
     - **`code_files`**: 파일 목록 조회용 경량 메타데이터(`id`, `owner_id`, `language_id`, `title`, `updated_at`) 테이블 분리 및 `UNIQUE(owner_id, title, language_id)` 제약 조건을 통한 동일 파일 덮어쓰기(Upsert) 보장.
     - **`code_contents`**: 실제 소스 코드 원문(`code`)을 `code_files`와 1:1(`file_id` PK/FK, `ON DELETE CASCADE`)로 물리적 수직 분할하여, 목록 조회 시 코드가 노출되지 않고 특정 파일 선택 시에만 단건 로드되도록 격리.

2. **계층별 Row Level Security (RLS) 보안 정책 및 Keep-Alive 핑 보안 강화**
   - `profiles`, `code_files`, `code_contents` 모두 소유자(`auth.uid()`)만 조회·수정·삭제할 수 있도록 엄격한 RLS 정책 적용.
   - `.github/workflows/supabase-keepalive.yml`의 24시간 주기 DB 핑 대상 테이블을 사용자 코드 테이블에서 공개 읽기 전용 마스터 테이블인 `languages`로 변경하여 보안성 강화.

3. **프론트엔드(`src/App.jsx`) 정규화 스키마 연동 및 파일 삭제 기능 추가**
   - 파일 저장 시 `code_files`(메타데이터) + `code_contents`(코드 원문) 2단계 Upsert 적용 및 목록 모달 내 파일 삭제(`Trash2` 버튼) 기능 추가 (스키마 적용 전 환경을 위한 하위 호환 폴백 포함).

4. **데이터베이스 ERD 구조도 및 마이그레이션 가이드 문서화 (`docs/DATABASE_SCHEMA.md`)**
   - Mermaid `erDiagram` 기반 정규화 DB 구조도 및 전/후 비교 아키텍처 다이어그램을 작성하고 메인 `README.md` 및 그룹 허브 레포지토리에 반영.

5. **지원 프로그래밍 언어 4종(Python 3.11, Java 17, C++ GCC, Kotlin 1.9) 개편 및 EC2 JVM 샌드박스 구축**
   - 기존 Node.js(JavaScript)를 제외하고 코딩 테스트 및 알고리즘 학습 핵심 언어인 **Java 17 (OpenJDK)**과 **Kotlin 1.9**를 추가하여 총 4개 언어 체제로 개편.
   - AWS EC2 서버에 `eclipse-temurin:17-jdk-alpine` 및 `kotlin-compiler-1.9.24` 기반의 전용 격리 이미지(`ide-jvm-sandbox:latest`)를 빌드하고, 빠른 컴파일을 위한 C1 JIT 최적화 플래그(`-XX:TieredStopAtLevel=1`) 및 컨테이너 리소스 제한 적용.
   - 프론트엔드에 `@codemirror/lang-java` 문법 하이라이팅 추가 및 `supabase/schema.sql`의 `languages` 마스터 테이블 시드 데이터를 4개 언어로 업데이트.

---

## v1.4
기존 **v1.3** 기준 **Solvexa-HQ 그룹(Organization) 레포지토리 전환, 가이드 문서 체계화(`docs/`), 협업용 환경 변수 템플릿 추가 및 메인 허브 레포지토리 분리 설계**가 반영되었습니다.

1. **그룹 레포지토리(`Solvexa-HQ/cloud-web-ide`) 전환 및 메인 허브 레포지토리(`Solvexa-HQ/solvexa-platform`) 분리 생성**
   - 개인 레포지토리에서 공동작업 및 포트폴리오 관리를 위해 `Solvexa-HQ` Organization 하위로 원격 저장소(`origin`)를 전환.
   - 전체 플랫폼(1~3단계)을 안내하는 메인 진입점 레포지토리 **[`Solvexa-HQ/solvexa-platform`](https://github.com/Solvexa-HQ/solvexa-platform)**을 별도 생성하여 분리하고, 본 레포지토리는 **1단계(Cloud Web IDE)** 완성에 집중하도록 문서를 구성.

2. **상세 가이드 문서 폴더(`docs/`) 분리 및 내용 보강**
   - 메인 `README.md`의 가독성을 높이면서도 기존에 작성된 기술/운영 노하우가 누락되지 않도록 `docs/` 폴더 하위에 4종의 상세 문서(`ARCHITECTURE.md`, `INFRA_AND_DEPLOYMENT.md`, `COLLABORATION_GUIDE.md`, `CHANGELOG.md`)로 체계화하고 상호 링크 연결.

3. **공동작업 지원용 `.env.example` 템플릿 및 협업 가이드 추가**
   - 실제 시크릿 값을 노출하지 않고도 새로운 팀원이 클론 직후 `cp .env.example .env`로 필요한 환경 변수(`VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, `VITE_API_BASE_URL`)를 즉시 파악할 수 있도록 템플릿 파일 추가.

4. **Supabase 무료 플랜 자동 일시 중지(Auto-Pause) 방지 스케줄러 추가 (`.github/workflows/supabase-keepalive.yml`)**
   - 7일 이상 DB 활동이 없을 때 Supabase 프로젝트가 일시 중지되는 문제를 막기 위해, EC2나 로컬 PC가 꺼져 있어도 GitHub Actions에서 24시간마다 한 번씩 DB(`snippets` 테이블 1건 조회)에 연결 후 종료하는 Keep-Alive 자동화 워크플로우 구축.

---

## v1.3
기존 **v1.2** 기준 **AWS S3 프로덕션 빌드(`dist/`) 생성, GitHub Actions 기반 S3 자동 배포(CI/CD) 구축, CloudFront 캐시 운영 정책 정립 및 과거 Git 커밋 히스토리 보안 초기화**가 반영되었습니다.

1. **AWS S3 정적 배포용 프로덕션 빌드(`dist/`) 구성**
   - `npm run build`를 통해 S3 정적 웹 호스팅에 즉시 업로드 가능한 최적화된 `dist/` 번들 생성.
   - **보안 조치**: 빌드 결과물(`dist/assets/index-*.js`)에는 프론트엔드 통신을 위해 환경 변수가 인라인으로 번들링되므로, `.gitignore`를 통해 Git 저장소에는 절대 업로드되지 않고 로컬 수동 업로드 또는 GitHub Actions에서 직접 S3로만 전송되도록 격리.

2. **GitHub Actions 기반 AWS S3 자동 배포 파이프라인 구축 (`.github/workflows/deploy.yml`)**
   - `main` 브랜치에 Push 시 자동으로 `npm ci` → `npm run build` (`dist/` 생성) → `aws s3 sync dist/ s3://<버킷명> --delete`를 수행하는 CI/CD 워크플로우 추가.
   - **보안 설계**: 워크플로우 파일 내에는 어떠한 AWS 키나 서버 주소도 하드코딩하지 않으며, 모든 민감 정보(`VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, `VITE_API_BASE_URL`, `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`, `AWS_S3_BUCKET`)는 **GitHub Repository Secrets**(`${{ secrets.* }}`)를 통해서만 안전하게 주입.

3. **AWS CloudFront(HTTPS) 24시간 캐시 정책 및 무효화(Invalidation) 가이드 추가**
   - S3 앞단에 연결된 CloudFront의 기본 24시간 캐시(TTL) 동작 원리와, 즉시 반영이 필요할 때 AWS 콘솔에서 `/*` 경로로 1회성 무효화(Invalidation)를 실행하는 절차 문서화.

4. **과거 Git 커밋 히스토리 보안 클린업 (History Sanitization)**
   - `.env` 분리 이전에 작성되었던 과거 커밋 로그(Diff)에 남아 있던 백엔드 도메인 흔적을 원천 제거하기 위해 고아 브랜치(`git checkout --orphan`) 기반으로 커밋 히스토리를 깨끗하게 재초기화하고 강제 Push(`git push -f`) 완료.

---

## v1.2
기존 **v1.1** 기준 **백엔드 도메인 보안 은폐 및 EC2 재시작 시 유동 퍼블릭 IP 변경 대응(DDNS 자동 갱신)** 설정이 반영되었습니다.

1. **EC2 백엔드 API 주소 환경 변수(`.env`) 분리 및 은폐**
   - **문제 배경**: `src/App.jsx` 코드 내에 `const API_BASE_URL = 'https://...duckdns.org'` 형태로 EC2 주소가 하드코딩되어 있어, 공개 GitHub 저장소를 통해 임의의 외부인이나 봇이 백엔드 주소를 수집해 무분별한 코드 실행 요청을 보낼 위험이 존재함.
   - **해결 방법**: `API_BASE_URL` 값을 Git 추적에서 제외된 `.env` 파일의 `VITE_API_BASE_URL`로 분리하고, `src/App.jsx`에서는 `import.meta.env.VITE_API_BASE_URL`로 참조하도록 수정하여 GitHub 소스 코드에서 백엔드 도메인을 은폐.

2. **EC2 재시작 시 유동 퍼블릭 IP 변경 대응 (DuckDNS DDNS 자동 업데이트 적용)**
   - **문제 배경**: 비용 절약을 위해 유료 고정 IP(AWS Elastic IP, 시간당 과금 발생)를 쓰지 않고 기본 퍼블릭 IP를 사용하면, EC2 인스턴스를 중지(Stop)했다가 다시 시작(Start)할 때마다 퍼블릭 IP가 매번 변경되어 도메인 연결이 끊어지는 문제 발생.
   - **해결 방법**:
     - 무료 DDNS(동적 DNS) 서비스인 DuckDNS의 업데이트 API를 호출하는 쉘 스크립트(`~/duckdns.sh`)를 EC2 내부에 작성.
     - EC2의 `crontab`에 `@reboot sleep 10 && ~/duckdns.sh`(부팅 10초 뒤 자동 실행)와 `*/5 * * * * ~/duckdns.sh`(5분 주기 동기화)를 등록하여, EC2를 껐다 켤 때마다 프론트엔드 `.env` 수정 없이 항상 동일한 도메인으로 새로운 퍼블릭 IP에 자동 연결되도록 해결.

---

## v1.1
기존 **v1.0** 기준 **비로그인 코드 실행 차단, EC2 오프라인 시 무한 대기 방지, 코드 주석/린트 개선 및 `.gitignore` 보안 강화**가 반영되었습니다.

1. **비로그인 상태 코드 실행 차단 (보안 및 리소스 보호)**
   - **기존 (v1.0)**: 로그인 여부와 관계없이 누구나 상단 `실행` 버튼 또는 에디터 내 `Ctrl+Enter` 단축키로 EC2 서버에 코드 실행 요청을 보낼 수 있었음.
   - **변경 (v1.1)**:
     - 로그인 전(`!user`)에는 상단 `실행` 버튼을 비활성화(`disabled={!user || isRunning}`)하고 비활성화 전용 스타일(`disabled:cursor-not-allowed`, `disabled:text-slate-400`) 및 안내 툴팁(`로그인이 필요합니다`)을 적용.
     - 에디터 단축키(`Ctrl+Enter` / `Cmd+Enter`)로 실행을 시도할 경우에도 `handleExecute` 함수 진입 시점에 `if (!user)`를 검사하여 API 호출을 차단하고 콘솔에 `"코드를 실행하려면 먼저 로그인해주세요."` 안내 메시지 출력.

2. **AWS EC2 서버 OFF 대응 및 무한 대기 방지 (타임아웃 처리)**
   - **기존 (v1.0)**: 비용 절감을 위해 EC2 인스턴스가 중지(OFF)된 상태에서 `실행` 버튼을 누르면 `fetch` 요청에 타임아웃이 없어 브라우저 기본 네트워크 타임아웃까지 무한정 대기(`컨테이너 샌드박스에서 실행 중...`)하는 문제 발생.
   - **변경 (v1.1)**:
     - `AbortController`와 `setTimeout`(7,000ms = 7초)을 도입하여 응답 지연 시 요청을 즉시 중단(`controller.abort()`)하고 로딩 상태(`isRunning`)를 해제.
     - 타임아웃(`AbortError`), 네트워크 연결 실패, 또는 게이트웨이 오류(`502`~`504`) 발생 시 `"서버가 비활성화되었거나 인터넷 연결이 불안정합니다."` 메시지를 콘솔에 명확히 출력하도록 예외 처리 강화.

3. **코드 가독성 개선 및 정적 분석(ESLint) 오류 해결**
   - 각 파일(`src/App.jsx`, `src/supabaseClient.js`, `src/main.jsx`, `vite.config.js`)의 상태, 함수, UI 영역별로 역할을 설명하는 간결한 한글 주석 추가.
   - `useEffect`보다 아래에 선언되어 호이스팅 린트 오류(`react-hooks/immutability`)를 유발하던 `fetchSnippets` 함수를 `useCallback`으로 감싸고 `useEffect` 상단으로 이동하여 ESLint 오류 완벽 해결.

4. **`.gitignore` 보안 강화**
   - `.env` 및 모든 환경 변수 파생 파일(`.env.*`, `.env.local` 등, 단 `!.env.example` 제외), AWS/SSH 개인키 및 인증서(`*.pem`, `*.key`, `*.ppk`, `*.crt`, `*.p12`, `*.pfx`, `.aws/`), 클라우드 인증 정보 파일(`*credentials*.json`, `*secret*`, `.supabase/`)이 GitHub 원격 저장소에 업로드되지 않도록 차단 규칙 대폭 강화.

---

## v1.0 (초기 버전)
- Python 3.11, Node.js 20, C++ (GCC) 지원 CodeMirror 6 기반 웹 에디터 및 언어별 기본 템플릿 구현
- AWS EC2 백엔드 서버(`/api/execute`) 연동 코드 실행 및 콘솔 토글 UI 구현
- Supabase GitHub OAuth 로그인/로그아웃 및 코드 스니펫 클라우드 저장(`snippets` 테이블) / 불러오기 모달 구현
- 모바일 가상 키보드(`visualViewport`) 대응 뷰포트 리사이징 및 빠른 특수문자 입력 바(`QUICK_SYMBOLS`) 구현
