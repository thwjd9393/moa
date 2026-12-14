# MOA 초기 구조·협업 환경 ver2

저장소: https://github.com/thwjd9393/moa.git
기준: 2026-12-14 WBS v1.2 + 메뉴리스트 초안. ver1과 ver1.1 검토안은 그대로 보존했습니다.

**화면·업무 코드·실제 Agent는 만들지 않았습니다.** 폴더·담당 문서·협업 템플릿·환경 설정/배포 템플릿만 있습니다.

## 확정한 환경

- 협업: 각 PC의 React/FastAPI/worker → 팀 Supabase PostgreSQL. Supabase는 아직 미생성.
- Redis: 각자 PC의 Docker. DB 컨테이너는 띄우지 않습니다.
- 배포: Docker → AWS ECR/ECS/Fargate, DB는 이후 RDS PostgreSQL.
- 기존 PC의 5678/5432/8000과 구분: 서비스 18080, 관리자 18081, 운영자 18082, API 18000, Redis 16379 예정.
- 코드/패키지 설치 방식은 팀 확정안을 따릅니다. 이 패키지에 임의 런타임 라이브러리를 추가하지 않았습니다.

## 읽을 순서

1. [변경 이유·영향](docs/CHANGES_FROM_VER1.md)
2. [실명 담당표](docs/TEAM_ASSIGNMENTS.md)
3. [각자 만드는 Agent](docs/AGENT_PLAN.md)
4. [MVC·공통 경계](docs/MVC_AND_AI.md)
5. [환경 설정 순서](docs/ENVIRONMENT_SETUP.md)
6. [공통 인터페이스 공개 순서](docs/contracts/README.md)
7. [문서 간 확인할 차이](docs/OPEN_DECISIONS.md)
8. [전체 폴더](FOLDER_TREE.txt)

각 폴더 README와 OWNERS.json에 기능별 담당자가 있습니다. 상위 domain 전체를 한 명에게 고정하지 않았습니다.
메뉴의 web/admin/ops는 기존 폴더 service/admin/operator에 대응하며 이름을 불필요하게 바꾸지 않았습니다.

## ver2 저장 정보

저장일: 2026-12-14. 담당자·역할 설명과 환경 설정 예시를 유지했습니다. 화면·업무 코드는 포함하지 않았습니다.
버전 저장은 실제 Supabase 연결·Docker 앱 빌드·AWS 배포 또는 팀 미확정 사항의 완료를 뜻하지 않습니다.
