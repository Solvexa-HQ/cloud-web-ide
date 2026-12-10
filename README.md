# Cloud Web IDE (`cloud-web-ide`)

> **[Solvexa-HQ 메인 프로젝트 허브 (`solvexa-platform`)](https://github.com/Solvexa-HQ/solvexa-platform) — Phase 1: Cloud Web IDE**  
> AWS(S3, CloudFront, EC2 컨테이너 샌드박스)와 Supabase를 활용하여 모바일(폴더블 포함), 태블릿, 데스크톱 환경 어디서나 코드를 작성·실행·저장할 수 있는 크로스플랫폼 클라우드 웹 IDE입니다.

---

## 1. 프로젝트 소개

**Cloud Web IDE**는 별도의 로컬 개발 환경 구축 없이 웹 브라우저에서 즉시 코드를 작성하고 실행할 수 있는 클라우드 기반 통합 개발 환경입니다.  
본 레포지토리(`Solvexa-HQ/cloud-web-ide`)는 Solvexa-HQ 웹 코딩 플랫폼의 **1단계(Web IDE) 전용 레포지토리**로서, 에디터 UX·원격 코드 실행·클라우드 스니펫 저장 및 배포 자동화를 담당합니다.

### 주요 기능 상세
- **다중 언어 코드 실행 및 표준 입력(`stdin`) 지원 ([Phase 2: `cloud-ide-backend`](https://github.com/Solvexa-HQ/cloud-ide-backend) 연동)**
  - **Python 3.11, Java 17 (OpenJDK), C++ (GCC), Kotlin 1.9** 총 4종 언어의 문법 하이라이팅(CodeMirror 6)과 언어별 기본 템플릿 코드를 제공합니다.
  - 하단 콘솔에서 **`[실행 결과]` / `[입력값 (stdin)]`** 탭을 전환하여 `input()`, `Scanner`, `cin`, `readln()`용 테스트 입력을 안전하게 전달할 수 있으며, 실행 완료 시 **성공/오류/시간 초과 상태 배지**와 **실행 시간(`ms`)**을 표시합니다.
- **사용자 인증 및 실행 권한 제어 (Supabase Auth)**
  - GitHub OAuth 소셜 로그인을 지원합니다.
  - 무분별한 서버 리소스 호출 및 비인가 사용자의 EC2 샌드박스 악용을 방지하기 위해, **로그인 전에는 실행 버튼(`disabled`) 및 단축키(`Ctrl+Enter`) 실행을 원천 차단**합니다.
- **클라우드 코드 파일 관리 및 정규화 DB 보안 격리 (Supabase PostgreSQL)**
  - 기존 단일 비정규화 테이블(`snippets`)에서 발생하던 사용자 식별자·메타데이터·대용량 코드 원문 혼재 문제를 해결하기 위해, **`profiles`(사용자 프로필) · `languages`(언어 마스터) · `code_files`(파일 메타데이터) · `code_contents`(격리된 코드 본문)** 4개 테이블로 정규화(1NF~3NF) 및 수직 분할을 적용했습니다.
  - 목록 조회 시에는 코드 원문을 제외한 메타데이터만 로드하고, 특정 파일을 선택할 때만 RLS(Row Level Security) 소유권 검증을 거쳐 단건 코드 본문을 가져오며, 동일 파일명 덮어쓰기(Upsert) 및 삭제(Cascade Delete)를 지원합니다.
- **EC2 서버 비활성화(절전) 감지 및 무한 대기 방지**
  - 비용 절약을 위해 AWS EC2 서버가 자주 중지(OFF)되는 운영 환경에 맞추어, `AbortController` 기반 **15초 타임아웃**(Java/Kotlin JVM 컴파일 시간 고려)을 적용했습니다.
  - 서버가 꺼져 있거나 네트워크가 불안정할 때 무한 로딩에 빠지지 않고 `"서버가 비활성화되었거나 인터넷 연결이 불안정합니다."`라는 명확한 안내 메시지를 콘솔에 출력합니다.
- **원클릭 예제 채점(PASS/FAIL) 및 풀이 완료(✅) 기록 ([Phase 3: `code-judge-engine`](https://github.com/Solvexa-HQ/code-judge-engine) Stage 1 적용)**
  - 문제가 열려 있을 때 상단의 **`예제 채점`** 버튼을 클릭하면 실행 결과(`stdout`)를 줄 단위로 정규화하여 문제별 `expectedOutputs`와 1:1 비교하고, 테스트별 **`통과 (PASS)` / `실패 (FAIL)` (기댓값 vs 출력값)** 리포트를 콘솔에 출력합니다.
  - 모든 예제를 통과하면 로컬 스토리지 및 Supabase `solved_problems` 테이블에 풀이 완료 상태가 기록되어 문제 목록에 **✅ 완료 배지**와 **해결률(`N / 20`) 진행 바**가 표시됩니다.
- **프로그래머스 스타일 3분할 코딩테스트 UI 및 모바일/폴더블 최적화**
  - 데스크톱/태블릿(폴더블 펼침) 환경에서는 **좌측 문제 칸 / 우측 상단 코드 입력 칸 / 우측 하단 실행 결과 칸**의 3분할 레이아웃과 드래그 리사이즈 핸들을 제공합니다.
  - 모바일 환경을 고려하여 **왼쪽 상단 `문제` 확장 토글 버튼**을 배치했으며, 클릭 시 오버레이 슬라이드 드로어가 열려 문제 번호·제목·알고리즘 태그·난이도별 검색과 문제 상세 열람 및 언어별 기본 코드 불러오기가 가능합니다.
  - `window.visualViewport` API를 감지하여 모바일 가상 키보드가 올라올 때 에디터 높이를 동적으로 재계산하고, 빠른 기호 입력 바(`Tab`, `{}`, `()`, `[]`, `;`, `←`, `→` 등)를 제공합니다.
- **AWS S3 + CloudFront 정적 호스팅 및 GitHub Actions 자동 배포 (CI/CD)**
  - `main` 브랜치에 코드가 Push될 때마다 GitHub Actions가 프로덕션 번들(`dist/`)을 빌드하여 AWS S3 버킷에 자동 동기화하며, CloudFront를 통해 HTTPS 보안 연결로 서비스됩니다.

### 기술 스택
| 분류 | 기술 및 라이브러리 | 상세 역할 |
| :--- | :--- | :--- |
| **Frontend Core** | React 19, Vite 8 | 컴포넌트 상태 관리 및 고속 번들링 빌드 |
| **Code Editor** | CodeMirror 6 (`@uiw/react-codemirror`) | Python/Java/C++/Kotlin 문법 하이라이팅, One Dark 테마, `Mod-Enter` 단축키 바인딩 |
| **Styling & Icons** | Tailwind CSS v4, Lucide React | 모바일/태블릿/데스크톱 반응형 레이아웃 및 아이콘 UI |
| **Auth & Database** | Supabase (`@supabase/supabase-js`) | GitHub OAuth 사용자 인증 및 정규화 4대 테이블(`profiles`, `languages`, `code_files`, `code_contents`) CRUD |
| **Execution Backend** | AWS EC2 + DuckDNS (DDNS) | 원격 코드 실행 컨테이너 샌드박스 API 및 유동 퍼블릭 IP 도메인 자동 매핑 |
| **Hosting & CI/CD** | AWS S3, AWS CloudFront, GitHub Actions | 정적 웹 호스팅, HTTPS CDN 캐싱(24h TTL), `main` 브랜치 자동 빌드·배포 |

---

## 2. 프로젝트 구조 및 파일별 역할

```text
fold-ide-web/
├── .github/
│   └── workflows/
│       ├── deploy.yml                # GitHub Actions 기반 AWS S3 자동 빌드 및 배포 워크플로우
│       └── supabase-keepalive.yml    # Supabase 무료 플랜 7일 비활성 일시 중지 방지용 24시간 주기 DB 핑 워크플로우
├── docs/                             # 1단계 Web IDE 상세 기술/운영 가이드 문서 폴더
│   ├── ARCHITECTURE.md               # Web IDE 내부 동작 흐름 및 AWS/Supabase 시스템 아키텍처
│   ├── DATABASE_SCHEMA.md            # DB 정규화(1NF~3NF) 및 보안 격리(RLS) 설계 구조도(ERD)
│   ├── SECURITY.md                   # SQLi · Command Injection · 비루트 샌드박스 · JWT 인증 다층 보안 가이드
│   ├── INFRA_AND_DEPLOYMENT.md       # S3/CloudFront 배포, GitHub Secrets, EC2 SSH 및 DuckDNS 설정 가이드
│   ├── TROUBLESHOOTING.md            # 운영 중 발생한 인프라/캐시/보안 장애 원인 분석 및 해결 기록
│   ├── COLLABORATION_GUIDE.md        # 로컬 개발 환경 구축(.env.example), 브랜치 전략 및 커밋 컨벤션
│   └── CHANGELOG.md                  # v1.0 ~ v2.0 버전별 전체 상세 변경 이력 (원문 보존)
├── supabase/
│   └── schema.sql                    # 정규화 테이블(profiles, languages, code_files, code_contents, solved_problems) 및 RLS SQL
├── dist/                             # 프로덕션 빌드 산출물 폴더 (S3 업로드 대상, Git 추적 제외)
├── public/                           # 정적 에셋 폴더 (파비콘, 아이콘 SVG)
├── src/
│   ├── assets/                       # 프로젝트 내부 이미지 리소스
│   ├── components/
│   │   └── ProblemPanel.jsx          # 좌측 문제 검색, 풀이 진행률 바, 완료 배지 및 문제 설명 패널
│   ├── data/
│   │   └── sampleProblems.js         # Lv.1~Lv.3 총 20종 코딩테스트 문제, expectedOutputs 및 4개 언어 기본 코드
│   ├── utils/
│   │   └── judgeEvaluator.js         # Stage 1 기초 채점 엔진(출력 포맷 정규화 및 PASS/FAIL 비교)
│   ├── App.jsx                       # 메인 IDE 컴포넌트 (3분할 레이아웃, 원클릭 채점, OAuth 인증, 코드 실행)
│   ├── App.css                       # 보조 컴포넌트 스타일시트
│   ├── supabaseClient.js             # 환경 변수(.env) 기반 Supabase 클라이언트 초기화 모듈
│   ├── index.css                     # Tailwind CSS 로드 및 모바일 제스처/CodeMirror 스크롤 전역 스타일
│   └── main.jsx                      # React 애플리케이션 루트 DOM 마운트 엔트리 포인트
├── .env                              # 실제 환경 변수 파일 (Supabase 키 및 EC2 도메인 - Git 업로드 차단)
├── .env.example                      # 협업 팀원을 위한 환경 변수 키 템플릿 파일
├── .gitignore                        # 보안 민감 파일(.env*, *.pem, *.key, .aws/ 등) 및 dist 제외 설정
├── eslint.config.js                  # ESLint 정적 코드 분석 규칙 설정
├── index.html                        # HTML 루트 템플릿
├── package.json                      # 의존성 패키지 및 스크립트(dev, build, lint, preview) 정의
├── vite.config.js                    # Vite 빌드 및 React / Tailwind CSS v4 플러그인 설정
└── README.md                         # 1단계 Cloud Web IDE 프로젝트 메인 문서
```

---

## 3. 상세 가이드 문서 (`docs/`)

각 영역별 상세 아키텍처, 인프라 명령어, 협업 규칙 및 전체 버전 이력은 아래 전용 문서에 빠짐없이 정리되어 있습니다.

| 문서 링크 | 수록 내용 상세 |
| :--- | :--- |
| **[1. 시스템 아키텍처 및 내부 동작 상세 (`docs/ARCHITECTURE.md`)](./docs/ARCHITECTURE.md)** | AWS CloudFront/S3 ↔ Supabase ↔ DuckDNS/EC2 전체 아키텍처 다이어그램, 코드 실행/타임아웃 시퀀스 흐름, 컴포넌트 상태 구조 상세 |
| **[2. 데이터베이스 정규화 및 보안 구조도 (`docs/DATABASE_SCHEMA.md`)](./docs/DATABASE_SCHEMA.md)** | 기존 `snippets` 단일 테이블의 정규화 위배/보안 위협 분석, 4대 분리 테이블(`profiles`, `languages`, `code_files`, `code_contents`) ERD 및 RLS 보안 정책 |
| **[3. 다층 보안 아키텍처 및 취약점 대응 (`docs/SECURITY.md`)](./docs/SECURITY.md)** | SQL Injection·Command Injection 원천 차단, EC2 백엔드 Supabase JWT 검증·Rate Limit, 비루트/읽기전용 Docker 샌드박스 하드닝 상세 |
| **[4. 인프라 운영 및 자동 배포 가이드 (`docs/INFRA_AND_DEPLOYMENT.md`)](./docs/INFRA_AND_DEPLOYMENT.md)** | AWS S3 정적 호스팅 및 버킷 정책 JSON, GitHub Actions 6대 Secrets 설정, CloudFront 24시간 캐시 정책 및 무효화(`/*`), EC2 SSH 접속 및 DuckDNS(`~/duckdns.sh`, `crontab`) 유동 IP 자동 갱신 전 과정 |
| **[5. 트러블슈팅 기록 (`docs/TROUBLESHOOTING.md`)](./docs/TROUBLESHOOTING.md)** | CloudFront 24시간 캐시 미반영(쿼리스트링 무시), EC2 OFF 무한 대기, 유동 IP 단절, Supabase 일시 중지, Git 히스토리/DB 보안 이슈 해결 기록 |
| **[6. 공동작업 및 로컬 개발 가이드 (`docs/COLLABORATION_GUIDE.md`)](./docs/COLLABORATION_GUIDE.md)** | 팀원용 로컬 설치 절차(`.env.example` → `.env`), 스크립트 실행법, 브랜치 전략(`main`, `feat/*`, `fix/*`) 및 커밋 메시지 컨벤션 |
| **[7. 버전별 상세 변경 이력 (`docs/CHANGELOG.md`)](./docs/CHANGELOG.md)** | 초기 `v1.0`부터 `v2.0`까지 수정 전후 비교(기존 vs 변경), 문제 배경 및 해결 방법이 모두 포함된 전체 이력 문서 |
| **[8. Solvexa-HQ 전체 플랫폼 메인 허브 (`solvexa-platform`)](https://github.com/Solvexa-HQ/solvexa-platform)** | 그룹의 메인 진입점 레포지토리 (Phase 1 Web IDE + Phase 2 백엔드 인프라 + Phase 3 채점 설계 안내) |
| **[9. Phase 2 백엔드 실행 서버 & 인프라 (`cloud-ide-backend`)](https://github.com/Solvexa-HQ/cloud-ide-backend)** | Redis FIFO 큐 + 독립 Sandbox Worker, EC2 자원 다이어트(91MB) 및 멀티 프로젝트 Nginx 라우팅 가이드 레포지토리 |
| **[10. Phase 3 코딩 검증 프로세스 설계 (`code-judge-engine`)](https://github.com/Solvexa-HQ/code-judge-engine)** | Stage 1 기초 채점 → Stage 2 테스트 하네스 → Stage 3 비동기 채점 큐 아키텍처·판정 기준 설계 문서 레포지토리 |

---

## 4. 빠른 시작 (Quick Start)

```bash
# 1. 레포지토리 클론 및 이동
git clone https://github.com/Solvexa-HQ/cloud-web-ide.git
cd cloud-web-ide

# 2. 의존성 패키지 설치
npm install

# 3. 환경 변수 파일 생성 및 값 입력
cp .env.example .env
# .env 파일 내에 VITE_SUPABASE_URL, VITE_SUPABASE_ANON_KEY, VITE_API_BASE_URL 입력

# 4. 개발 서버 실행
npm run dev
```

---

## 5. 버전 요약 (Changelog Summary)

> 각 버전의 수정 전/후 상세 비교와 설정 코드는 **[`docs/CHANGELOG.md`](./docs/CHANGELOG.md)** 에서 확인하실 수 있습니다.

- **v2.0 (현재 버전)**: **Redis Queue + 비동기 Worker 연동** (`POST /api/jobs` 제출 + `GET /api/jobs/{id}` 실시간 폴링·대기 순번 `#N` 표시·대기열 포화 `503` 안내), EC2 자원 다이어트(상주 RAM 91MB) 및 멀티 프로젝트 Nginx 라우팅 가이드([`cloud-ide-backend`](https://github.com/Solvexa-HQ/cloud-ide-backend/blob/main/docs/MULTI_PROJECT_NGINX_GUIDE.md)) 완성
- **v1.9**: **Phase 3 Stage 1 기초 채점 기능 적용** — 20개 문제별 **`예제 채점`** 원클릭 PASS/FAIL 비교 리포트(`src/utils/judgeEvaluator.js`), 풀이 완료(✅) 배지·해결률 진행 바(로컬 + `solved_problems` 테이블) 구현 및 **Phase 3 설계 문서 레포지토리([`Solvexa-HQ/code-judge-engine`](https://github.com/Solvexa-HQ/code-judge-engine))** 구축
- **v1.8**: 표준 입력(**`stdin` 탭**) 지원, 실행 완료 시 **상태 배지(성공/오류/시간 초과) 및 실행 시간(`ms`)**·지우기 버튼 추가, EC2 백엔드 실행 서버 및 Docker 인프라를 **Phase 2 레포지토리([`Solvexa-HQ/cloud-ide-backend`](https://github.com/Solvexa-HQ/cloud-ide-backend))**로 정식 분리하고 그룹 메인 허브 재편
- **v1.7**: 전 계층(Frontend · Supabase DB · EC2 WAS · Docker Sandbox) 보안 하드닝 적용 — 백엔드 Supabase JWT 검증(`401`), Rate Limit(`429`), Command Injection 원천 차단(`CODE_B64` 환경변수 전달), 비루트(`65534:65534`)+읽기전용+`cap_drop ALL` 샌드박스, DB `CHECK` 제약(용량/경로순회/Null Byte 차단) 및 [`docs/SECURITY.md`](./docs/SECURITY.md) 문서화
- **v1.6.1**: 코딩테스트 문제 풀을 기존 4종 → **총 20종(Lv.1 8문제 / Lv.2 7문제 / Lv.3 5문제)**으로 대폭 확장(4개 언어별 풀이 스켈레톤 코드 제공)하고 문제 패널에 난이도별 문제 수 집계·검색어 초기화·이전/다음 문제 빠른 탐색 기능 추가
- **v1.6**: 프로그래머스 스타일 3분할 코딩테스트 UI(좌측 문제 칸 / 우측 상단 코드 입력 칸 / 우측 하단 실행 결과 칸, 드래그 리사이즈 핸들) 및 모바일 대응 **왼쪽 상단 `문제` 확장 토글(검색·필터·상세 열람·기본 코드 불러오기)** 구현
- **v1.5**: 지원 언어 4종(**Python 3.11, Java 17, C++ (GCC), Kotlin 1.9**) 개편 및 EC2 JVM 샌드박스 추가, 데이터베이스 정규화(1NF~3NF) 및 보안 격리 개편 (`profiles`, `languages`, `code_files`, `code_contents` 4개 테이블 분리, ERD 구조도 및 `supabase/schema.sql` 추가, 덮어쓰기/삭제 지원)
- **v1.4**: `Solvexa-HQ` 그룹 레포지토리 전환, `.env.example` 추가, `docs/` 폴더 기반 상세 가이드 모듈화 및 Supabase 24시간 Keep-Alive 스케줄러 추가
- **v1.3**: AWS S3 배포용 프로덕션 빌드(`dist/`) 구성, GitHub Actions 자동 배포(`.github/workflows/deploy.yml`), CloudFront 24시간 캐시/무효화 가이드 및 과거 Git 히스토리 보안 클린업
- **v1.2**: `App.jsx` 내 EC2 백엔드 주소를 `.env`(`VITE_API_BASE_URL`)로 분리하여 은폐, EC2 재시작 시 유동 퍼블릭 IP 변경에 대응하는 DuckDNS(`~/duckdns.sh`, `crontab`) 자동 갱신 적용
- **v1.1**: 비로그인 상태 코드 실행 차단(버튼 `disabled` 및 `Ctrl+Enter` 단축키 방어), EC2 서버 OFF 시 무한 대기 방지(`AbortController` 7초 타임아웃 및 안내 메시지), 한글 주석 추가, `.gitignore` 보안 강화
- **v1.0**: Python/Node.js/C++ 지원 CodeMirror 6 에디터, EC2 코드 실행 연동, Supabase GitHub 로그인 및 스니펫 저장, 모바일 키보드 반응형 UI 구현
