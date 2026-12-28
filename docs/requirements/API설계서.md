# MOA API스펙

## 0. 원본 읽는 법

| 원본 절             | 내용                                                                                                     | 언제 보나                         |
| ------------------- | -------------------------------------------------------------------------------------------------------- | --------------------------------- |
| 1절 공통 규약       | 경로 · 인증 · 고객사 결정 · 오류 · 페이지 · 값 형식 · 긴 작업 · 승인 · 파일 · 멱등 · 대량 조치 | **모두 먼저 한 번**               |
| 2절 엔드포인트 목록 | 메뉴별 API 번호 · Method · Path · 권한 · 관련 기능/화면 · 구현 단계                                 | 내 메뉴 범위를 찾을 때            |
| 3절 엔드포인트 상세 | 요청 · 응답 필드 · 규칙 · 오류 · 남기는 이벤트(EV)                                                   | 라우트를 만들 때                  |
| 4절 /chat 스트리밍  | 어시스턴트 SSE 이벤트 · 검사 순서                                                                       | 어시스턴트 담당                   |
| 5절 규칙 평가       | `evaluate_rule()` 함수 계약 · `RuleDecision`                                                        | 규칙 엔진 · 에이전트 담당         |
| 6절 웹훅            | 받는 웹훅 · 서명 · 멱등                                                                                | 채널 연동 · 데모 사이트 담당      |
| 7절 클라이언트 생성 | openapi.json → `api-client` 생성 · 이름 규칙 · CI 대조                                              | 프론트 전원 · 백엔드 라우트 담당  |
| 8절 결정 기록       | 정한 내용과 이유(C-번호)                                                                                 | 왜 이렇게 정했는지 궁금할 때      |

## 1. 경로 · 이름 규칙

| 항목                      | 약속                                                                                                                       |
| ------------------------- | -------------------------------------------------------------------------------------------------------------------------- |
| 베이스 URL                | `/api/v1` · 백엔드는 FastAPI 하나 · web · admin · ops가 같은 API 사용                                                     |
| 앱별 경로                 | web 접두어 없음 · admin `/admin/*` · ops `/ops/*` · 공개 `/public/*` · 로그인 `/auth/*` · 받는 웹훅 `/hooks/*`          |
| 상태 점검                 | `/healthz` · `/readyz` 는 `/api/v1` 밖                                                                                     |
| 프론트 `/api/*`           | 개발 서버 · 정적 호스팅이 백엔드로 넘기기만 함 · 같은 출처라 CORS 자격 증명 없음                                          |
| 이름                      | 경로: 복수 명사 + kebab-case · JSON 필드: snake_case · 열거 값: 소문자 snake_case                                         |
| 형식                      | JSON(`utf-8`) · 파일 `multipart/form-data` · 스트림 `text/event-stream` · 내려받기 `text/csv`                             |
| 조회                      | GET                                                                                                                        |
| ops 화면 주소 ≠ API 경로 | `/ops/evaluation` → `/ops/evals` · `/ops/traces` → `/ops/runs` · `/ops/legal` → `/ops/legal-policies` · `/ops/announcements` → `/ops/notices` · `/ops/scenarios` → `/ops/demo` |
| 버전                      | 필드 추가 · 새 API: v1 안에서 · 필드 삭제 · 의미 변경: `/api/v2` · OpenAPI `info.version` 은 스키마 semver(문서 버전과 별개) |

**경로 끝 동사** - 새 경로는 아래 동사만 사용. 새 동사는 원본 7.2에 먼저 추가

| 뜻                         | 동사                 | 예                                                                   |
| -------------------------- | -------------------- | -------------------------------------------------------------------- |
| 승인 · 반려 등 결정       | `decide`           | `POST /approvals/{approval_id}/decide`                             |
| 저장해 둔 판으로 되돌리기  | `restore`          | 정책 판 되돌리기(API-272)                                            |
| 실행된 조치 되돌리기       | `revert`           | `POST /actions/{action_id}/revert`(API-067)                        |
| 외부 조치 요청             | `request-{action}` | `POST /monitoring/incidents/{incident_id}/request-action`(API-059) |
| 저장하지 않는 AI 칸 채우기 | `ai-fill`          | 화면 칸만 채움(API-071 · API-131)                                    |
| 답글 후보                  | `reply-candidates` | `POST /inbox/items/{item_id}/reply-candidates`(API-030)            |
| 저장되는 초안 자원         | `drafts`           | 저장 자원일 때만                                                     |
| 대량 조치                  | `batch`            | `POST /{자원}/batch`(7절)                                          |

**주요 경로**

- **인박스 글 하나**: `/inbox/items/{item_id}` 아래(API-028 · 029 · 031 · 033)
- **인박스 요약 + 건수**: API-021 하나(`?include=facets`)
- **회의 준비**: `GET /meetings/setup`(API-117) 하나
- **인플루언서 추천 근거**: `POST /influencers/reasons`(API-126) 묶음 호출 · 후보 10명까지
- **대량 조치**: `POST /approvals/batch` · `POST /inbox/items/batch` · `POST /brand-monitoring/mentions/batch`

## 2. 로그인 · 고객사 · 권한

**로그인**

- **인증 헤더**: `Authorization: Bearer {access_token}`
- **로그인 · 가입 · 비밀번호**: Cognito 관리형 로그인 창이 처리 · MOA 서버는 비밀번호를 받지 않음
- **서버 담당**: 창 주소 만들기 · 코드 교환(API-580 · API-581) · 갱신 토큰은 서버 세션 + HttpOnly 쿠키(API-582)
- **화면 담당**: 액세스 토큰은 **메모리에만** 보관
- **로그인 콜백**(API-581): 내부 사용자를 DB 함수 `user_resolve` 로 만들거나 찾음
- **토큰 만료**: 401 `auth_expired` → API-582 **한 번만** 호출 → 실패하면 세션 만료 화면(SCR-082)
- **앱 클라이언트**: 둘(web · admin 공용 / ops) · 액세스 토큰 `client_id` 로 부를 수 있는 경로 구분
  - 액세스 토큰에는 `aud` 가 없음
  - `client_id` 만 틀리면 `/ops/*` 는 404 · web · admin 경로는 403
