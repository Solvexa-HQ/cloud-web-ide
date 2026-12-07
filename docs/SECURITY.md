# 보안 아키텍처 및 취약점 대응 가이드 (Security Architecture)

[← 메인 README로 돌아가기](../README.md)

**Cloud Web IDE**는 사용자가 임의의 소스 코드(Untrusted Code)를 작성·저장·실행하는 서비스이므로, **SQL Injection · Command Injection · 무단 RCE · Container Escape · XSS · DoS(용량/출력 폭탄)** 등 모든 계층의 보안 위협을 방어하는 다층 방어(Defense-in-Depth) 구조를 적용했습니다.

---

## 1. 다층 보안 방어 흐름도

```mermaid
flowchart TD
    User["사용자 입력\n(소스 코드 · 파일명)"]

    subgraph L1["1계층: 프론트엔드 (React / src/App.jsx)"]
        FE_XSS["XSS 자동 이스케이프\n(React 텍스트 노드 렌더링, dangerouslySetInnerHTML 미사용)"]
        FE_VAL["입력값 사전 정제 및 검증\n(파일명 경로 순회 차단, Null Byte 제거, 32KB 제한)"]
        FE_JWT["Supabase JWT 액세스 토큰 첨부\n(Authorization: Bearer <token>)"]
    end

    subgraph L2["2계층: 데이터베이스 (Supabase PostgreSQL)"]
        DB_SQLI["SQL Injection 원천 차단\n(PostgREST 파라미터 바인딩 / Prepared Statement)"]
        DB_CHECK["DB 레벨 CHECK 제약 조건\n(코드 64KB 상한, 파일명 경로 순회·제어문자 정규식 차단)"]
        DB_RLS["수직 분할 + RLS 행 수준 보안\n(profiles / code_files / code_contents 소유자 auth.uid() 격리)"]
    end

    subgraph L3["3계층: 실행 API 게이트웨이 (AWS EC2 FastAPI)"]
        BE_AUTH["Supabase JWT 서버 측 검증\n(비인가 외부 curl 호출 401 차단)"]
        BE_CORS["CORS 허용 출처 화이트리스트\n(와일드카드 * 제거)"]
        BE_RATE["사용자별 Rate Limiting\n(분당 최대 15회, 초과 시 429 차단)"]
        BE_CMD["Command Injection 원천 차단\n(고정 쉘 커맨드 + 환경 변수 CODE_B64 전달)"]
    end

    subgraph L4["4계층: 격리 컨테이너 샌드박스 (Docker)"]
        SB_ROOT["비루트(65534:65534) + read_only 루트\n(cap_drop ALL, no-new-privileges)"]
        SB_RES["자원 및 네트워크 완전 격리\n(network_disabled, tmpfs 용량 제한, CPU/RAM/PID/출력 64KB 상한)"]
    end

    User --> FE_XSS --> FE_VAL --> FE_JWT
    FE_VAL -->|"코드 저장/조회"| DB_SQLI --> DB_CHECK --> DB_RLS
    FE_JWT -->|"POST /api/execute"| BE_CORS --> BE_AUTH --> BE_RATE --> BE_CMD --> SB_ROOT --> SB_RES
```

---

## 2. 주요 보안 위협별 대응 현황

### 1) SQL Injection 및 데이터베이스 공격 방어
- **파라미터 바인딩(Prepared Statement)**:
  - 프론트엔드는 직접 SQL 문자열을 조합하지 않으며, `@supabase/supabase-js`(PostgREST)를 통해 모든 입력값(`title`, `code`, `language_id`)을 **바인딩 파라미터**로 전달합니다.
  - 따라서 코드나 파일명에 `'; DROP TABLE code_files; --` 같은 SQL 구문이 포함되어 있어도 단순 문자열 데이터로만 저장·조회되며 SQL 명령으로 해석되지 않습니다.
