# 공통 계약을 먼저 공개하는 순서

아래 내용은 구현 완료 API가 아니라 합의해야 할 규격입니다. 초기에는 문서/샘플 DTO로 공개하고, 다른 팀원이 같은 공통 기능을 따로 만들지 않습니다.

| 계약 | 주 담당 | 먼저 공개할 내용 |
|---|---|---|
| auth/tenant | 소정 | 검증된 user_id/tenant_id, 멤버십·역할·권한, 요청별 DB 컨텍스트 |
| API/오류/trace | 소정·익현 | 응답 DTO 규칙, 오류 구조·trace_id·기준 시각/출처 |
| 승인/outbox/알림 | 소정 | 8종 조치 요청·resource/version/hash·반려 사유·결정 이벤트·9종 알림 |
| rules | 성우 | evaluate_rule의 rule_id/version/input/allowed/reason/evidence 형식 |
| AI 실행·도구 | 익현 | agent_id/run_id·신뢰된 context·state/schema·guard·usage·tool result |
| 문서 검색 | 익현 | tenant/역할 허용 필터·query·문서:버전:조각·관련도·근거 없음 |
| 캠페인 | 성우 | 캠페인/수단/채널·예산·기간·전략 버전 |
| 예산 | 서윤 | 숫자·통화·기준 시각·이월/전용 조건·코드 계산 결과 |
| 채널 | 소정 | 계정/능력표·mock/live 모드·실행 식별자·오류/재시도 |
| 데모/GTM | 익현·소정 | generate_lead 이벤트·장애 스위치·신호·자동 점검 통계 제외 |

## 반드시 정할 공통 원칙

- 클라이언트·LLM이 보낸 tenant_id/권한을 신뢰하지 않고 인증된 세션에서 검증해 주입.
- 실패 응답에 stack trace·키·댓글/DM 원문·SQL 연결 문자열을 넣지 않음.
- 금액은 통화와 정밀도를 명시하고 코드로 계산. 시변 값은 as_of/source 포함.
- 작업 재시도는 idempotency/resource_version/외부 실행 ID를 합의. 승인 저장과 outbox 원자성 검토.
- DB 모델은 기능 담당, migration 취합/적용은 소정. 공유 개발 DB에서 각자 자동 migration/정기 수집을 중복 실행하지 않음.
- 로그/AI trace는 익현, 불변 감사/승인 기록은 소정. 상호 연결 trace_id와 보관/마스킹 규격 합의.
- 실제 오류 코드 목록·한도 숫자는 미정. 후보를 문서화하고 담당자 합의 후 코드·시험·운영 화면에 같은 값을 반영.
