# 트러블슈팅 가이드 (Troubleshooting Log)

[← 메인 README로 돌아가기](../README.md)

본 문서는 **Cloud Web IDE (`Solvexa-HQ/cloud-web-ide`)** 개발·배포·운영 과정에서 실제로 발생한 장애 및 문제 상황과, 원인 진단 절차·해결 방법·재발 방지 대책을 정리한 기술 기록입니다.  
*(보안을 위해 실제 도메인, 버킷명, IP, 인증 토큰 등은 플레이스홀더로 마스킹 처리되었습니다.)*

---

## Case 1. S3 배포 성공 후에도 CloudFront(HTTPS)에 최신 화면이 반영되지 않는 문제

### 1) 증상
- `main` 브랜치에 Push 후 GitHub Actions(`Deploy to AWS S3`) 워크플로우가 `success`로 완료되었고, S3 버킷에도 최신 빌드 파일(`index.html`, `assets/index-<NEW_HASH>.js`)이 정상 업로드됨.
- 하지만 실제 서비스 주소인 **CloudFront(HTTPS) 도메인**에 PC와 모바일로 접속했을 때 새로 추가된 UI(`문제` 토글 버튼 및 3분할 레이아웃)가 보이지 않고 이전 버전 화면이 계속 표시됨.
- 브라우저 캐시 우회를 위해 주소 뒤에 쿼리스트링(`/?v=1.6`)을 붙여 접속해도 동일하게 구버전 화면이 출력됨.

### 2) 원인 진단
1. **S3 원본 직접 확인**: CloudFront를 거치지 않는 S3 정적 웹 사이트 엔드포인트로 직접 접속했을 때는 최신 `v1.6` 화면이 정상 출력됨 → **S3 업로드 및 Vite 빌드 자체에는 문제 없음 확인.**
2. **CloudFront 응답 헤더 분석 (`curl -s -i`)**:
   ```http
   HTTP/1.1 200 OK
   X-Cache: Hit from cloudfront
   X-Amz-Cf-Pop: ICN80-P4
   Age: 230
   ```
   - `/?v=1.6` 쿼리스트링을 붙였음에도 **`X-Cache: Hit from cloudfront`**가 반환됨을 확인.
3. **근본 원인 규명**:
   - AWS CloudFront의 기본 캐시 정책(**`CachingOptimized`**)은 **기본 TTL 24시간(86,400초)** 동안 `index.html`을 엣지 서버(POP)에 캐싱하며, **쿼리스트링(`?v=1.6` 등)을 캐시 키에서 무시(Ignore)**하도록 설정되어 있음.
   - 또한 서울 리전 내에도 복수의 CloudFront 엣지 노드(POP)가 존재하여, 기존에 사용자가 접속했던 엣지 노드가 24시간 만료 전까지 구버전 `index.html`(구 해시 JS 참조)을 계속 반환하고 있었음.

### 3) 해결 방법 및 재발 방지 대책
- **즉시 해결 (1회성 캐시 무효화 / Invalidation)**:
  1. **AWS 콘솔 → CloudFront → 해당 배포 선택 → [무효화(Invalidations)] → [무효화 생성]** 클릭
  2. 객체 경로에 **`/*`** 입력 후 생성 (월 1,000건까지 무료)
  3. 상태가 `Completed`로 변경된 직후 PC 및 모바일 모두 최신 `v1.6` 화면 정상 반영 확인.
- **운영 전략 및 향후 자동화 옵션**:
  - **24시간 캐시 유지 모드(현재 정책)**: 일반적인 정적 배포는 24시간 뒤 자연 갱신되도록 두고, 즉각 반영이 필요한 릴리스 시에만 1회성 `/*` 무효화 수행.
  - **향후 즉시 자동 반영이 필요할 경우의 대안**: Vite는 JS/CSS 파일명에 콘텐츠 해시(`index-D_q9d_Ic.js`)를 붙이므로, `deploy.yml`에서 `index.html`만 `Cache-Control: no-cache` 메타데이터로 업로드하거나 AWS CLI `aws cloudfront create-invalidation --paths "/index.html"` 단계를 추가하면 30초 내 자동 반영 가능.

---

## Case 2. 비용 절감을 위한 EC2 서버 OFF 시 코드 실행 무한 대기 문제