- **운영자**: 2단계 인증은 서버가 확인 · 약관 동의 대상 아님
- **로컬**: `AUTH_PROVIDER=dev` + 개발 로그인 API-584(로컬 밖에서는 404)
- **SSE**: `fetch` + `Authorization: Bearer` 로 열기 · 입장권 API 없음

**고객사(테넌트)**

- **고객사는 서버가 정함**: 요청 본문 · 쿼리 · 헤더에 `tenant_id` 가 있으면 422 `validation_failed`(`reason=tenant_field_not_allowed`)
- **결정 순서**: 토큰 `sub` → 저장된 현재 고객사 → 멤버십 · 역할 확인 → 트랜잭션 안 `set_config('app.tenant_id', …, true)` → RLS가 거름
- **다른 고객사 자원 ID**: **404** `not_found` · 403으로 답해 존재를 알리지 않음
- **AI 툴**: 같은 세션 값 주입 · LLM이 `tenant_id` · `user_id` 를 인자로 넘기지 않음
- **ops 예외**: 경로 · 쿼리로 대상 고객사 선택(본문은 여전히 금지)
- **1단계**: 계정 하나에 고객사 하나 · 고객사 전환(API-600 · API-601)은 계약만 두고 만들지 않음

**권한 표기**

| 표기                          | 뜻                                                              |
| ----------------------------- | --------------------------------------------------------------- |
| 관리자 · 책임자 · 마케터    | 고객사 관리자 · 마케팅 책임자(승인 담당) · 마케터             |
| 전원                          | 관리자 · 책임자 · 마케터                                      |
| 운영자                        | MOA 운영자(ops만 · Cognito 운영자 그룹 + 서버 운영자 표 둘 다) |
| 공개(…) · 로그인한 사람(…) | 괄호 안이 확인 수단                                             |

- **권한 판정**: 요청마다 RULE-001 · 거부는 403 `forbidden` + EV-004
- **버튼 숨김은 화면 편의일 뿐**: 서버가 같은 판정을 다시 함

## 3. 오류 형식

- **형식**: RFC 9457 Problem Details(`application/problem+json`)
- **모든 응답**: `X-Request-Id` 포함
- **오류 본문 금지**: 개인정보 원문 · 키 · 스택

```json
{ "type": "https://moa.example/errors/rule_blocked", "title": "규칙에 막혔어요", "status": 422,
  "code": "rule_blocked", "detail": "검수 결과 차단 1건이 있어 승인을 요청할 수 없어요", "request_id": "req_01J…",
  "rule": { "rule_id": "RULE-016", "rule_version": 3, "params_version": null, "result": "block", "matched_row": "r12", "error": null },
  "errors": [ { "field": "text", "reason": "banned_expression" } ] }
```

| HTTP                     | code                                                                                                                                                                                                                  |
| ------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 400                      | `bad_request`                                                                                                                                                                                                       |
| 401                      | `auth_required` · `auth_expired`                                                                                                                                                                                 |
| 403                      | `forbidden` · `consent_required`(필수 동의 없음) · `tenant_inactive`(비활성 고객사)                                                                                                                           |
| 404                      | `not_found`(없거나 다른 고객사 자원 · 꺼진 고도화 플래그)                                                                                                                                                          |
| 409                      | `version_conflict` · `already_decided` · `pending_request_exists` · `invalid_step` · `conflict` · `needs_human_confirm` · `fingerprint_mismatch` · `request_in_progress`                       |
| 410                      | `retention_expired`                                                                                                                                                                                                 |
| 413                      | `payload_too_large`                                                                                                                                                                                                 |
| 422                      | `validation_failed` · `idempotency_key_reused` · `rule_blocked` · `human_only` · `credential_invalid` · `channel_unsupported` · `pii_mask_failed` · `preview_unavailable` · `limit_reached` |
| 429                      | `quota_exceeded` · `runaway_limit` · `rate_limited`                                                                                                                                                           |
| 500 · 502 · 503 · 504 | `internal_error` · `upstream_failed`(504는 시간 초과 · `reason=timeout`) · `maintenance`                                                                                                                   |

- **오류 코드 32종**: 코드별 발생 조건은 원본 1.5절 표
- **새 코드**: 만들기 전에 1.5절에 먼저 추가 · 이 표와 백엔드 `ErrorCode` 열거형 일치를 CI가 확인
- **새 코드 기준**: 화면 행동(다시 읽기 · 재시도 · 확인 받기 · 이동)이 달라질 때만
  - 세부 구분은 `errors[].reason`(예: `invite_expired` · `no_membership`)
- **여러 항목 저장 중 일부만 막힘**: 200 + 항목별 `outcome`(`saved` · `blocked` · `held` · `unchanged`)
  - 422는 아무것도 저장하지 않았을 때만

## 4. 목록 · 값 형식

