# MOA · AI 기반 기업용 통합 마케팅 운영 솔루션

**4인 협업 구조 · ver2**
기준: 2026-12-14 WBS v1.2 · 메뉴리스트 초안
저장소: [thwjd9393/moa](https://github.com/thwjd9393/moa)

> 현재는 **폴더·담당 문서·협업 양식·환경 설정/배포 템플릿**을 준비한 단계입니다.
> 화면·업무 API·실제 Agent·로그인/RLS를 구현한 상태는 아닙니다.

## 바로 찾기

[담당자](#team) · [전체 저장소](#overview) · [백엔드 MVC](#backend) · [AI Agent](#agents) · [공통 기반](#shared) · [프론트 진입점](#frontend) · [환경·문서](#environment) · [작업 규칙](#working)

<a id="team"></a>
## 1. 누가 무엇을 맡나?

| 담당 | 주요 업무 | 공통 기반 | 대표 업무 Agent |
|---|---|---|---|
| **배소정** | 승인 대기열·관제·고객사 관리 | 인증·권한·RLS·공통 셸·감사·채널·알림·배포 | 관제·복구 |
| **임익현** | 거울·지식베이스·어시스턴트·MOA 운영·데모 | AI 공통 기반·관측·MCP·사용량·GTM/GA4 | 브랜드 거울 |
| **박서윤** | 홈·전략 회의·성과·인플루언서·예산 | 역할별 참조 설정·예산 조회/계산 도구 | 전략 회의 |
| **이성우** | 캠페인·콘텐츠·SNS·검수·브랜드/법적 정책 | 규칙 엔진 | 콘텐츠 검수 |

**상위 domain 전체를 한 사람에게 고정하지 않습니다. 하위 기능 폴더의 담당자가 우선입니다.**
상위 폴더의 ‘취합’은 공통 변경·연결을 정리하는 책임이며 모든 하위 기능을 혼자 구현한다는 뜻이 아닙니다.
트리에서는 성을 생략해 **소정 / 익현 / 서윤 / 성우**로 표시합니다.

- [상세 담당표](docs/TEAM_ASSIGNMENTS.md) · [개인별 안내](docs/team/README.md)
- [폴더별 담당·역할 원본](OWNERS.json) · [WBS 기능별 담당](docs/WBS_FEATURE_OWNERS.json)
- 각 폴더의 `README.md`에도 역할과 구현 상태가 있습니다.

<a id="overview"></a>
## 2. 전체 저장소

```text
moa/
├─ frontend/             [소정 취합] 프론트 앱·공통 화면 틀
├─ backend/              [소정 취합] 서버 구조·공통 실행 기반
├─ infra/                [소정] 환경 설정·배포 템플릿
├─ certs/                [소정] DB CA 보관 예정 위치
├─ docs/                 [전원] 설계·담당·계약·원본 문서
├─ .github/              [소정] 협업 양식·기본 CI
├─ compose.yaml                 각 PC의 Redis Docker 설정
├─ .env.example                 협업용 환경변수 양식
├─ .env.aws.example             AWS 배포에 필요한 값 목록
├─ .gitignore                   비밀값·설치 파일 제외
├─ README.md                    이 안내
├─ OWNERS.json                  폴더별 담당·역할
├─ VERSION.json                 버전·준비 상태
├─ VERSION.txt                  버전 안내
└─ FOLDER_TREE.txt              전체 폴더 목록
```

| 구분 | 사용할 구성 |
|---|---|
| 협업 중 앱 | 각 PC에서 React·FastAPI·worker 실행 계획 |
| 협업 DB | 팀 **Supabase PostgreSQL + pgvector** |
| 협업 Redis | **각 PC에서 Redis만 Docker로 실행** |
| 배포 | Docker → AWS ECR/ECS/Fargate, DB는 이후 RDS PostgreSQL |

환경 파일은 준비용입니다. 실제 Supabase 연결·앱 이미지 빌드·AWS 배포가 끝났다는 뜻은 아닙니다.

<a id="backend"></a>
## 3. 백엔드 업무 폴더 — 기능별 MVC

**내 기능의 HTTP·DTO·업무 흐름·DB 모델은 `backend/app/domains/`에서 관리합니다.**

| 영역 | 기능별 담당 |
|---|---|
| `planning` | 캠페인: **성우** / 전략·예산·성과·인플루언서·홈: **서윤** |
| `engagement` | 제작·SNS·소비자 참고: **성우** / 채널 연결 설정: **소정** |
| `governance` | 정책·검수: **성우** / 지식자료: **익현** / 승인·고객사·감사: **소정** |
| `operations` | 관제·복구·알림: **소정** / 거울·어시스턴트·운영·데모: **익현** |

<details>
<summary><strong>백엔드 기능별 폴더·담당자 전체 펼치기</strong></summary>

```text
backend/app/domains/
├─ planning/  [서윤 · 성우] 기획·전략·성과
│  ├─ campaigns/  [성우] 캠페인·여러 수단 연결
│  ├─ strategy/  [서윤] 전략 회의
│  │  └─ agents/  [서윤] 해당 업무 Agent
│  │     └─ prompts/  [서윤] 해당 업무 전용 프롬프트
│  ├─ budgets/  [서윤] 예산 관리·조회·계산
│  ├─ agent_references/  [서윤] 역할별 문서·도구 허용 목록
│  ├─ performance/  [서윤] 성과·예측 원장·보고서
│  │  └─ agents/  [서윤] 해당 업무 Agent
│  │     └─ prompts/  [서윤] 해당 업무 전용 프롬프트
│  ├─ influencers/  [서윤] 인플루언서 후보
│  │  └─ agents/  [서윤] 해당 업무 Agent
│  │     └─ prompts/  [서윤] 해당 업무 전용 프롬프트
│  ├─ home/  [서윤] 홈·오늘 브리핑
│  │  └─ agents/  [서윤] 해당 업무 Agent
│  │     └─ prompts/  [서윤] 해당 업무 전용 프롬프트
│  └─ exhibition/  [성우] 전시장 — 고도화
├─ engagement/  [성우 · 소정] 콘텐츠·SNS
│  ├─ creative/  [성우] 콘텐츠 제작
│  │  └─ agents/  [성우] 해당 업무 Agent
│  │     └─ prompts/  [성우] 해당 업무 전용 프롬프트
│  ├─ sns/  [성우] 인박스·답변·발행
│  │  └─ agents/  [성우] 해당 업무 Agent
│  │     └─ prompts/  [성우] 해당 업무 전용 프롬프트
│  ├─ consumers/  [성우] 가상 소비자 참고
│  │  └─ agents/  [성우] 해당 업무 Agent
│  │     └─ prompts/  [성우] 해당 업무 전용 프롬프트
│  ├─ connections/  [소정] 채널 연결 설정
│  └─ salesroom/  [성우] QR별 세일즈룸 — 고도화
├─ governance/  [소정 · 익현 · 성우] 정책·검수·고객사 관리
│  ├─ brand/  [성우] 브랜드 정책
│  ├─ legal_policies/  [성우] 공통 법적 규제 정책
│  ├─ review/  [성우] 콘텐츠 검수
│  │  └─ agents/  [성우] 해당 업무 Agent
│  │     └─ prompts/  [성우] 해당 업무 전용 프롬프트
│  ├─ knowledge/  [익현] 지식자료·문서 관리
│  ├─ approvals/  [소정] 승인·반려
│  ├─ tenancy/  [소정] 고객사·멤버·역할
│  └─ audit/  [소정] 감사 기록
└─ operations/  [소정 · 익현 · 성우] 관제·분석·운영
   ├─ monitoring/  [소정] 관제 현황·감시
   ├─ healing/  [소정] 복원·재점검
   │  └─ agents/  [소정] 해당 업무 Agent
   │     └─ prompts/  [소정] 해당 업무 전용 프롬프트
   ├─ notifications/  [소정] 앱·이메일 알림
   ├─ ad_spend_limits/  [소정] 실광고 지출 한도
   ├─ mirror/  [익현] 브랜드 거울
   │  └─ agents/  [익현] 해당 업무 Agent
   │     └─ prompts/  [익현] 해당 업무 전용 프롬프트
   ├─ assistant/  [익현] 내부 어시스턴트
   │  └─ agents/  [익현] 해당 업무 Agent
   │     └─ prompts/  [익현] 해당 업무 전용 프롬프트
   ├─ platform/  [익현] MOA 운영자 관리
   ├─ demo/  [익현] 상담 데모 상태
   ├─ simulation/  [익현] 합성 데이터 재생
   ├─ retention/  [익현] 보관 기한 삭제
   ├─ announcements/  [익현] 공지
   ├─ feature_flags/  [익현] 기능 켜기·끄기
   └─ shopper/  [성우] 미스터리 쇼퍼 — 고도화
```

</details>

각 기능 폴더에서 이후 작성할 MVC 파일은 다음과 같습니다. **아래 파일들은 예정 역할이며 현재 업무 코드는 없습니다.**

| 예정 파일/위치 | 책임 | 담당 |
|---|---|---|
| React feature | 입력·표시·로딩·API 요청: **View** | 해당 기능 담당 |
| `controllers.py` | HTTP 요청·응답·인증 의존성·Service 연결 | 해당 기능 담당 |
| `schemas.py` | 필수값·입력/출력 형식 검증 | 해당 기능 담당 |
| `services.py` | 업무 순서·트랜잭션·공통 기반 호출 | 해당 기능 담당 |
| `models.py` | DB 데이터 구조: **AI 모델과 다른 의미** | 해당 기능 담당 |
| `repositories.py` | 필요할 때 복잡한 조회·저장 분리 | 해당 기능 담당 |

```text
View → Controller/Schema → Service
                         ├─ 공통 규칙 엔진
                         ├─ 공통 AI 실행 입구
                         └─ DB Session + Model/Repository
```

고도화 전시장·쇼퍼·세일즈룸은 폴더를 남겨 두었으며 이번 구현 완료 기능으로 세지 않습니다.
[MVC 상세 안내](docs/MVC_AND_AI.md) · [문서 간 확인 사항](docs/OPEN_DECISIONS.md)

<a id="agents"></a>
## 4. AI 공통 기반과 각자의 Agent

**공통 기반은 익현이 만들고, 각자의 업무 Agent는 각 기능 담당자가 만듭니다.**

| 담당 | 대표 Agent | 작성 위치 |
|---|---|---|
| 소정 | 관제·복구 | `backend/app/domains/operations/healing/agents/` |
| 익현 | 브랜드 거울 | `backend/app/domains/operations/mirror/agents/` |
| 서윤 | 전략 회의 | `backend/app/domains/planning/strategy/agents/` |
| 성우 | 콘텐츠 검수 | `backend/app/domains/governance/review/agents/` |

업무 Agent 아래의 `prompts/`도 같은 담당자가 관리합니다.
그 외 제작·SNS·성과·어시스턴트 등의 Agent는 WBS 순서로 확장합니다.

<details>
<summary><strong>공통 AI 폴더의 책임 펼치기</strong></summary>

```text
backend/app/ai/
├─ providers/  [익현] LLM 제공자 연결·모델 선택
├─ guardrails/  [익현] 금지·개인정보·입출력 검사
├─ tools/  [익현] 공통 도구 등록·호출 규격
├─ graphs/  [익현] 공통 진입·종료·재사용 실행 골격
├─ prompts/  [익현] 공통 프롬프트·버전 레지스트리
├─ retrieval/  [익현] 문서 검색·근거 조각·허용 범위
└─ runtime/  [익현] 실행·출력 검사·한도·추적
```

</details>

| 구분 | 위치·원칙 |
|---|---|
| 업무 그래프·노드·상태·업무 프롬프트 | `domain/기능/agents/` |
| 공통 실행·입출구·한도·추적 | `backend/app/ai/runtime/`, `guardrails/` 등 |
| LLM 제공자 연결 | `ai/providers/llm.py` 한 곳에 작성할 계획 |
| 공통 프롬프트·버전 레지스트리 | `ai/prompts/` |
| 관리자 AI 에이전트 메뉴 | 역할별 참조 설정·프롬프트 버전 관리. **새 Agent 제작 화면이 아님** |

```text
내 Controller → 내 Service → 공통 ai/runtime
 → 인증에서 검증한 사용자·tenant 컨텍스트 주입
 → 공통 입력 검사
 → 내 업무 Agent
      ├─ LLM: 공통 providers
      ├─ 문서 검색: 공통 retrieval
      ├─ 숫자·상태: 허용된 조회 도구
      └─ 금지·금액·권한: 공통 rules 엔진
 → 공통 출력 검사·사용량·실행 기록
 → 내 Service의 저장·승인 요청
```

각 domain에서 제공자 SDK를 직접 호출하거나 공통 검사를 우회하지 않는 규격입니다.
현재 실제 runtime·검사·Agent·보안 기능이 구현된 상태는 아닙니다.
[대표 Agent의 입력·출력·흐름·평가 항목](docs/AGENT_PLAN.md)

<a id="shared"></a>
## 5. 규칙·인증·DB·외부 연결 공통 폴더

<details>
<summary><strong>공통 폴더별 담당·역할 전체 펼치기</strong></summary>

```text
backend/app/
├─ api/  [소정] Controller 등록 취합
├─ auth/  [소정] 로그인·세션·역할 검증
├─ common/  [소정(기반) · 익현(AI 공통)] 공통 설정·상수·함수·형식
├─ rules/  [성우] 공통 규칙 엔진 / 담당별 순수 규칙
│  ├─ planning/  [서윤 · 성우] 기획·전략·성과 규칙
│  ├─ engagement/  [성우 · 소정] 콘텐츠·SNS 규칙
│  ├─ governance/  [소정 · 익현 · 성우] 정책·검수·고객사 관리 규칙
│  ├─ operations/  [소정 · 익현 · 성우] 관제·분석·운영 규칙
│  └─ catalogs/  [성우] 결정표·설정 데이터 취합
├─ tasks/  [소정(worker 실행) · 익현(AI 계약)] arq 작업 등록·예약·정기 실행
├─ infrastructure/  [소정] 실행 중 DB·큐·저장 공통 기반
│  ├─ tenancy/  [소정] DB 요청의 고객사 격리
│  ├─ database/  [소정] DB Session·Supabase 연결
│  ├─ queue/  [소정] Redis·arq 연결
│  ├─ execution/  [소정] 실행 상태·outbox 전달
│  ├─ checkpoints/  [익현(Agent) · 소정(격리)] Agent 상태 저장·재개 / 고객사 격리 검토
│  └─ event_store/  [소정(감사) · 익현(AI 실행)] 감사·AI 실행 기록 저장 연결
└─ integrations/  [소정] 외부 서비스 연결 규약
   ├─ channels/  [소정] SNS 연결·채널 능력표
   ├─ image_generation/  [성우] 이미지 생성 연결
   ├─ data_tools/  [익현(GA4) · 서윤(예산 도구)] GA4·광고 성과 / 예산 조회 도구
   ├─ mcp/  [익현] MCP 서버·도구 연결
   ├─ search/  [익현] 공식 검색 API
   ├─ email/  [소정] 알림 이메일
   ├─ storage/  [소정] 파일·생성물 저장
   └─ bloom/  [소정] 외부 BLOOM 연결 — 담당 배정 제안
```

</details>

| 공통 경계 | 담당·책임 |
|---|---|
| `api`, `auth` | 소정: Controller 연결·로그인·세션·역할 검증 |
| `common` | 소정: 설정·인증 컨텍스트·알림 이벤트 / 익현: AI 이벤트·폭주 방어 기준 |
| `rules` | 성우: 엔진·형식 취합 / 각 담당자: 자기 업무의 결정표 |
| `tasks` | 소정: worker·예약·정기 실행 / 익현: AI 작업 계약 |
| `infrastructure/database`, `tenancy` | 소정: DB Session·고객사 격리 |
| `infrastructure/checkpoints` | 익현: Agent 저장·재개 / 소정: DB·격리 검토 |
| `infrastructure/event_store` | 소정: 감사 기록 / 익현: AI 실행 기록 |
| `integrations/channels` | 소정: 실제/mock 채널 연결·채널 능력표 |
| `integrations/image_generation` | 성우: 교체 가능한 이미지 생성 연결 |
| `integrations/data_tools` | 익현: GA4 / 서윤: 예산 조회·계산 도구 |
| `integrations/bloom` | 소정 배정 **제안**. WBS 확정 배정 아님. 전체 소스·DB 복제 금지 |

금지·금액·권한은 LLM이 아니라 규칙/코드가 판단합니다.
채널 능력표의 ‘지원 가능’은 실행 권한이나 승인 완료를 의미하지 않습니다.

<a id="frontend"></a>
## 6. 프론트 — 제품 진입점 3개

| 앱 폴더 | 사용자·문서 표기 | 조립 책임 |
|---|---|---|
| `frontend/apps/service` | 고객사 사용자 · `web` | 소정: 공통 셸 |
| `frontend/apps/admin` | 고객사 관리자 · `admin` | 소정 |
| `frontend/apps/operator` | MOA 솔루션 관리자 · `ops` | 소정: 셸 / 익현: 주요 메뉴 |
| `frontend/apps/demo-site` | 별도 교육용 시연 사이트 | 익현 |

저장소는 하나, 제품 앱은 별도 진입점·빌드·배포를 계획합니다. `demo-site`는 제품 관리 앱과 구분합니다.
**앱 조립 담당자와 그 안의 메뉴 담당자는 다릅니다.** 예: 관리자 앱의 예산은 서윤, 정책은 성우, 지식자료는 익현입니다.

<details>
<summary><strong>서비스·관리자·운영자 메뉴별 담당 폴더 전체 펼치기</strong></summary>

```text
frontend/
├─ apps/  [소정] 제품별 진입점
│  ├─ service/  [소정] 고객사 사용자 진입점
│  │  └─ src/  [소정] 앱 진입·라우팅 예정 위치
│  │     └─ features/  [소정] 메뉴별 View 작성 예정 위치
│  │        ├─ planning/  [서윤 · 성우] 기획·전략·성과
│  │        │  ├─ campaigns/  [성우] 캠페인·여러 수단 연결
│  │        │  ├─ strategy/  [서윤] 전략 회의
│  │        │  ├─ performance/  [서윤] 성과·예측 원장·보고서
│  │        │  ├─ influencers/  [서윤] 인플루언서 후보
│  │        │  └─ home/  [서윤] 홈·오늘 브리핑
│  │        ├─ engagement/  [성우 · 소정] 콘텐츠·SNS
│  │        │  ├─ creative/  [성우] 콘텐츠 제작
│  │        │  ├─ sns/  [성우] 인박스·답변·발행
│  │        │  └─ consumers/  [성우] 가상 소비자 참고
│  │        ├─ governance/  [소정 · 익현 · 성우] 정책·검수·고객사 관리
│  │        │  ├─ brand/  [성우] 브랜드 정책
│  │        │  ├─ review/  [성우] 콘텐츠 검수
│  │        │  ├─ knowledge/  [익현] 지식자료·문서 관리
│  │        │  └─ approvals/  [소정] 승인·반려
│  │        └─ operations/  [소정 · 익현 · 성우] 관제·분석·운영
│  │           ├─ monitoring/  [소정] 관제 현황·감시
│  │           ├─ healing/  [소정] 복원·재점검
│  │           ├─ notifications/  [소정] 앱·이메일 알림
│  │           ├─ mirror/  [익현] 브랜드 거울
│  │           └─ assistant/  [익현] 내부 어시스턴트
│  ├─ admin/  [소정] 고객사 관리자 진입점
│  │  └─ src/  [소정] 앱 진입·라우팅 예정 위치
│  │     └─ features/  [소정] 메뉴별 View 작성 예정 위치
│  │        ├─ planning/  [서윤 · 성우] 기획·전략·성과
│  │        │  ├─ budgets/  [서윤] 예산 관리·조회·계산
│  │        │  ├─ agent_references/  [서윤] 역할별 문서·도구 허용 목록
│  │        │  └─ campaign_methods/  [성우] 캠페인 수단 설정
│  │        ├─ engagement/  [성우 · 소정] 콘텐츠·SNS
│  │        │  ├─ connections/  [소정] 채널 연결 설정
│  │        │  └─ automation_templates/  [성우] 사전 승인 답변 틀
│  │        ├─ governance/  [소정 · 익현 · 성우] 정책·검수·고객사 관리
│  │        │  ├─ brand/  [성우] 브랜드 정책
│  │        │  ├─ knowledge/  [익현] 지식자료·문서 관리
│  │        │  ├─ approvals/  [소정] 승인·반려
│  │        │  ├─ tenancy/  [소정] 고객사·멤버·역할
│  │        │  ├─ audit/  [소정] 감사 기록
│  │        │  └─ automation_permissions/  [소정] 조치별 승인·자동화 권한
│  │        └─ operations/  [소정 · 익현 · 성우] 관제·분석·운영
│  │           ├─ notifications/  [소정] 앱·이메일 알림
│  │           ├─ assistant_history/  [익현] 어시스턴트 대화 이력
│  │           ├─ mirror_inputs/  [익현] 거울 입력 자료
│  │           ├─ prompt_versions/  [익현] 프롬프트 버전 설정
│  │           └─ usage/  [익현] 요금·사용량·원가
│  ├─ operator/  [소정(공통 셸) · 익현(메뉴)] MOA 운영자 진입점
│  │  └─ src/  [소정(공통 셸) · 익현(메뉴)] 앱 진입·라우팅 예정 위치
│  │     └─ features/  [소정(공통 셸) · 익현(메뉴)] 메뉴별 View 작성 예정 위치
│  │        ├─ governance/  [성우] 정책·검수·고객사 관리
│  │        │  ├─ legal_policies/  [성우] 공통 법적 규제 정책
│  │        │  └─ rules/  [성우] 공통 규칙 엔진 / 담당별 순수 규칙
│  │        └─ operations/  [소정 · 익현 · 성우] 관제·분석·운영
│  │           ├─ ad_spend_limits/  [소정] 실광고 지출 한도
│  │           ├─ platform/  [익현] MOA 운영자 관리
│  │           ├─ simulation/  [익현] 합성 데이터 재생
│  │           ├─ announcements/  [익현] 공지
│  │           ├─ feature_flags/  [익현] 기능 켜기·끄기
│  │           ├─ execution_traces/  [익현] AI 실행 추적
│  │           ├─ model_settings/  [익현] AI 모델 설정
│  │           ├─ service_state/  [익현] 서비스 상태·폭주 경보
│  │           └─ usage/  [익현] 요금·사용량·원가
│  └─ demo-site/  [익현] 별도 교육용 시연 사이트
│     └─ src/  [익현] 앱 진입·라우팅 예정 위치
│        └─ features/  [익현] 메뉴별 View 작성 예정 위치
│           └─ operations/  [소정 · 익현 · 성우] 관제·분석·운영
│              └─ demo/  [익현] 상담 데모 상태
└─ packages/  [소정] 공통 패키지
   ├─ common/  [소정(HTTP·인증) · 익현(AI·출처)] 공통 설정·상수·함수·형식
   │  ├─ http/  [소정] 공통 HTTP·인증·오류 형식
   │  └─ ai/  [익현] AI·실행·출처 표시 규격
   └─ ui/  [소정] 공통 UI 작성 예정 위치
```

</details>

앱 간 화면을 복사하거나 직접 import하기보다 `frontend/packages/common`, `ui`의 공통 규격을 사용합니다.
앱 분리만으로 보안이 완료되지 않으며 API 역할 검사와 DB RLS가 필요합니다.

<a id="environment"></a>
## 7. 환경 설정·테스트·협업 문서

<details>
<summary><strong>환경·테스트·협업 문서 폴더 전체 펼치기</strong></summary>

```text
infra/
├─ aws/  [소정] 추후 AWS 배포 설정
│  ├─ ecs/  [소정] ECS task 설정 템플릿
│  └─ github_oidc/  [소정] GitHub→AWS 인증 템플릿
├─ docker/  [소정] 배포 Dockerfile 템플릿
├─ local/  [소정] 로컬 환경 안내
└─ supabase/  [소정] DB 확장·앱 역할·RLS 초기 준비

backend/migrations/  [소정 취합 · 기능 담당자 작성] DB 변경 이력

backend/tests/
├─ planning/  [서윤 · 성우] 기획·전략·성과 테스트
├─ engagement/  [성우 · 소정] 콘텐츠·SNS 테스트
├─ governance/  [소정 · 익현 · 성우] 정책·검수·고객사 관리 테스트
├─ operations/  [소정 · 익현 · 성우] 관제·분석·운영 테스트
└─ security/  [소정] RLS·권한·비밀·공통 검사

.github/
├─ ISSUE_TEMPLATE/  [소정] 기능·오류 이슈 양식
├─ workflows/  [소정] 기본 구조 검사 CI
└─ pull_request_template.md  [소정] PR 작성 양식

docs/
├─ agents/  [전원 · 각 업무 Agent 담당] Agent 설계 안내
├─ contracts/  [전원 · 공통 담당별 공개] 구현 전 공개할 인터페이스
├─ requirements/  [전원 · 담당별 문서] 요구사항 관리
├─ sources/  [전원] 메뉴·WBS 원본
└─ team/  [전원 · 담당별 문서] 개인별 담당 안내
```

</details>

| 환경/파일 | 현재 용도 |
|---|---|
| `compose.yaml` | 각 PC의 Redis만 실행하는 설정: 호스트 `16379` → 컨테이너 `6379` |
| `.env.example` | Supabase 개발 연결·로컬 포트·비밀값 자리·작업 활성화 양식 |
| `.env.aws.example` | AWS 계정·역할·이미지·RDS·Redis·Secret에 필요한 값 목록 |
| `infra/supabase` | vector 확장 등 개발 DB 초기 준비. 업무 테이블 변경은 migrations |
| `infra/docker` | 앱 코드·확정 패키지 파일 준비 후 사용할 Dockerfile 템플릿 |
| `infra/aws` | 실제 ARN·리소스·이미지 값이 필요한 ECS/OIDC 템플릿 |
| `.github` | 기능/오류 이슈·PR 양식, 기본 구조 검사 CI |

기존 PC의 `5678`, `5432`, `8000`과 구분해 서비스 `18080`, 관리자 `18081`, 운영자 `18082`, API `18000`, Redis `16379`를 계획했습니다.
현재 앱 개발 서버는 없으므로 포트 숫자를 적은 것만으로 앱이 실행되지는 않습니다.

- [환경 설정 순서](docs/ENVIRONMENT_SETUP.md)
- [채울 환경 값 목록](docs/ENVIRONMENT_VALUES.md)
- [검증한 범위와 아직 확인하지 못한 것](docs/VERIFICATION.md)
- [버전·준비 상태](VERSION.json)

**Supabase 개발 연결·앱/RLS·Docker 앱 이미지·AWS 배포는 실제 구현/연결 후 별도로 검증해야 합니다.**

<a id="working"></a>
## 8. 팀원이 처음 작업할 때

1. [담당표](docs/TEAM_ASSIGNMENTS.md)와 내 기능 폴더의 `README.md`를 읽습니다.
2. [공통 인터페이스](docs/contracts/README.md)를 먼저 합의합니다. 아직 공개되지 않은 공통 부품을 각자 복제하지 않습니다.
3. 내 기능의 Schema → Model/migration → 규칙·Service → Controller → View 순서로 역할을 나눕니다.
4. Agent는 내 기능에서 작성하되 공통 AI 실행 경계로 연결합니다.
5. 공통 파일·DB 변경은 해당 취합 담당자와 검토하고 정상·실패·경계값을 확인합니다.
6. 관련 F-ID/WBS 번호·영향·검증 결과를 이슈와 PR에 적습니다. 미구현 기능은 완료로 표시하지 않습니다.

| 헷갈리는 이름 | 한 줄 구분 |
|---|---|
| `domains` | 내 업무의 MVC |
| `domain/기능/agents` | 내가 만드는 업무 Agent |
| `ai` | 모든 Agent가 거치는 공통 실행·검사 |
| `rules` | 코드가 금지·금액·권한을 판정 |
| `tasks` | 일을 언제 worker에서 실행할지 |
| `integrations` | 외부 서비스와 어떻게 연결할지 |
| `infrastructure` | 실행 중 DB·큐·격리·저장을 어떻게 제공할지 |
| 루트 `infra` | 실행 환경과 배포 리소스를 어떻게 준비할지 |
| `common` | 여러 기능이 공유하는 설정·형식·상수·함수 |

> 담당이나 위치가 다르게 보이면 [OWNERS.json](OWNERS.json), 해당 폴더 README, [WBS 매핑](docs/WBS_FEATURE_OWNERS.json)을 함께 확인하세요.
> 팀 미확정 사항은 [OPEN_DECISIONS](docs/OPEN_DECISIONS.md)에 남겨 두었습니다.