### 1) 증상
- AWS 프리티어/비용 절약을 위해 사용하지 않을 때 EC2 인스턴스를 중지(Stop) 상태로 운영함.
- EC2가 꺼져 있는 상태에서 웹 IDE의 `실행` 버튼을 누르면 콘솔에 `"컨테이너 샌드박스에서 실행 중..."` 메시지가 뜬 채 브라우저 기본 TCP 타임아웃까지 장시간 무한 대기하고 로딩 버튼이 풀리지 않음.

### 2) 원인
- 프론트엔드 `fetch()` 호출에 명시적인 타임아웃(Abort 시그널)이 설정되어 있지 않아, 응답이 없는 호스트(중지된 EC2)로 보낸 패킷이 드롭될 때 클라이언트가 장시간 응답을 기다림.

### 3) 해결 방법 (`v1.1` → `v1.5` 타임아웃 튜닝)
- `src/App.jsx`의 `handleExecute`에 **`AbortController` + `setTimeout`**을 적용(Java/Kotlin JVM 컴파일 시간을 고려해 15초 설정)하고 `finally` 블록에서 `clearTimeout` 및 `setIsRunning(false)`를 보장.
- `AbortError`, 네트워크 오류, 또는 Nginx/게이트웨이 `502`~`504` 상태 코드 발생 시 `"서버가 비활성화되었거나 인터넷 연결이 불안정합니다."` 안내 메시지를 즉시 출력하도록 개선.

---

## Case 3. EC2 중지 후 재시작 시 유동 퍼블릭 IP 변경으로 인한 도메인 단절 문제

### 1) 증상
- 유료 고정 IP(AWS Elastic IP)를 사용하지 않고 기본 퍼블릭 IP를 사용하므로, EC2를 껐다가 다시 켤 때마다 퍼블릭 IPv4 주소가 변경되어 기존 백엔드 도메인 연결이 끊어짐.

### 2) 해결 방법 (`v1.2`)
- 무료 동적 DNS 서비스인 **DuckDNS**의 업데이트 API(`ip=` 파라미터 공백 시 요청자 IP 자동 감지)를 호출하는 `~/duckdns.sh` 스크립트를 EC2 내부에 생성.
- `crontab`에 `@reboot sleep 10 && ~/duckdns.sh`(부팅 직후 갱신) 및 `*/5 * * * * ~/duckdns.sh`(5분 주기 동기화)를 등록하여, EC2를 언제 껐다 켜더라도 프론트엔드 `.env` 수정 없이 항상 동일한 도메인으로 자동 연결되도록 해결.

---

## Case 4. Supabase 무료 플랜 7일 비활성 자동 일시 중지(Auto-Pause) 문제

### 1) 증상
- 7일 이상 DB 조회/쓰기 활동이 발생하지 않으면 Supabase 무료 프로젝트가 자동으로 일시 중지(Pause)된다는 경고 메일 수신.
- EC2 서버 역시 절약을 위해 자주 꺼두기 때문에 EC2 내부 `cron`으로는 365일 핑을 유지할 수 없음.

### 2) 해결 방법 (`v1.4` → `v1.5` 보안 강화)
- 로컬 PC와 EC2가 모두 꺼져 있어도 365일 무료(Public 레포지토리 무제한)로 동작하는 **GitHub Actions 스케줄러(`.github/workflows/supabase-keepalive.yml`)** 구축.
- 매일 한국 시간 자정(`cron: '0 15 * * *'`)에 사용자 개인 데이터가 아닌 **공개 읽기 전용 언어 마스터 테이블(`languages`)**에 1건 조회 요청(`SELECT id LIMIT 1`)만 보내고 연결을 종료하여 보안성과 DB 활성 상태를 동시에 유지.

---

## Case 5. 과거 Git 커밋 히스토리 도메인 노출 및 단일 DB 테이블 보안 위협

### 1) 증상
- `v1.0` 초기 커밋에 EC2 백엔드 도메인 주소가 하드코딩되어 있어, 이후 `.env`로 분리하더라도 GitHub 커밋 이력(Diff)에서 과거 도메인을 확인할 수 있었음.
- 또한 단일 `snippets` 테이블 구조에서는 파일 목록 모달을 열기만 해도 `SELECT *`로 사용자의 모든 소스 코드 원문이 한 번에 네트워크로 전송되고, 동일 파일명 저장 시 중복 행이 쌓이는 정규화 이상 현상이 발생함.