| 항목              | 약속                                                                                                                                                                        |
| ----------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 페이지            | 커서 방식 `?cursor=&limit=` · 기본 20 · 최대 100 · 응답 `{ items, next_cursor, total }` · `total` 은 건수를 보이는 목록만 · 커서는 정렬 키 + ID                    |
| 정렬              | `?sort=created_at` · 내림차순 `-created_at` · 계속 바뀌는 정렬(긴급순 등)은 첫 요청 시각을 커서에 고정                                                                |
| 필터              | 여러 값은 같은 이름 반복(`?type=reply&type=hide`) · 검색 `?q=` · 필터별 건수 `facets`                                                                                  |
| 기간              | KST 날짜 `from` · `to`(양 끝 포함 · `to` 다음 날 0시 미만으로 계산) 또는 상대 기간 `?period=`(`today` · `last_7d` 등) · 둘을 함께 보내면 422                          |
| 시각              | ISO 8601 + 오프셋 · 저장 UTC · 응답 KST · 1단계 KST 고정(고객사별 시간대 없음)                                                                                          |
| 금액              | `Money { amount: 정수 원, currency: "KRW" }` · 추정 원가는 `EstimatedMoney`(`estimate: true` · `as_of` · `stale`)                                                  |
| ID                | 접두어 + ULID(`apr_` 승인 · `act_` 실행된 조치 · `itm_` 인박스 글 · `inc_` 장애 이슈 · `run_` AI 실행 · `mtg_` 회의 · `acc_` 채널 계정 · `doc_` 자료 문서 · `whk_` 웹훅 키 등 · 전체는 원본 1.7절) · 경로 매개변수는 OpenAPI `pattern` 으로 검사 · 틀리면 422 |
| 채널              | SNS 계정 `channel`(`instagram` · `youtube` · `facebook`) · 콘텐츠 규정 `spec_channel`(`naver_smartstore` · `coupang` · `instagram_feed`)                  |
| 낙관적 잠금       | 본문 `version` → 고칠 때 `If-Match` 로 받음(`ETag` 는 선택) · 다르면 409 `version_conflict`                                                                         |
| `version` 값      | 0부터 시작 · 저장한 적 없는 설정은 기본값 + `version: 0` · 판을 쌓는 자원(프롬프트 · 법적 규제 · 채널 규정 · 주 정책 · 지식 문서)은 판 번호를 `If-Match` 로 사용 |
| 선택 · null 표기 | `필드?`: **요청**의 선택 필드에만 · `필드~`: **응답**에 늘 오지만 null 가능(OpenAPI 필수 + nullable)                                                                     |
| 자원 참조         | `ResourceRef { type, id }` · 화면 ID · 화면 경로는 응답에 넣지 않음(갈 화면은 프론트가 `type` 으로 결정) · 예외: 로그인 · 가입 · 동의 뒤 갈 곳(`next.screen`) · 기록된 화면 값 |
| 상태 필드         | 진행 상태는 `status` 하나 · `state` 는 운영 모드 · 구성요소 수준 같은 값에만(원본 7.2)                                                                                   |
| 이름 쓰임         | `source`: 데이터 출처(`real` · `test` · `synthetic`)에만 · `defined_in`: 기준값이 정의된 곳 · `origin`: 초안 · 버전 · 판정의 출처 · `outlet`: 언급이 실린 곳  |
| 문장 칸           | `*_line`: 규칙 · 데이터로 만든 고정 문장 · `narrative`: AI가 쓴 문장                                                                                                     |
| 샘플              | 합성 · 시연 데이터는 `is_sample: true` · 화면에 '샘플' 띠                                                                                                                |
| CSV               | `= + - @` 로 시작하는 칸 앞에 `'` · UTF-8 BOM                                                                                                                             |

## 5. 공통 타입

- **한 번만 정의하는 스키마**: `ActionResult` · `Accepted`(202 본문) · `BatchResult`(대량 조치) · `ResourceRef`(자원 가리키기) · `MetricValue` · `Money` · `EstimatedMoney` · `Provenance` · `Page` · `ProblemDetails` · `Me`
- 엔드포인트마다 같은 모양을 새로 만들지 않음

**`MetricValue` - 시간이 지나면 바뀌는 숫자**

```json
{ "value": 0.962, "unit": "ratio", "source": "real", "as_of": "2026-12-21T09:25:00+09:00", "stale": false, "last_success_at": null }
```

- **`unit`**: `count` · `ratio` · `krw` · `seconds` · `tokens` · `calls`
- **`source`**: `real` · `test` · `synthetic`
- **`as_of` 없는 시변 값은 보내지 않음**
  - 못 구하면 `value: null` · `stale: true` · `last_success_at`
- **추정값**: `estimate: true`
- **상수 기준값**(상한 · 경고선): 상수 이름과 함께 전달
  - 예: `{ "value": 0.8, "constant": "QUOTA_WARN_RATIO", "defined_in": "D-02" }`
  - 배포 설정 값은 `defined_in: "deploy_config"`
  - 값은 `backend/app/common/limits.py` 에서 읽음

**`Provenance` - AI 표시**

```json
{ "kind": "ai_draft", "reference_only": false, "hit_rate": { "rate": 0.86, "samples": 42, "as_of": "…" }, "review_state": "ai_suggested", "run_id": "run_01J…", "timeline_available": true }
```

- **`kind`**: `ai_draft` · `ai_analysis` · `rule` · `human`
- **`reference_only: true`**: 신뢰도 기준 미달(참고용) · 자동 실행 근거에서 제외
- **`review_state`**: `ai_suggested` · `needs_review` · `human_confirmed` · `human_edited`
- **`timeline_available`**: 관리자 · 책임자만 `true`
- **숫자와 문장 분리**: AI 문장은 `narrative` 에만 · 숫자는 `MetricValue` 로 따로 · AI 문장이 숫자를 새로 만들지 않음

## 6. 외부 조치 · 승인

**조치 종류** `action_type`

| 값                                                                                                                                              | 비고                                                                     |
| ----------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------ |
| `publish` · `reply` · `hide` · `pii_hide` · `delete` · `dm_reply` · `budget_realloc` · `ad_resume` · `adopt_strategy` | 외부 조치 · 승인 방식은 고객사 설정(F-093) · `pii_hide` 는 숨김과 같은 설정 |
| `restore_config` · `revert_action`                                                                                                         | 마케터의 관제 복원 · 되돌리기 요청 · 늘 승인 필요                       |
| `outreach_send`                                                                                                                               | 협업 제안 발송(고도화) · 늘 승인 필요(잠금) · 수정 후 승인 없음          |

**`ActionResult`** - 조치를 요청 · 실행하는 모든 API의 응답 모양

```json
{ "mode": "approval_requested", "approval_id": "apr_…", "action_id": null, "run_id": null, "settings_version": 7, "matched_conditions": null, "resource": null, "setup_hint": null }
```

| `mode`                 | 뜻                                                       | 승인 건 상태                |
| ------------------------ | -------------------------------------------------------- | --------------------------- |
| `approval_requested`   | 승인 대기열에 올림                                       | `pending`                 |
| `approved_direct`      | 관리자 · 책임자가 직접 해서 바로 승인                   | `approved` + `direct`   |
| `executed_by_assignee` | 설정이 '담당자 바로 실행'                                | `approved` + `assignee` |
| `auto_approved`        | 조건부 자동 승인 조건(RULE-026)을 모두 맞춤              | `approved` + `auto`     |
| `done`                 | 승인이 필요 없는 내부 처리 끝(`resource` 에 바뀐 자원) | -                           |

