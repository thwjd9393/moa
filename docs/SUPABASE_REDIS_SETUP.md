# MOA 로컬 개발 환경 설정

팀 공용 Supabase 프로젝트와 개인 PC의 Redis를 연결하는 안내입니다.
화면·업무 API·AI Agent 구현이나 AWS 배포는 이 문서의 범위에 포함하지 않습니다.
공유 DB의 pgvector 0.8.2 활성화 완료. 팀원별로 다시 설치할 필요 없음.

## 1. 환경 구성

| 구성 요소 | 실행 위치 |
|---|---|
| PostgreSQL | 팀 공용 Supabase 프로젝트 `aio-moa` |
| pgvector | Supabase DB에서 활성화 여부를 별도 확인 |
| Redis | 각 팀원의 PC에서 Docker로 실행 |
| FastAPI·worker | 추후 각 PC에서 실행 |
| AWS | 배포 단계에서 설정 |

Supabase 프로젝트는 팀이 함께 사용합니다. 각자 새 프로젝트를 만들지 않습니다.
Redis는 개인 PC마다 따로 실행하며, 한 사람의 Redis 작업을 다른 팀원의 worker가 처리하는 구성은 아닙니다.

## 2. 준비 사항

- Git
- Docker Desktop: 실행 상태
- Python: 프로젝트 기준은 3.12
- 팀에서 안전하게 전달받은 DB 접속 정보
- Supabase 프로젝트의 공개 CA 인증서

아래 Python 연결 확인 도구는 임시 폴더에 설치합니다. 프로젝트 패키지나 업무 코드를 변경하지 않습니다.
`py -3`는 PC에 설치된 기본 Python 3을 사용하므로, 확인 도구의 버전과 프로젝트의 확정 버전은 구분합니다.

## 3. 저장소 받기

새로 받는 경우:

```powershell
git clone https://github.com/thwjd9393/moa.git
cd moa
```

이미 받았다면 기존 저장소로 이동합니다. 아래는 소정 PC의 예시입니다.
다른 팀원은 본인의 저장소 경로를 사용하세요.

```powershell
cd F:\encoa-ai\final-pj\moa
```

이후 명령은 모두 저장소 루트에서 실행합니다.

## 4. 개인 환경변수 파일 만들기

기존 `.env`가 없을 때만 복사합니다.

```powershell
if (!(Test-Path -LiteralPath ".env")) {
    Copy-Item -LiteralPath ".env.example" -Destination ".env"
}

git check-ignore .env
git ls-files -- .env
```

정상 기준:

- `git check-ignore .env`: `.env` 출력
- `git ls-files -- .env`: 아무것도 출력되지 않음

기준과 다르면 비밀값을 입력하거나 커밋하기 전에 담당자에게 확인합니다.

## 5. Supabase 연결 정보 입력

Supabase에서 `aio-moa` 프로젝트를 열고 다음 순서로 확인합니다.

1. 상단 **Connect** 선택
2. 연결 문자열 메뉴 선택: 화면에 따라 **Direct · Connection string**으로 표시될 수 있음
3. 연결 방식을 **Session pooler**로 선택
4. **View parameters** 또는 연결 문자열에서 Host·Port·User·Database 확인

| 항목 | `.env` 변수 | 입력 기준 |
|---|---|---|
| Host | `PGHOST` | 화면에 표시된 `…pooler.supabase.com` 주소 |
| Port | `PGPORT` | Session pooler의 값: 일반적으로 `5432` |
| Database | `PGDATABASE` | 화면의 값: 일반적으로 `postgres` |
| User | `PGUSER` | `postgres.프로젝트식별자` 전체 |
| Password | `PGPASSWORD` | 프로젝트의 DB 비밀번호 |

프로젝트 이름 `aio-moa`를 Database나 User에 임의로 입력하지 않습니다.
DB 비밀번호는 Supabase 로그인 비밀번호와 다릅니다.

`.env`의 기존 항목을 수정합니다. 같은 변수를 중복 추가하지 않습니다.

```dotenv
PGHOST="실제 Session pooler Host"
PGPORT=5432
PGDATABASE=postgres
PGUSER="실제 Session pooler User"
PGPASSWORD="실제 DB 비밀번호"

PGSSLMODE=verify-full
PGSSLROOTCERT=certs/prod-ca-2021.crt

REDIS_HOST_PORT=16379
REDIS_URL=redis://127.0.0.1:16379/0
```

예시 문구는 실제 값으로 바꿉니다. `.env.example`의 비밀번호 등 비밀값은 비워 둡니다.
인증서의 상대 경로는 저장소 루트에서 실행할 때 사용합니다.
다른 위치에서 실행한다면 본인 PC의 절대 경로로 설정하세요.

-> 본인의 저장소 경로/certs/prod-ca-2021.crt

```dotenv
PGSSLROOTCERT="F:/encoa-ai/final-pj/moa/certs/prod-ca-2021.crt"
```

초기 연결 확인에 사용하는 `postgres.…` 계정과, 추후 최소 권한으로 구성할 앱 실행 계정은 구분합니다.
환경 연결 성공만으로 고객사 격리나 RLS 구현이 완료되는 것은 아닙니다.

## 6. 인증서 준비

Supabase의 **Database → Settings → SSL Configuration → Download certificate**에서 인증서를 다운로드합니다.
다운로드한 인증서 파일을 다음 위치에 둡니다.

```text
moa/
└─ certs/
   └─ prod-ca-2021.crt
```

