# 협업 환경과 배포 환경을 미리 준비하기

## 현재 준비 상태

| 항목 | 상태 |
|---|---|
| GitHub | thwjd9393/moa: 조회 시 빈 저장소/commit 없음 확인. 이 패키지를 원격에 올리지는 않음 |
| Supabase | 미생성. 아래 순서로 팀 개발 프로젝트 생성 필요 |
| 로컬 Redis | compose.yaml 준비. 실제 컨테이너 실행은 안 함 |
| 앱 실행 | 폴더/환경변수만 준비. 화면·업무 진입 코드·확정 패키지 파일 없음 |
| Docker 앱 이미지 | 배포 템플릿만 준비. 아직 build 가능한 앱이 아님 |
| AWS | ECS/OIDC 설정 템플릿과 필요한 값 목록. 리소스/계정 설정은 하지 않음 |

## 1. GitHub에 반영할 때

빈 저장소를 clone한 뒤 ZIP의 moa 안쪽 파일을 저장소 루트에 넣습니다. 다른 앱의 .git 폴더를 복사하지 않습니다.
.env와 비밀값이 stage되지 않았는지 확인하고 팀이 검토한 뒤 commit/push합니다. 이 작업에서는 push하지 않았습니다.

## 2. Supabase 생성 — 먼저 할 일

1. 팀 개발용 프로젝트 moa-dev 생성. 생성 화면의 지역/요금 조건은 팀이 확인.
2. DB password는 비밀로 보관. Supabase 로그인 비밀번호나 publishable/service_role API key와 구분.
3. Connect → Session pooler의 실제 host/user/database/port를 확인. 일반 PC IPv4용으로 port 5432 session 방식 사용.
4. .env.example을 .env로 복사 후 PG* 항목 입력. 실제 값을 채팅/Git에 보내지 않음.
5. SQL Editor에서 infra/supabase/001_enable_vector.sql 검토·실행.
6. 업무 테이블/migration/앱 역할/RLS는 소정의 설계/코드 이후 적용. 관리자 계정 접속 성공이 테넌트 격리 완료가 아님.

문서: https://supabase.com/docs/guides/database/connecting-to-postgres

## 3. Redis만 각 PC Docker에서 실행

```powershell
Copy-Item .env.example .env
# 아직 .env를 만들지 않았을 때만 복사. 기존 값을 덮어쓰지 않습니다.
docker compose --env-file .env.example config --quiet
docker compose up -d redis
docker compose exec redis redis-cli ping
# PONG 확인 후
# 종료: docker compose down
```

호스트 16379 → 컨테이너 6379. 기존 5678/5432/8000은 변경하지 않습니다.
Redis는 DB가 아니라 작업 큐/캐시입니다. 영구 업무 기록·승인·예측은 PostgreSQL에서 관리할 계획입니다.
협업 앱은 각 PC에서 네이티브 실행하므로 Redis 주소는 localhost:16379입니다.
배포 컨테이너에서는 localhost를 외부 Redis 주소로 오해하지 않게 실제 ElastiCache 주소로 바꿔야 합니다.

## 4. 앱 개발 환경

React/TypeScript/Vite와 Python 3.12/FastAPI/arq 등 확정 기술은 유지합니다.
정확한 패키지 버전·관리 도구·실행 진입점은 팀 확정 파일을 사용합니다. 이 패키지에는 실제 앱이나 임의 라이브러리 설치 명령을 넣지 않았습니다.
세 앱의 .env.example에는 공개 설정만 있습니다. DB password/OpenAI key/채널 키를 VITE_로 시작하는 값에 넣지 않습니다.
backend에서 .env를 읽는 방식도 확정된 설정 로더에 연결해야 하며 예시 파일을 만든 것만으로 자동 로드되지는 않습니다.

공유 Supabase를 사용할 때 정기 수집/삭제/outbox가 네 PC에서 중복 실행되지 않도록 기본 SCHEDULER/COLLECTOR/OUTBOX 플래그는 꺼 둡니다. 실제 기능 구현 뒤 지정 실행자/DB 잠금을 합의합니다.

## 5. 배포 설정은 준비와 실행을 구분

- infra/docker: 앱 코드·확정 lock 파일이 생긴 후 사용할 Dockerfile.template.
- infra/aws/ecs: 계정/이미지/역할/secret/RDS/Redis 값이 필요한 task definition 예시.
- .env.aws.example: 값 종류 목록. 파일 자체를 ECS에 업로드하지 않고 비밀은 Secrets Manager에서 주입.
- GitHub Actions는 장기 AWS 키 대신 OIDC로 연결할 계획. 신뢰 정책은 이 저장소와 main으로 제한.
- VPC/subnet/SG·ALB/HTTPS·RDS·ElastiCache·S3·Cognito·SES·권한/secret은 아직 실제 생성하지 않음.
- 기존 선택을 유지하고 새로운 Terraform/CDK·패키지 매니저·외부 서비스를 도입하지 않음.

현재 CI는 구조/문서/JSON과 Redis Compose 설정만 검사합니다. 업무 코드가 없으므로 앱 빌드·pytest·배포를 통과했다고 표시하지 않습니다.