- **`setup_hint`**: 처음 쓰는 순간 묻는 신호
  - `approver_missing`: 승인할 다른 멤버 없음
  - `reply_to_missing`: 협업 제안 답장 주소 없음

**승인 건의 상태 필드 셋**

| 필드                 | 값                                                                                                                                                            |
| -------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `decision_status`  | `pending` · `approved` · `rejected` · `withdrawn`                                                                                                  |
| `decision_mode`    | `queue` · `direct` · `auto` · `assignee` · 승인된 적 없으면 `null` · 거둔 뒤에도 승인 때 값 유지                                                |
| `execution_status` | `not_started` · `queued` · `running` · `succeeded` · `failed` · `manual_post_pending`(직접 올리기 대기) · `manual_posted` · `reverted` |

- **`withdrawn_reason`**: `publish_moved` · `meeting_changed` · `new_version` · `account_changed` · `evidence_unlinked` · `proposal_edited` · `opted_out` · `feature_disabled` · `requester`
- **에이전트가 시작한 요청**: `requested_by` 가 `{ kind: agent }`

**`decision_status` 전이**

| 지금         | 다음          | 일으키는 것                                                                                                                                                         |
| ------------ | ------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `pending`  | `approved`  | 승인(대기열 · 직접 · 자동 · 담당자 바로 실행)                                                                                                                    |
| `pending`  | `rejected`  | 반려                                                                                                                                                                |
| `pending`  | `withdrawn` | 요청자가 거둠(`requester`) 또는 위 사유                                                                                                                           |
| `approved` | `withdrawn` | 실행 전(`execution_status` 가 `not_started` · `queued`)에만 · 그 밖은 409 `invalid_step` · `queued` 에서 거두면 실행 기록 `cancelled` + 승인 건 `not_started` 복귀 |

- **끝 상태**: `rejected` · `withdrawn` · 다시 하려면 새 승인 건

**규칙**

- **역할에 따라 결과가 다름**: 관리자 · 책임자는 바로 승인 · 마케터는 승인 요청
- **잠금 조치**(삭제 · 전략 채택안 · 협업 제안 발송)
  - 관리자 · 책임자가 해도 승인 요청
  - **요청자가 아닌 다른 사람이 승인**
  - 승인할 사람이 요청자 한 명뿐이면: 요청에 `self_approval_allowed: true` + 결정에 `confirm_self_approval: true` 가 있어야 본인 승인
- **잠금 ≠ 사람 전용**
  - 잠금: 승인 뒤 시스템이 실행
  - 사람 전용(`human_only`): 시스템이 실행하지 않고 사람이 채널에서 직접 · AI · 자동 승인 경로로 오면 422 `human_only`
- **조치 등급 값**: `needs_approval` · `assignee_direct` · `conditional_auto` · `human_only` 한 열거 · 관제 · 승인 설정 공용
- **내용 지문**: 승인은 요청 버전의 `fingerprint` 에 묶음 · 다르면 409 `fingerprint_mismatch`
- **승인 순간 재확인**: 최신 정책 · 예산 상한 · 실광고 한도
- **되돌릴 수 없는 조치**(삭제 · 유튜브 숨김 · DM 답장 · 협업 제안 발송): 서버가 `irreversible: true` 표시 · `confirm_irreversible: true` 없으면 422
- **되돌릴 수 있는 조치**(예산 재배분 · 광고 재개 · 다른 채널 숨김): 5초 승인 유예
  - 잠시 뒤 확정하는 결정은 202가 아니라 200 + `pending_commit` · `commit_at`
- **승인 대기열은 처리만**: 요청은 각 업무 화면 API(인박스 · 콘텐츠 · 관제 · 회의)가 만듦
- **관제 조치**: 화면이 금액을 보내지 않고 서버 조치안(`plan_ref`)을 가리킴
- **승인 목록**: `fingerprint` · `version` 포함
- **승인 거둠**: 요청자에게 `approval_decided`(`decision=withdrawn` · 사유) 알림
- **고도화 플래그 끔**: 대기 중인 고도화 승인은 `feature_disabled` 로 거둠
- **이벤트**: EV-010 `approval_requested` · EV-011 `approval_decided` · EV-012 `action_executed`

## 7. 긴 작업 · 실시간 · AI 호출 · 파일 · 멱등 · 대량 조치

**긴 작업**

- **202는 긴 작업에만**: 엔드포인트마다 동기(200 · 201)와 202 중 하나로 고정 · 상황에 따라 오가지 않음
- **202 본문**: `Accepted { run_id~, status, resource~: { type, id } }` 하나 → 상태는 `GET /runs/{run_id}`(API-066)
- **AI 실행 하나로 대응되지 않는 작업**(ops 정확도 확인 · 법적 규제 재검수 · 시나리오 재생 · 쇼퍼 묶음 실행 · 견적 요청서): `run_id: null` + `resource` → 그 자원의 `status` 로 진행 확인
- **실행 상태**: `queued` · `running` · `waiting_human` · `waiting_external` · `succeeded` · `failed` · `needs_human` · `cancelled`
  - 끝 상태: `succeeded` · `failed` · `needs_human` · `cancelled`

| 지금                                       | 다음                                      | 일으키는 것                                                                                                                |
| ------------------------------------------ | ----------------------------------------- | -------------------------------------------------------------------------------------------------------------------------- |
| `queued`                                 | `running`                               | worker가 꺼냄(동시 실행 상한이면 자리가 날 때까지 `queued`)                                                              |
| `running`                                | `waiting_human` · `waiting_external` | 사람 확인 · 외부 응답 대기                                                                                                |
| `waiting_*`                              | `running`                               | 결과 · 응답 도착                                                                                                          |
| `running`                                | `succeeded`                             | 출력 검사 통과                                                                                                             |
| `running` · `waiting_external`        | `failed`                                | 형식 오류 · 재시도 실패 · 가림 실패 · 내부 오류 · 다음 호출 쿼터 거부 · 외부 응답 기한 넘김(`error_reason` 에 이유) |
| `running`                                | `needs_human`                           | 그래프 순회 · 되묻기 상한 도달 · 추측하지 않고 사람에게 넘김                                                              |
| `queued` · `running` · `waiting_*` | `cancelled`                             | 사람이 취소(되돌릴 수 없는 단계를 지났으면 불가)                                                                           |