### 2) 해결 방법 (`v1.3` & `v1.5`)
- **Git 히스토리 보안 초기화 (`v1.3`)**: 고아 브랜치(`git checkout --orphan`)로 깨끗한 루트 커밋을 생성하고 강제 Push(`git push -f`)하여 원격 저장소 이력에서 도메인 흔적을 원천 제거.
- **DB 1NF~3NF 정규화 및 수직 분할 (`v1.5`)**: `profiles`, `languages`, `code_files`(메타데이터), `code_contents`(격리된 코드 본문) 4개 테이블로 분리하고 전 테이블에 소유자(`auth.uid()`) 기반 **RLS(Row Level Security)** 정책 적용 ([`docs/DATABASE_SCHEMA.md`](./DATABASE_SCHEMA.md) 참고).

---

## Case 6. EC2 서버가 정상 가동 중인데 `~100ms` 만에 "서버 비활성화 / 네트워크 오류"가 뜨던 문제 (PowerShell CP949 인코딩 깨짐 + 500 CORS 누락)

### 1) 증상
- EC2 인스턴스가 켜져 있고 `/health` 및 `OPTIONS /api/execute`(CORS 프리플라이트)는 모두 `HTTP 200 OK`를 반환함.
- 그런데 브라우저에서 `실행` 또는 `예제 채점` 버튼을 누르면 15초 타임아웃이 아닌 **약 `94ms` 만에 즉시 `오류` 배지와 함께 `"서버가 비활성화되었거나 인터넷 연결이 불안정합니다."` 메시지가 출력**됨.

### 2) 원인 진단
1. **Nginx 및 WAS 컨테이너 로그 확인 (`docker logs ide-was-server`)**:
   ```text
   File "/app/app/main.py", line 187, in execute_code
     if lang not in LANGUAGE_CONFIG:
        ^^^^
   NameError: name 'lang' is not defined
   ```
   - Nginx 로그에서는 `POST /api/execute HTTP/1.1" 500`이 기록됨.
2. **소스 코드 라인 확인 (`nl -ba ~/ide-was/app/main.py`)**:
   - Windows PowerShell 5.1에서 `Get-Content <script> | ssh ... bash` 파이프로 UTF-8 한글 주석이 포함된 스크립트를 EC2에 전송하는 과정에서, **PowerShell 기본 인코딩(CP949) 변환 오류로 주석 말미의 줄바꿈(`\n`)이 소실**됨.
   - 이로 인해 다음 줄의 실행 코드(`lang = req.language.strip().lower()`)가 `# 3. ...` 한글 주석 안으로 말려 들어가 변수 선언이 누락됨.
3. **왜 브라우저에는 HTTP 500이 아니라 "네트워크 오류"로 표시되었는가?**:
   - FastAPI에서 `HTTPException`이 아닌 미처리 예외(`NameError`)가 발생하면 Starlette의 기본 `500 Internal Server Error`가 `CORSMiddleware` 응답 헤더(`Access-Control-Allow-Origin`) 없이 반환됨.
   - 브라우저는 CORS 헤더가 없는 응답을 보안 정책상 차단하고 `fetch()`를 `TypeError: Failed to fetch`로 거부하므로, 프론트엔드의 `catch (error)` 블록에서 네트워크 오류 안내가 출력된 것임.

### 3) 해결 방법 및 재발 방지 대책
- **즉시 해결**: Windows에서 EC2로 소스 파일을 전송할 때 PowerShell 텍스트 파이프(`Get-Content | ssh`) 대신 **바이너리 원본 UTF-8을 그대로 보존하는 `scp`**로 `app/main.py`를 업로드한 뒤 `docker compose up -d --build was`로 재기동하여 즉시 정상화.
- **재발 방지 원칙**:
  1. 원격 서버 배포 시에는 항상 **`git pull`(Phase 2 `cloud-ide-backend` 레포지토리 기준)** 또는 **`scp`** 전송만 사용.
  2. 배포 직후 컨테이너 내부에서 `python3 -m py_compile app/main.py` 또는 실제 `POST /api/execute` 스모크 테스트로 런타임 구문 오류 여부를 검증.
