# ver1 → ver1.1 검토안: 이유와 영향

| 변경 | 이유 | 영향 |
|---|---|---|
| 기존 4개 domain 유지 | 기존 기능 구분이 사용 가능 | 불필요한 최상위 폴더 이동 없음 |
| 기능별 실명 담당 적용 | WBS v1.2가 기존 임시 T1~T4 배정과 다름 | README/OWNERS만 최신 담당으로 교체 |
| 공통 AI를 app/ai로 정리 | 최신 구성 요청의 providers/guardrails/tools/graphs/prompts/retrieval/runtime 반영 | ver1의 공통 agents와 중복 생성하지 않음 |
| 업무별 Agent는 기능 안에 배치 | 업무 기능과 그래프/프롬프트를 같이 관리 | 공통 runtime을 의무 경유하도록 실행 규격 분리 |
| 협업/배포 환경 분리 | Supabase 공유 + 각 PC Redis Docker, 배포 때 AWS 사용 | 개발 DB를 로컬 Postgres로 바꾸지 않음 |
| 협업 양식·설정 예시 추가 | 초기 GitHub 협업·환경을 먼저 준비 | 업무 구현·실제 리소스 생성은 하지 않음 |

현재 ver1에는 실행 코드가 없으므로 깨지는 import나 변경되는 실제 DB는 없습니다.
추후 실제 기존 코드가 생긴 경우 같은 책임의 모듈을 재사용하고 복제하지 않습니다.
버전 변경은 확정 승인 의미가 아니라 WBS·메뉴를 반영한 검토안입니다.