- **짧은 AI 호출**(답글 후보 등): 동기로만 응답
  - 제한 시간 `SYNC_AI_TIMEOUT_SEC`(20초) 초과 → 504 `upstream_failed`(`reason=timeout`)
  - 202로 바꾸지 않음
- **같은 입력 해시의 결과가 있는 AI 생성**(유튜브 요약 · 같은 입력의 동선 시뮬레이션): 200으로 바로 응답

**실시간**

- **SSE**: 고객사 단위 하나(`GET /stream` · API-063) · 서버 여러 대는 Redis pub/sub
- **업무 이벤트 둘**
  - `resource.changed { type, id, version, parent~ }`
  - `run.updated { run_id, status, kind, target }`
  - 알림 · 배지 · 요약처럼 성격이 다른 이벤트만 따로
- **화면 처리**: 원본 3.1 '이벤트 → 무효화할 쿼리 키' 표대로 TanStack Query 캐시 다시 읽기
- **묶어 보내기**: 집계 이벤트는 `SSE_COALESCE_MS`(1.5초) 동안 모아 한 번
- **살아 있음 신호**: 20초마다
- **ops 화면**: SSE 대신 폴링

**AI 호출**

- **모든 LLM 호출 API가 거치는 상한**: 토큰 쿼터 · 동시 실행 · 그래프 순회 · 되묻기
  - 쿼터 초과: 429 `quota_exceeded`
  - 순회 · 되묻기 초과: 429 `runaway_limit`
  - 둘 다 EV-026 · 3절 상세에 없어도 적용
- **동시 실행 상한**: 긴 작업만 셈 · 넘으면 거부하지 않고 `queued` 대기
- **쿼터 예약 → 정산**: 호출 전 예약 · 호출 뒤 실제 값으로 정산 · 시간 초과한 호출도 실제 쓴 만큼 정산
- **쿼터 초기화**: 하루는 KST 0시 · 한 달은 매월 1일 KST 0시
- **조회에 붙는 AI 문장**(추천 근거 · 해설): 입력 해시로 캐시
- **사람이 쓴 글이 프롬프트에 들어갈 때**(안건 · 역할 프롬프트 · 개인 지시 등): 저장 때 규칙 검사 → 실행 때 '사용자 입력' 꼬리표를 달아 데이터로 전달
- **댓글 · DM 원문**: 기본은 가린 값 · **LLM에는 가린 값만** · 가림 실패 시 422 `pii_mask_failed`
- **BYO 자격증명 · 채널 토큰**
  - 응답 · 로그 · 이벤트 · LLM 입력 어디에도 넣지 않음
  - 저장은 고객사 표 암호화 열 + KMS 봉투 암호화 한 곳

**파일 올리기**

- **요청 단위**: 한 요청에 한 파일
- **형식 검사**: 확장자가 아닌 내용(매직 바이트)
- **저장**: S3 고객사 접두어 아래 · 내려받기는 5분 서명 URL
- **크기 초과**: 413 `payload_too_large`
- **검사 상태**: `scanning` 으로 시작 → 깨끗할 때만 다음 단계
  - 악성: `rejected`
  - 검사 불가: `failed`
- **로고**: `public/logos/` 저장 · `/media/logos/*` 로 읽기(API-222 · 서명 URL 예외)
- **글을 뽑는 파일**: 가림 먼저 · 문서 속 지시문 조각은 `excluded_instruction` 으로 제외

**멱등 키 `Idempotency-Key`**

| 항목                 | 약속                                                                                                                           |
| -------------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| 결과를 저장하는 곳   | 외부 조치 요청과 결정 · 긴 작업 시작(202) · 대량 조치 · 파일 올리기 넷만                                                      |
| 저장하지 않는 곳     | 새 자원 만들기(201) · 설정 `PUT` · `PATCH`(겹친 저장은 `If-Match` 가 막음 · 화면은 보내는 동안 버튼 잠금)                    |
| 범위                 | 고객사 + 사용자 + 작업 + 경로의 대상 ID + 키                                                                                   |
| 저장                 | 본문 해시 · 처리 상태 · 결과 · 24시간 · 끝난 결과(2xx · 4xx)만 · 5xx · 429 · 503은 저장 안 함                          |
| 같은 키 · 같은 본문 | 첫 결과 그대로                                                                                                                 |
| 같은 키 · 다른 본문 | 422 `idempotency_key_reused`                                                                                                 |
| 같은 키 · 처리 중   | 409 `request_in_progress` + `Retry-After`                                                                                  |
| 확인 순서            | 인증 · 권한 → **멱등 확인** → `If-Match` 비교 → 처리                                                                   |
| 예외                 | `/chat` 은 `client_message_id` · 받는 웹훅은 이벤트 ID로 중복 방지                                                         |

**대량 조치**

- **경로 · 본문**: `POST /{자원}/batch` · `{ ids: [...], op, params? }`
- **`op`**: 그 자원의 업무 값(`approve` · `reject` · `tag` · `done` 등)
- **응답**: 부분 성공이어도 200 `BatchResult { results: [ { id, ok, error~: { code, reason~, detail } } ] }`
- **상한**: 한 번에 최대 100건
- **멱등**: `Idempotency-Key` 필수
- **검사**: 건마다 단건 API와 같은 권한 · 규칙 · 지문 검사

## 8. 어시스턴트 /chat 스트리밍 (원본 4절)

- **호출**: `POST /chat`(API-186) · `fetch` 스트림으로 받음(본문을 보내야 해서 `EventSource` 안 씀)
- **스트림 열기 전 HTTP 오류**: 동의 · 권한 · 쿼터 · 형식 오류

| event                 | 내용                                                                                                                 |
| --------------------- | -------------------------------------------------------------------------------------------------------------------- |
| `meta`              | 맨 처음 한 번 · `route`(`rag` · `db` · `compound` · `action` · `handoff` · `reject`) · `intent` |
| `token`             | 출구 검사를 통과한 문장 조각                                                                                         |
| `source`            | 근거(문서 · 숫자 `MetricValue` · 규칙 판정)                                                                      |
| `tool_call`         | 조회 도구 호출(인자 · 결과 원문은 싣지 않음)                                                                        |
| `clarify`           | 되묻기(한 질문 사슬에 2회까지)                                                                                       |
| `approval_required` | 승인 대기열에 올림                                                                                                   |
| `proposal`          | 대화로 설정 바꾸기 변경안(적용은 사람이 API-189)                                                                     |
| `handoff`           | 사람에게 넘김                                                                                                        |
| `retract`           | 보낸 문장 거두기(드묾)                                                                                               |
| `done` · `error` | 끝 · 이후 서버가 연결 종료                                                                                          |
| `ping`              | 20초마다                                                                                                             |