파일 확인:

```powershell
Test-Path -LiteralPath ".\certs\prod-ca-2021.crt"
```

`True`가 나와야 합니다. 파일명이 다르면 `.env`의 `PGSSLROOTCERT`도 실제 파일명에 맞춥니다.
인증서 내용을 직접 작성하지 않으며, 인증서 오류를 피하려고 검증을 끄지 않습니다.

## 7. 실제 DB 접속 확인

### 7.1 임시 확인 도구 설치

```powershell
py -3 -m venv "$env:TEMP\moa-db-check"

& "$env:TEMP\moa-db-check\Scripts\python.exe" -m pip install "psycopg[binary]" python-dotenv
```

설치 오류가 있으면 다음 단계로 진행하지 말고 담당자에게 확인합니다.

### 7.2 읽기 전용 쿼리 실행

아래 블록 전체를 PowerShell에서 실행합니다. 프로젝트에 Python 파일을 생성하거나 DB 테이블을 변경하지 않습니다.

```powershell
@'
from pathlib import Path
from dotenv import dotenv_values
import psycopg

env_path = Path.cwd() / ".env"
if not env_path.is_file():
    raise SystemExit("FAIL: Run this command from the repository root")

env = dotenv_values(env_path, encoding="utf-8-sig")
fields = {
    "host": "PGHOST",
    "port": "PGPORT",
    "dbname": "PGDATABASE",
    "user": "PGUSER",
    "password": "PGPASSWORD",
    "sslmode": "PGSSLMODE",
    "sslrootcert": "PGSSLROOTCERT",
}
missing = [key for key in fields.values() if not env.get(key)]
if missing:
    raise SystemExit("Missing settings: " + ", ".join(missing))

if env["PGSSLMODE"] != "verify-full":
    raise SystemExit("FAIL: PGSSLMODE must be verify-full")

cert = Path(env["PGSSLROOTCERT"])
print("Certificate file exists:", cert.is_file())
if not cert.is_file():
    raise SystemExit("FAIL: Check PGSSLROOTCERT and the certificate filename")

params = {name: env[key] for name, key in fields.items()}
try:
    with psycopg.connect(**params, connect_timeout=10) as conn:
        result = conn.execute("SELECT 1").fetchone()[0]
        print("DB CONNECTION OK:", result)
except psycopg.Error as error:
    message = str(error)
    password = env.get("PGPASSWORD")
    if password:
        message = message.replace(password, "[PASSWORD HIDDEN]")
    print("ERROR:", message)
    raise SystemExit(1)
'@ | & "$env:TEMP\moa-db-check\Scripts\python.exe" -
```

정상 결과:

```text
Certificate file exists: True
DB CONNECTION OK: 1
```

연결 실패 시 비밀번호나 `.env` 전체를 공유하지 않습니다.
오류 메시지를 공유하기 전에도 비밀값이 포함되지 않았는지 확인합니다.

## 8. Redis 실행·확인

Docker Desktop을 켠 다음 실행합니다.

```powershell
docker compose config --services
docker compose up -d redis
docker compose ps redis
docker compose port redis 6379
docker compose exec redis redis-cli ping
```

정상 기준:

| 확인 항목 | 결과 |
|---|---|
| 서비스 목록 | `redis` 포함 |
| 컨테이너 상태 | 실행 중, healthcheck 완료 후 healthy |
| 포트 | `127.0.0.1:16379` |
| 응답 | `PONG` |

PC에서 실행할 API·worker의 Redis 주소는 다음과 같습니다.

```dotenv
REDIS_URL=redis://127.0.0.1:16379/0
```

추후 API·worker도 Docker 컨테이너로 실행한다면 주소 설정을 별도로 조정해야 합니다.
현재 안내는 Redis만 Docker에서 실행하는 구성입니다.

### 중지·재시작

```powershell
# 잠시 중지
docker compose stop redis

# 다시 실행
docker compose up -d redis

# 문제 확인
docker compose logs --tail 50 redis
```

Redis 응답 확인은 컨테이너의 동작을 검증합니다.
API·worker가 `.env`를 읽어 Redis에 접속하는 과정은 해당 실행 코드 준비 후 별도 검증합니다.

## 9. 완료 체크리스트

- [ ] 개인 `.env` 작성 완료
- [ ] `.env`가 Git에서 제외되고 추적되지 않음
- [ ] 인증서 파일 확인 결과 `True`
- [ ] 실제 DB 접속 후 `SELECT 1` 결과 `1`
- [ ] Redis 포트 `127.0.0.1:16379`
- [ ] Redis 응답 `PONG`

pgvector 활성화, 업무 테이블·마이그레이션, 앱 역할·RLS, API·worker 연결, AWS 배포는 별도 작업입니다.

## 10. Git 공유 규칙

| 파일 | 공유 기준 |
|---|---|
| `.env` | Git에 올리지 않음 |
| `.env.example` | 실제 비밀값 없이 변수 이름·예시 공유 |
| `docs/LOCAL_SETUP.md` | 팀원용 실행 안내 공유 |
| 공개 CA 인증서 | 개인키·비밀번호와 구분하며 저장소 정책에 따라 공유 |

커밋 전 확인:

```powershell
git check-ignore .env
git ls-files -- .env
git diff -- .env.example
git status --short
```

팀원마다 PC 경로와 Redis 인스턴스는 다릅니다. `.env`를 통째로 복사해 배포하지 않고 각자 작성합니다.
