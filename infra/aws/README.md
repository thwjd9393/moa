# AWS 설정 템플릿 — 배소정

실제 리소스를 생성하거나 배포하지 않았습니다. 계정/VPC/역할/secret/이미지/인증서가 준비돼야 사용할 수 있습니다.

1. GitHub Actions용 OIDC provider/역할. 제공 trust 예시는 thwjd9393/moa의 main push 기준입니다.
2. 실제 사용 권한 정책은 ECR/ECS/PassRole 범위에 맞춰 별도 작성. trust만 있다고 배포 권한이 생기지 않습니다.
3. VPC·subnet·보안 그룹·외부 API 아웃바운드 경로 결정.
4. RDS PostgreSQL/vector·앱 역할/RLS·ElastiCache·S3·Cognito·SES·Secrets/로그 준비.
5. 앱/lock 파일 구현 후 Docker 이미지 빌드·ECR 업로드.
6. ECS task JSON의 <...>와 secret ARN/CA 경로를 실제 값으로 교체. API와 worker는 같은 backend 이미지.
7. 3개 제품 앱은 각각 이미지·서비스·진입점. ALB/HTTPS와 IP target group을 설정.
8. 같은 migration을 RDS에 적용하고 Supabase 업무 데이터를 별도 이관·검증.

Redis/Supabase 실제 비밀번호를 task environment에 평문으로 넣지 않고 secrets로 주입합니다.
현재 파일은 JSON 형식만 준비한 템플릿이며 실제 ARN/역할/네트워크 적합성/이미지 빌드를 검증한 배포본이 아닙니다.
Node 24는 이전 시작 코드의 빌드 템플릿 기본값입니다. 팀 런타임 확정안과 다르면 실제 Docker 빌드 전에 조정합니다.
공식 참고: https://docs.aws.amazon.com/AmazonECS/latest/developerguide/specifying-sensitive-data.html
OIDC 참고: https://docs.github.com/en/actions/how-tos/secure-your-work/security-harden-deployments/oidc-in-aws