- **모든 `data`**: `message_id` · `seq` 포함
- **끊김**: 이어 받지 않음 → API-187로 처리 여부 확인
- **숫자 문장**: 도구가 돌려준 값 + 기준 시각이 있어야 전송
- **근거 미달**: 지어내지 않고 `done(status=ungrounded)`

## 9. 규칙 평가 (원본 5절)

- **판정 전용 HTTP API 없음**: 업무 API · worker · 에이전트 모두 서비스 함수 하나를 호출

```python
def evaluate_rule(rule_id: str, input: Mapping[str, Any], *, ctx: RuleContext) -> RuleDecision: ...
```

- **`ctx`**(고객사 · 사용자 · 역할 · `context: live|test|recheck`): 서버가 채움
- **에이전트 툴 `evaluate_rule`**: `{ rule_id, input }` 만 받음
- **`RuleDecision.result`**: `pass` · `block` · `advise` · `warn`
  - 입력 누락 · 표 깨짐: `error` 를 싣고 **닫힌 쪽(`block`)** 으로 판정 · 화면은 '확인 불가'
- **결정표**: 위에서부터 처음 맞는 행 하나 · 맨 끝에 기본 행 필수
- **판**: 배포로만 바뀜 · 같은 내용이면 같은 판 번호
- **고객사가 바꾸는 값**: 예산 재배분 한도(RULE-031) 하나
- **툴 결과는 AI 설명 근거일 뿐**: 실행 · 승인 · 차단은 업무 함수가 같은 규칙을 다시 불러 결정
- **EV-009 `rule_evaluated`**: 엔진 한 곳에서만 남김
- **결정표 목록 · 행 · 시험 케이스**: D-06 규칙카탈로그

## 10. 받는 웹훅 (원본 6절)

| 출처                                       | API                                                                                 |
| ------------------------------------------ | ----------------------------------------------------------------------------------- |
| Meta 댓글 · DM · 멘션                    | API-650 · API-651                                                                  |
| Meta 앱 권한 해제                          | API-652                                                                             |
| 데모 사이트 상담 접수 결과                 | API-653                                                                             |
| Cognito 가입 전 확인(Lambda)               | API-654                                                                             |
| Cognito 확인 뒤 · 비밀번호 재설정(Lambda) | API-655 `POST /hooks/cognito/post-confirmation`(재설정이면 그 사람의 세션 끊음) |

- **서명 먼저**: 원본 바이트로 상수 시간 비교 · 틀리면 401 · `detail` 비움
- **고객사 결정**: 경로의 `hook_key` · 배포 설정으로만(본문 값 사용 안 함)
- **응답**: 2초 안에 2xx · 수집 · 가림 · 분류는 worker
- **중복**: 같은 이벤트 키는 7일 동안 다시 처리하지 않음
- **원문**: **본문 원문 저장 · 로그 금지** · 웹훅 경로는 LLM 호출 없음
- **mock 채널 어댑터**: 웹훅 대신 합성 이벤트
- **SES 반송 · 수신 거부**: 공개 HTTP 없이 SNS → SQS → worker
- **없는 것**: MOA가 밖으로 보내는 웹훅 · 결제 웹훅

## 11. API 클라이언트 생성 · CI (원본 7절)

```mermaid
flowchart LR
    R[FastAPI 라우트 · Pydantic] --> E[openapi.json 내보내기]
    E --> G[openapi-typescript + openapi-fetch]
    G --> P[api-client/src/generated<br/>고치지 않음]
    RT[api-client/src/runtime<br/>사람이 씀 · 앱별 래퍼] --> A[service · admin · operator 앱]
    P --> A
    E --> C[CI 대조]
```

- **`openapi.json`**: FastAPI 라우트 · Pydantic 모델에서 스크립트로 내보냄 → `api-client/openapi.json` 에 커밋
- **`src/generated/`**: 손으로 고치지 않음 · CI가 다시 만들어 차이가 있으면 실패
- **`src/runtime/`**(사람이 씀): 토큰 보관 · 401 때 갱신 한 번 · `Idempotency-Key` 자동 · `If-Match` · `X-Request-Id` · problem+json → `ApiError` · 503 점검 화면 이동 · SSE 읽기와 재연결
- **operationId**: 동작 + 자원 이름(`list_inbox_items` · `decide_approval`)
  - API 번호는 확장 필드 `x-moa-api-id: "API-580"` 에만
  - 라우트 하나에 API 번호 하나
- **생성물은 하나**: 앱별로 부를 수 있는 경로를 고르는 얇은 타입 래퍼를 `src/runtime/` 에 둠
  - web: 접두어 없음 · `/public` · `/auth` · `/me` · `/events` · `/stream` · 예외로 `GET /admin/products` 하나
  - admin: `/admin` + 공통
  - ops: `/ops` + `/auth` · `/me` · `/events` · `/public`
  - 서버 권한 검사를 대신하지 않음
- **생성에서 빼는 것**: 브라우저 이동 주소(API-581 · API-233) · 데모 사이트 API-620 · API-621 · 추후 API-600 · API-601 · 착수 전 고도화 API
  - 웹훅 · 상태 점검: 스키마에 남기고 `x-moa-client: none` 표시
  - 개발 로그인 API-584: 늘 포함
- **고도화 API**: `x-moa-stage: advanced` · **메뉴 착수 전에는 생성과 ③ 대조에서 제외**
  - 착수 뒤: 생성에 포함 · 플래그가 꺼지면 서버 404 · 화면은 API-590 `features` 로 메뉴 숨김
- **스키마 이름**: PascalCase(`Campaign` · 요청 `…Request` · 목록 한 줄 `…Row`)