- **DB 레벨 `CHECK` 제약 조건 (`supabase/schema.sql`)**:
  - `code_files.title`: `1~100자`, Null 바이트(`\x00`) 금지, 경로 순회(`..`) 및 위험 특수문자(`/`, `\`, `<`, `>`, `:`, `"`, `|`, `?`, `*`) 정규식 차단.
  - `code_contents.code`: 최대 `64KB` (`octet_length(code) <= 65536`) 및 Null 바이트 금지로 DB 스토리지 폭탄(Storage DoS) 방지.
- **수직 분할 및 RLS(Row Level Security)**:
  - `profiles`, `code_files`, `code_contents` 테이블을 물리적으로 분리하고 모든 CRUD 작업에 `auth.uid()` 소유권 검증을 강제합니다.

### 2) 쉘 명령어 주입(OS Command Injection) 원천 차단
- **기존 위험 요소**: 사용자 코드를 쉘 커맨드 문자열 안에 직접 보간하는 방식은 이스케이프 누락 시 호스트/컨테이너 명령어 주입 위험이 있습니다.
- **적용된 대책 (EC2 `app/main.py`)**:
  - 사용자 코드를 UTF-8 Base64로 인코딩한 뒤 **쉘 명령어 문자열에는 단 한 글자도 삽입하지 않고**, 컨테이너 환경 변수(`CODE_B64`)로만 전달합니다.
  - 실행 커맨드는 완전히 고정된 상수 문자열(`printf "%s" "$CODE_B64" | base64 -d > /workspace/...`)만 사용하므로 명령어 주입이 구조적으로 불가능합니다.

### 3) 비인가 외부인의 무단 원격 코드 실행(RCE) 및 DoS 차단
- **백엔드 JWT 토큰 검증 (`401 Unauthorized`)**:
  - 프론트엔드 UI 버튼 비활성화만으로는 `curl`·Postman 등을 이용한 백엔드 직접 호출을 막을 수 없습니다.
  - 프론트엔드가 요청 시 `Authorization: Bearer <Supabase access_token>`을 전송하고, EC2 WAS 서버가 Supabase Auth(`/auth/v1/user`)로 토큰 유효성을 검증한 뒤에만 컨테이너를 실행합니다.
- **사용자별 Rate Limiting (`429 Too Many Requests`)**:
  - 검증된 `user_id` 기준으로 **분당 최대 15회** 실행 제한을 적용해 대량 컨테이너 생성 DoS 공격을 방어합니다.
- **CORS 출처 화이트리스트**:
  - `allow_origins=["*"]` 설정을 제거하고 CloudFront, S3, 로컬 개발 주소만 명시적으로 허용합니다.

### 4) 컨테이너 탈출(Container Escape) 및 리소스 폭탄(Fork/Disk/Log Bomb) 방어
EC2에서 코드 실행 시 생성되는 임시 Docker 컨테이너에 최소 권한 원칙(Least Privilege)을 적용했습니다:

| 보안 옵션 | 설정값 | 방어 대상 위협 |
| :--- | :--- | :--- |
| **`user`** | `65534:65534` (`nobody`) | 컨테이너 내부 `root` 권한 악용 방지 |
| **`cap_drop`** | `["ALL"]` | Linux 커널 Capability 악용을 통한 컨테이너 탈출 차단 |
| **`security_opt`** | `["no-new-privileges:true"]` | `setuid`/`setgid` 바이너리를 이용한 권한 상승 차단 |
| **`read_only` + `tmpfs`** | `read_only=True`, `/workspace`(32MB), `/tmp`(16MB `noexec`) | 컨테이너 루트 변조 및 디스크 가득 채우기(Disk Filling) 차단 |
| **`network_disabled`** | `True` | 컨테이너 내부에서 외부 C2 서버 접속·AWS 메타데이터(`169.254.169.254`) 탈취 원천 차단 |
| **`mem_limit` / `memswap_limit`** | `128m` ~ `320m` (Swap 제한) | 메모리 폭탄(OOM)으로 인한 호스트 EC2 마비 방지 |
| **`pids_limit` / `timeout`** | `32` ~ `64` / `5s` ~ `12s` | 포크 폭탄(`:(){ :|:& };:`) 및 무한 루프 CPU 독점 차단 |
| **입력/출력 용량 상한** | 입력 `32KB` (`413`), 출력 `64KB` 절삭 | 대용량 페이로드 전송 및 `while True: print(...)` 로그 폭탄 OOM 방어 |

### 5) 클라이언트 XSS(Cross-Site Scripting) 방어
- 실행 결과 콘솔(`<pre>{output}</pre>`) 및 저장 파일 목록 렌더링 시 `dangerouslySetInnerHTML`을 일체 사용하지 않고 React의 기본 텍스트 이스케이프 렌더링을 유지하므로, 출력값에 `<script>alert(1)</script>` 등이 포함되더라도 스크립트가 실행되지 않습니다.
