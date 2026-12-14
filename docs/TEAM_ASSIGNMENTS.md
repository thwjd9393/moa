# WBS v1.2 기준 실명 담당

| 담당 | 주요 기능 | 공통 기반 |
|---|---|---|
| 배소정 | 승인·관제·고객사 관리자 | auth·RLS·권한·셸·감사·알림·채널·배포 |
| 임익현 | 거울·지식베이스·어시스턴트·MOA 운영·데모 | AI 공통 기반·관측·MCP·사용량·GTM/GA4 |
| 박서윤 | 홈·전략·성과·인플루언서·예산 | 역할별 참조 설정·예산 조회/계산 도구 |
| 이성우 | 캠페인·콘텐츠·SNS·검수·브랜드/법적 정책 | 규칙 엔진 |

## 기존 domain 안의 기능별 담당

- planning/campaigns: 성우. strategy/budgets/performance/influencers/home: 서윤.
- engagement/creative/sns/consumers: 성우. 채널 계정/연결 설정은 소정.
- governance/brand/review: 성우. knowledge: 익현. approvals/tenancy/audit: 소정.
- operations/monitoring/healing/notifications: 소정. mirror/assistant/platform/demo/simulation: 익현.
- 고도화 전시장·쇼퍼 등은 현재 WBS 범위 밖. 메뉴 초안의 후순위 담당(성우)을 표시하되 이번 구현량으로 세지 않음.

## 공동 폴더의 책임

| 경계 | 주 담당 | 다른 팀원이 하는 일 |
|---|---|---|
| ai 전체·LLM·공통 검사/실행 | 익현 | 공개된 runtime·tool 규격으로 업무 Agent 연결 |
| rules 엔진·공통 결정표 형식 | 성우 | 자기 업무 결정표 작성, 엔진을 복제하지 않음 |
| auth·DB Session·RLS | 소정 | 검증된 사용자/고객사 컨텍스트 사용 |
| worker/배포·승인 outbox | 소정 | 업무 작업/승인 요청 DTO 합의 |
| checkpoint·AI trace·usage | 익현, 소정 RLS 검토 | run_id·resource/version·근거 참조 전달 |
| 공통 셸·HTTP/인증 UI | 소정 | 내 feature를 공개 export/라우터 규약으로 연결 |
| 프론트 AI·출처 공통 타입/표시 | 익현 | 기준 시각·출처·실행 상태 규격 재사용 |
| 예산 조회·영향 계산 | 서윤 | 성우 캠페인/소정 관제에서 조회 도구 사용 |

상위 폴더의 공동 표시는 책임 공백이 아니라 기능별 README의 소유자가 우선한다는 뜻입니다.
WBS_FEATURE_OWNERS.json은 이번 범위 F-001~095의 담당 매핑이며 구현 완료표가 아닙니다.