| CI 대조                                                                                                                  | 실패하면                          |
| ------------------------------------------------------------------------------------------------------------------------ | --------------------------------- |
| ① 문서 검사(`tools/check_api.py`)                                                                                     | 문서 수정                         |
| ② openapi.json 다시 내보내기 → 생성 → 차이 0                                                                          | 생성을 다시 돌려 커밋             |
| ③ 문서 2절 ↔ 스키마: 메서드 · 경로 · API 번호 · 오류 코드 · 단계 1:1(필드 모양은 대조 안 함)                        | 라우트나 문서 수정                |
| ④ main 대비 깨지는 변경(필드 · 경로 · 열거 값 삭제 · 필수 필드 추가) · **구현 마감 점검(GATE-D) 전까지 경고만**  | `/api/v2` 로 내거나 바꾸지 않음 |
| ⑤ 오류 표 ↔ `ErrorCode` 열거형                                                                                       | 둘 중 하나 수정                   |

## 12. 엔드포인트 목록 - 메뉴별 번호대 (원본 2절)

- **번호**: 메뉴마다 띄워 매김 · 빈 번호는 그 메뉴에 더할 때만
- **새 API**: 번호를 먼저 원본 2절에 올리기

**구현 단계** - 설계는 그대로 두고 구현 순서만 정함

| 단계       | 뜻                                                                                                                                                                   | 개수 |
| ---------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---- |
| `P0`     | 시연 필수 · 인증 → 공통 → admin 최소 설정 → 인박스 → 승인 → 콘텐츠 → 캠페인 · 회의 → 관제 · 시연 → ops 최소 운영 → 홈 · 어시스턴트 흐름을 닫는 API | 137  |
| `P1`     | 1단계 안에 만듦 · P0 다음                                                                                                                                            | 140  |
| `P2`     | 1단계 안에서 뒤로 미룸(편의 · 관리 기능)                                                                                                                            | 34   |
| `고도화` | 플래그로 켜는 메뉴 · 그 메뉴 착수 때 만듦                                                                                                                            | 69   |
| `추후`   | 계약만 둠(고객사 전환)                                                                                                                                               | 2    |
| `삭제`   | 합쳐 없앤 번호 · 다시 쓰지 않음                                                                                                                                      | 7    |

- **전체**: 389줄 · 살아 있는 API 382개
- **삭제한 번호**: API-034 · 062 · 091 · 093 · 094 · 343 · 352

**web - 1단계**

| 메뉴                                                                       | 번호          | 개수 |
| -------------------------------------------------------------------------- | ------------- | ---- |
| 홈                                                                         | API-001 ~ 007 | 7    |
| 승인 대기열                                                                | API-010 ~ 015 | 6    |
| 통합 인박스(고객 대화 · 콘텐츠 탭)                                        | API-020 ~ 034 | 14   |
| 외부 언급 · 키워드 그룹                                                   | API-035 ~ 054 | 20   |
| 관제센터                                                                   | API-055 ~ 059 | 5    |
| 공통(적용 정책 · 실시간 · 보고 있음 · AI 실행 상태 · 되돌리기 · 배지) | API-061 ~ 069 | 8    |
| 캠페인(상품 연결 API-086 포함)                                             | API-070 ~ 086 | 16   |
| 전략 회의                                                                  | API-090 ~ 117 | 25   |
| 인플루언서                                                                 | API-120 ~ 126 | 7    |
| 콘텐츠                                                                     | API-130 ~ 163 | 34   |
| 알림                                                                       | API-170 ~ 175 | 6    |
| 약관 · 동의                                                               | API-180 ~ 182 | 3    |
| 어시스턴트                                                                 | API-185 ~ 189 | 5    |
| AI 실행 타임라인                                                           | API-195 ~ 197 | 3    |
| 내 AI 설정 · 화면 이벤트                                                  | API-200 ~ 205 | 3    |

**admin**

| 메뉴                                                      | 번호          | 개수 |
| --------------------------------------------------------- | ------------- | ---- |
| 설정 홈 · MOA 시작하기                                   | API-210 ~ 215 | 6    |
| 회사 · 멤버                                              | API-220 ~ 229 | 10   |
| 연결 · 채널                                              | API-230 ~ 238 | 9    |
| 브랜드 기준(정책 · 충돌 · 예외 · 시험 · 이력 · 후보) | API-250 ~ 274 | 25   |
| 페르소나                                                  | API-290 ~ 294 | 5    |
| 상품 정보                                                 | API-295 ~ 298 | 4    |
| 승인 · 자동화                                            | API-300 ~ 308 | 9    |
| 자료(AI가 참고하는 문서)                                  | API-310 ~ 316 | 7    |
| 예산                                                      | API-320 ~ 323 | 4    |
| 사용량 · 기록                                            | API-330 ~ 333 | 4    |

**ops**

| 메뉴                                     | 번호          | 개수 |
| ---------------------------------------- | ------------- | ---- |
| 고객사 · 사용량 · 원가                 | API-340 ~ 348 | 8    |
| 서비스 상태 · 폭주 방지 경보            | API-350 ~ 352 | 2    |
| AI 모델 설정                             | API-360 ~ 366 | 5    |
| AI 평가                                  | API-370 ~ 372 | 3    |
| AI 실행 타임라인                         | API-380 ~ 381 | 2    |
| 프롬프트 버전                            | API-390 ~ 394 | 5    |
| 법적 규제 정책 · 기준일                 | API-400 ~ 403 | 4    |
| 공통 규칙 · 공통 운영 정책 · 규칙 적중 | API-410 ~ 413 | 4    |
| 공지                                     | API-420 ~ 422 | 3    |
| 데모 사이트 오류 스위치                  | API-430 ~ 433 | 4    |
| 운영 지표                                | API-440       | 1    |
| 채널 콘텐츠 규정표                       | API-450 ~ 452 | 3    |
| 시나리오 재생                            | API-460 ~ 462 | 3    |

**계정 · 기반**

| 메뉴                                   | 번호          | 개수                |
| -------------------------------------- | ------------- | ------------------- |
| 로그인 · 세션 · 운영자 진입          | API-580 ~ 584 | 5                   |
| 내 계정(`/me`)                       | API-590 ~ 591 | 2                   |
| 고객사 전환(추후) · 초대 수락 · 가입 | API-600 ~ 603 | 4                   |
| 상태 점검 · 점검 중                   | API-610 ~ 612 | 3                   |
| 공개 데모 사이트(MOA OpenAPI 밖)       | API-620 ~ 621 | 2                   |
| 받는 웹훅                              | API-650 ~ 655 | 6                   |
| 규칙 평가                              | API-630 ~ 649 | 비움(HTTP API 없음) |

