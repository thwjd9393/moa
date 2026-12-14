# MVC·공통 AI·규칙 경계

- View: frontend 앱의 feature. 입력·표시·로딩.
- Controller: HTTP 요청·인증 의존성·응답 코드.
- Schema: 필수값·타입·입출력 형식.
- Service: 업무 순서·트랜잭션·공통 AI/규칙/작업 호출.
- Model: 데이터 구조. AI 모델과 다른 뜻.
- Agent: 같은 기능의 agents 폴더, 공통 ai/runtime을 통해 실행.
- Rules: 중앙 엔진을 통해 호출할 담당별 순수 결정표/코드.

캠페인 예: View 입력 → Controller/Schema → 성우의 Service → 규칙 엔진 예산/수단 검증 → DB Session/Model 저장 → 응답.
DB 고객사 격리는 모든 실제 DB 경로에서 소정의 infrastructure/tenancy 경계를 사용해야 합니다.
shared ai와 rules는 domain의 비공개 ORM/Controller를 역으로 import하지 않습니다. 필요한 데이터는 허용된 도구/DTO로 받습니다.

루트 infra는 환경·리소스 설정, app/infrastructure는 실행 중 DB/큐/저장 기반입니다.
common/events의 형식과 infrastructure/event_store의 저장 연결도 구분합니다.
미구현 보안은 폴더나 README만으로 구현 완료로 판정하지 않습니다.