**고도화 - 1단계에 만들지 않음 · 플래그가 꺼지면 404**

| 메뉴                  | 번호                           | 개수 | 플래그                          |
| --------------------- | ------------------------------ | ---- | ------------------------------- |
| 점검 사이트(admin)    | API-240 ~ 245                  | 6    | 쇼퍼와 함께 씀                  |
| 유튜브 영상 분석      | API-470 ~ 473                  | 4    | `feature.youtube_analysis`    |
| 미스터리 쇼퍼         | API-500 ~ 512                  | 13   | `feature.mystery_shopper`     |
| 가상 전시장 ① ②     | API-520 ~ 539 · API-560 ~ 573 | 32   | `feature.virtual_expo`        |
| 협업 제안 발송        | API-540 ~ 549                  | 10   | `feature.influencer_outreach` |
| 가상 소비자 교차 실행 | API-550 ~ 552 · API-366(ops)  | 4    | `feature.ab_cross_run`        |

- **개수**: `삭제` 를 뺀 수
- **480번대**: 세일즈룸 제외로 비움
- **담당**: 팀 저장소 폴더 담당을 따름
- **공통 부분**(API-061 ~ 069 · 공통 타입 · 오류): 먼저 만든 사람이 원본 1절과 맞춤

## 13. 지금 만들지 않는 것

| 대상                                    | 처리                                                                                                                     |
| --------------------------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| 브랜드 거울 리포트 · 성과 메뉴         | **보류** · 다른 화면의 두 메뉴 링크 · 데이터 칸은 응답에서 빼거나 `null` · `on_hold: true`(원본 0.2절 표)         |
| 맞춤형 세일즈룸                         | **제외** · API 없음 · 캠페인 수단 · 채널 능력표 · 발행 대상에도 세일즈룸 값 없음                                     |
| 고객사 사용자 2단계 인증 · 고객사 전환 | 추후 · 운영자 계정만 Cognito MFA                                                                                         |
| 결제 · 결제 웹훅 · 보내는 웹훅        | 범위 밖                                                                                                                  |
| 운영자 감사 로그 조회 화면              | 1단계는 `ops_audit_logs` 에 남기기만                                                                                   |
| 운영자 프롬프트 편집                    | 1단계 프롬프트 화면은 읽기 전용                                                                                          |
| 탈퇴 화면                               | 1단계 탈퇴는 운영 절차                                                                                                   |

## 14. 그 밖에 알아 둘 결정

**권한 · 역할**

- **키워드 그룹 · 부정어 사전**: 책임자 · 마케터도 만들기 · 고치기 · 지우기
- **마케터의 관제 복원 · 되돌리기**: 모두 승인 요청
- **캠페인에서 새 페르소나 확정**: 책임자 · 마케터도 바로 · 고치기 · 지우기는 관리자가 페르소나 화면에서
- **상품 정보**(`/admin/products` · API-295 ~ 298): 읽기는 전원 · 쓰기는 관리자

**캠페인 · 회의 · 콘텐츠**

- **전략 회의 역할 수**: 3 ~ 8명
- **전략 회의 목록**: 20개씩 커서 무한 스크롤 · 회의 줄에 결론 링크(`approval_id~` · `applied_campaign_id~`)
- **회의 초안**: 첨부 올리기 · 구성 저장 · 시작 가운데 먼저 한 동작 때 생성 · 시작하지 않은 초안은 정해진 기간 뒤 서버가 삭제
- **예산**: 회사 총예산 항목 없음 · 마케팅 예산 → 채널 · 수단별 배분 두 단계
- **콘텐츠 상태**
  - 저장 `status`: 제작 · 검수까지(`requesting` · `generating` · `generated` · `review_pending` · `reviewing` · `review_done`)
  - 승인 · 게시: 서버가 계산한 `lifecycle`
- **발행 일시**
  - 요청 전: 콘텐츠 `planned_publish_at`(날짜 + 시각 · 기본 10:00 KST · 비면 미정)
  - 승인 요청 때: `publish_at` 으로 넘김 · 이후 승인 건의 `publish_at` 이 정본
  - 고치는 곳: 캠페인 상세 '기간 · 발행 일정' 팝업(API-076)
- **캠페인 상품 연결**(API-086): 연결 전용 `products_version` 사용 · 캠페인 `version` 은 올리지 않음
- **상품 연결 잠금**
  - 시점: 첫 발행 승인 또는 시작일 0시(KST) 중 먼저
  - 한 방향: 승인을 거둬도 풀리지 않음
  - 잠긴 뒤 변경: 422 `rule_blocked`(RULE-046)

**인박스 · 알림 · 초대**

- **인박스 추천 조치** `recommended_action.code`: `reply_answer` · `reply_thanks` · `reply_care` · `pii_hide` · `hide` · `hide_review` · `no_action`
- **초대**: 초대 상태 `status` · 메일 발송 상태 `delivery` 두 필드
- **쿼터 경고 알림**: 새 종류 없이 `quota_exceeded` + `level: warning|exceeded` · 알림은 9종 그대로

**운영 · 기반**

- **감사 기록 표 이름**: `audit_logs` · `ops_audit_logs`
- **관측 도구(Langfuse)**: 메타 정보만 · 입력 · 출력 글은 보내지 않음
- **요금제**: 1단계 시드 기본 요금제 하나 · 한도는 D-02 공통 상수 · 시연 고객사 쿼터는 배포 설정으로 덮어씀
- **시연용 고객사**: 배포 설정으로 하나만 지정 · 데모 스위치 · 시나리오 재생은 그 고객사만(아니면 422 `validation_failed` · `reason=demo_tenant_only`)
- **고객사 관리자 복구 초대**(API-345): 관리자가 없는 고객사 복구
- **ops 비활성화 영향 건수**: 요약 표 없이 COUNT만 돌려주는 DB 함수(API-342 `?include=impact`)
