# 브랜드 거울 리포트 API 설계서

담당 임익현 · SCR-015, SCR-016 · F-056~F-059 · 기준 dev 866d26b

[공통 API 설계서](API설계서.md) 0.3의 보류 항목에 대한 독립 설계안이다. [거울 리포트 DB 설계서](거울리포트_DB설계서.md)와 함께 검토한다. 예약 번호 10개를 사용한다. 공통 집계 357개 및 다른 메뉴의 계약은 팀 병합 시 갱신한다.

## 1. 사용자가 보는 순서

1. 첫 화면에서 브랜드 전체 또는 상품 하나를 선택한다. 생성 이력 없이도 고객 반응을 주제 → 세부 주제 → 가려진 의견 순으로 탐색한다. 매번 AI를 호출하지 않는다.
2. 지난 리포트가 있으면 바로 세 탭을 연다. 새 기간 또는 자료를 선택하면 현재 분석 가능 범위와 부족한 자료를 먼저 안내한다.
3. 수동 생성은 고객사 전원에게 열고, 브랜드 정기 생성은 월요일 오전 9시 한국 시간으로 고정한다. 같은 입력이면 이미 만든 리포트를 연다.
4. 브랜드 거울, 소비자 인사이트, 관계 지도에서 근거를 확인한다. 화면 아래에서 제안 문구를 수정한 뒤 채택하거나 제외한다. 채택과 전달은 별개다.
5. 채택한 항목만 전략 회의 안건 또는 Admin 정책 변경 제안으로 전달한다. 수신 연동 전에는 대기까지 표시한다. 승인이나 실제 적용은 수신 메뉴가 담당한다.

### 자료 범위

|입력|읽는 값과 조건|
|---|---|
|인스타그램·페이스북 댓글 및 DM, 유튜브 댓글|연결 권한이 있는 자사 인박스의 고객 발화만 읽는다. 대화의 브랜드 답변은 뺀다. 유튜브 DM은 지원하지 않는다.|
|상품 리뷰|출처와 이용 권한을 확인한 CSV를 우선 지원한다. 쇼핑몰 API 직접 수집은 후속 작업이다.|
|외부 언급|이미 확보한 자료 중 분석 허용이 확인된 가림 처리 본문만 선택한다. 연결되지 않은 출처는 미연결로 표시한다.|
|자사 게시물·포지셔닝|고객 반응과 비교할 기준이다. 게시물을 고객 의견 수에 더하지 않는다.|
|성과 숫자|후속 선택 기능이다. 현재 생성 조건, 자동 호출, 캐시 키에 포함하지 않는다. 향후 사용자가 비교를 요청한 경우에만 성과 담당 API에서 같은 기간의 집계값을 읽는다. 수집되지 않은 값은 null로 둔다. H01~H11을 다시 계산하지 않는다.|

브랜드는 현재 세션의 고객사 브랜드를 기준으로 한다. 상품은 같은 고객사의 명시적 상품 연결이 있는 의견만 포함한다. 연결되지 않은 글은 브랜드 전체에서만 센다. 캠페인과 채널은 참고 정보이며 독립 리포트 단위로 만들지 않는다.

## 2. 공통 계약

- 기본 경로 /api/v1. 공통 인증, 오류 봉투, Page, ID 표기, 파일 제한, 실행 조회 및 SSE 규약을 따른다. 아래 예시는 공통 응답 봉투 안의 값이다. tenant_id는 세션에서만 가져온다. DB 참조 키는 INT다. 외부 API의 ID 표기와 변환은 팀 공통 규약을 따른다. 모든 조회는 세션의 tenant_id와 대상 ID를 함께 사용한다.
- 아래 API는 모두 활성 고객사 멤버(admin, manager, marketer)용이다. 원천별 읽기·업로드 권한을 확인한다. 고객사 경계를 벗어난 ID는 404, 기능 권한 부족은 403이다. OPS 계정은 고객 의견을 직접 열 수 없다.
- 범위 Scope = {product_id?, from, to, sources[], compare_from?, compare_to?, source}. product_id 생략은 브랜드 전체. 날짜는 한국 시간 YYYY-MM-DD 양끝 포함, DB에서는 다음 날 0시 미만. 기본은 어제까지 완료된 28일, 정기 생성은 직전 일요일까지 28일이다. 미래 날짜와 역순은 거부한다.
- sources는 instagram_comment, instagram_dm, facebook_comment, facebook_dm, youtube_comment, product_review, external_mention 중 중복 없는 선택이다. source는 real 기본, test, synthetic 중 하나다. 시연용 자료를 실데이터에 합산하지 않는다.
- 비교는 기본 꺼짐. 사용자가 고른 과거의 두 날짜를 함께 받고 동일 길이, 비중첩, 동일 범위·출처·집계 기준일 때만 증감을 낸다. 비교 자료가 부족하면 현재 결과와 comparison=null, comparison_reason을 준다. 정책 변경 효과는 실제 적용일을 기준으로 나누고 적용일은 제외한다.
- 조회 필터는 URL 쿼리로, 생성 범위는 JSON으로 보낸다. 배열은 쿼리 키 반복. 목록은 공통 커서 방식으로 조회한다. cursor는 첫 요청에서 생략하고 이후 응답의 커서를 사용한다. limit은 기본 20, 최대 100이다. 정렬값이 같으면 ID로 순서를 고정한다.

## 3. 예약 API 목록

|번호|백엔드 함수명|메서드와 경로|요청|성공 응답|
|---|---|---|---|---|
|API-660|get_mirror_inputs()|GET /mirror/inputs|Scope, topic?, subtopic?, sort=volume 또는 negative_share|200 Preview. 자료별 상태, 주제별 집계, 근거 수, 생성 가능 여부와 부족 사유|
|API-661|create_review_import()|POST /mirror/inputs/reviews|multipart file, product_id, source_system, source, rights_confirmed=true, Idempotency-Key|200 {batch_id, inserted, duplicates, rejected, errors:[{row,field,reason}]}|
|API-662|list_mirror_reports()|GET /mirror/reports|scope=brand 또는 product, product_id?, status?, cursor?, limit?|200 Page&lt;ReportSummary&gt; 최신 생성순. 이력이 없으면 빈 목록|
|API-663|create_mirror_report()|POST /mirror/reports|{scope:Scope, input_revision}, Idempotency-Key|신규·실행 중 202 {report_id,run_id,revision,status,reused}, 완료본 재사용 200 {report_id,revision,reused:true}|
|API-664|get_mirror_report()|GET /mirror/reports/{report_id}|경로 ID|200 ReportDetail. 동일한 버전의 세 탭, 검토 상태, 근거 요약과 전달 내역|
|API-665|list_customer_opinions()|GET /mirror/inputs/opinions|현재 Scope와 input_revision 또는 report_id 중 한 방식. item_id?, topic?, subtopic?, sentiment?, intent?, cursor?, limit?|200 Page&lt;Opinion&gt;. item_id는 해당 보고서에 속할 때만 허용|
|API-666|update_insight_review()|PATCH /mirror/items/{item_id}/review|If-Match, {decision:adopted 또는 excluded, edited_text?, reason?}|200 {item_id,decision,effective_text,version,reviewed_at}|
|API-667|send_mirror_insight()|POST /mirror/items/{item_id}/forward|If-Match, Idempotency-Key, Forward|201 신규 또는 200 기존 Delivery. status로 수신 여부 확인|
|API-668|list_mirror_histories()|GET /mirror/reports/{report_id}/history|cursor?, limit?|200 Page&lt;History&gt;. 같은 범위의 생성 버전과 검토·전달·적용 이력|
|API-669|export_mirror_report()|GET /mirror/reports/{report_id}/export|format=pdf 또는 csv|200 파일 다운로드. 완료·부분 완료만 허용. PDF는 종합 분석, CSV는 항목별 집계와 검토 결과|

### 첫 화면과 근거 조회 · 660, 661, 665

Preview에는 input_revision, as_of, counts, source_status[], themes[], modules[], comparison, comparison_reason, can_generate를 포함한다. source_status는 ready, empty, disconnected, forbidden, processing 중 하나다. 연결 상태와 수집 0건을 구별한다. 미분류 의견도 모수에 포함하고 분류 결과가 없으면 unclassified로 표시한다.

- themes[] = {topic, count, share, subtopics[], sentiments, intents}. 비율은 범위 내 고유 의견 수 기준, 세부 주제는 상위 주제 기준이다. 같은 의견의 동일 주제는 한 번 센다. 여러 주제에 속할 수 있어 주제별 비율 합계는 100%를 넘을 수 있다.
- 감성 positive, neutral, negative, mixed, unknown과 의도 inquiry, complaint, praise, request, other, unknown은 별도 축이다. 예를 들어 “순해서 좋은데 큰 용량도 있나요?”는 긍정·문의다. 부정 비중은 부정 건수/해당 주제 전체 건수다. 분모 0이면 null이다.
- 상품별 성별은 제공 동의와 확인 가능한 출처가 있을 때만 의견 기준 male, female, unknown 집계로 표시한다. DM 프로필이나 이름으로 추정하지 않는다. 구매자 성비나 인기도로 환산하지 않는다.
- Opinion = {evidence_id, source_type, product_id?, occurred_at, masked_excerpt?, availability, sentiment, intent, topics[]}. 원문 만료 시 masked_excerpt는 null이고 availability=expired이다. 권한 철회 시 원문과 링크를 제공하지 않는다.
- CSV는 UTF-8, 필수 열 review_id, occurred_at(시간대 포함), text. 상품 한 개씩 업로드한다. 선택 열 gender, gender_consent는 근거가 없으면 unknown으로 정규화한다. 업로드 권한·상품·헤더 오류는 전체 거부한다. 빈 본문, 미래 날짜는 행별 거부하고 정상 행만 저장한다. 중복 ID의 내용이 다르면 conflict 행으로 돌려준다. 원본 파일은 처리 후 폐기하고 오류에 본문을 넣지 않는다.
- 660과 665는 기존 분류·가림 처리 자료만 조회한다. PDF·CSV는 성별 개별값, 원문, 작성자 식별자 없이 생성한다. CSV 수식 시작 문자는 이스케이프한다.

### 분석 기준과 버전 · 662~664, 668

|분석|시연 기준|결과|
|---|---|---|
|브랜드 주치의|포지셔닝 있음, 자사 게시물 5개 이상, 고객 의견 20건 이상|전달 의도와 고객 표현의 차이, 인용 근거|
|민심 체크기|고객 의견 20건 이상|반복 문의, 불만, 칭찬과 대응 제안|
|브뮤다 삼각지대|고객 의견 30건 이상, 동일 사용 상황 3건 이상|고객이 언급한 사용 상황과 자사 콘텐츠의 차이. 게시물이 없으면 차이 판단 보류|
|관계 지도|동일 의견 안에서 함께 언급된 대상의 근거가 있는 경우|연관 대상과 공통 의견 수. 공동 언급 비중이 높을수록 가까이, 건수가 많을수록 크게 표시|

각 결과는 ready, observation_only, held와 missing[]을 반환한다. 최소치 미만은 건수와 관찰만 허용한다. 고객 의견 0건은 생성 보류, 660에서 부족한 출처를 알리고 663은 422로 종료한다. 관계 지도는 근거가 없으면 빈 상태로 둔다. 전체 진단 일부만 가능하면 partial이다. 추정 원인을 사실과 분리한다. 근거 없는 항목에는 전달 버튼을 표시하지 않는다.

status는 queued, running, ready, partial, failed 중 하나다. ReportSummary = {report_id, product_id?, from, to, revision, status, run_id?, created_at, counts, pending_count}. ReportDetail은 요약에 scope, as_of, input_revision, modules[], comparison, tabs, deliveries[]를 더한다. tabs.brand에는 주치의, tabs.consumer에는 민심 체크기와 브뮤다, tabs.relations에는 nodes와 edges를 둔다. 노드와 연결선에 count, evidence_ids를 포함한다. 항목은 item_id, module, fact, hypothesis?, suggestion?, evidence_count, evidence_ids, decision, effective_text, version을 갖는다. 기본 화법만 사용한다.

History = {report_id, revision, event, at, actor?, item_id?, destination?, target_id?, applied_at?}. 과거 버전은 원래 근거와 집계 기준으로 조회한다. 자료 또는 기준 변경 시 새 버전으로 남긴다. 보고서 생성과 검토에 EV-022, EV-023을 각각 한 번 기록한다.

### 전달 · 666, 667

검토 기본 문구는 suggestion이다. 사용자가 수정하면 원안과 수정안을 구분한다. 채택 이후에도 별도 전달 동작이 필요하다. 전달한 버전은 고정한다. 바뀐 문구를 이전 요청에 소급하지 않는다.

|Forward.destination|필수값과 선택값|처리|
|---|---|---|
|meeting|agenda_type, question, receiver_campaign_id 선택|전략 회의 후보로 보낸다. 캠페인 미지정은 브랜드 자유 안건 대기. 자동으로 회의를 열지 않는다.|
|policy|target_source, target_item, base_version, proposed_text, reason, 대상별 ID|관리자 정책 변경 요청으로 보낸다. 상품은 target_product_id, 채널은 target_channel, 계정은 target_channel과 target_account_id가 필요하다.|

- 안건은 기존 8종 goal_budget, channel_ops, message_brand, content_creative, customer_issue, collab_influencer, ops_schedule, other 중 추천 후 사용자가 수정한다.
- 정책 범위는 근거에 따라 한 계정 → 계정, 한 채널 내 여러 계정 → 채널, 여러 채널 → 브랜드 후보로 제한한다. 상품은 명시적으로 일치하는 상품에만 요청한다. 브랜드 승격 기준은 팀 확정 전까지 직접 전송을 보류한다. 참고용, 근거 부족, 제외 항목은 전달할 수 없다.
- 핵심 메시지는 채널·계정에서 선택과 순서만 조정한다. 브랜드 성격은 표현만 조정하며 피할 인상은 유지한다. 포지셔닝 문장·차별점은 회의를 거친다. 변경 제안은 Admin에서 검토하며 승인 후 새 정책 버전을 적용한다.
- Delivery = {delivery_id, item_id, destination, status, target_id?, reason?, created_at, applied_at?}. pending은 수신 전, delivered는 수신처 ID 확인, used는 회의 사용, approved/rejected는 관리자 판단, applied는 실제 정책 적용, failed는 전송 실패다. 미연동은 pending과 integration_pending을 반환한다. 수신처 계약이 확정되기 전에는 외부 실행을 하지 않는다.

## 4. 예시와 동시 처리

예시 데이터로 상품별 보고서를 만드는 경우다. API-660에서 받은 입력 버전을 사용한다.

~~~json
{"scope":{"product_id":"예시상품ID","from":"2026-12-01","to":"2026-12-28","sources":["instagram_dm","youtube_comment","product_review"],"source":"synthetic"},"input_revision":"rev_demo_3"}
~~~

고객 의견 24건, 게시물 3개, 포지셔닝 있음이면 민심 체크기는 분석 가능하다. 주치의는 게시물 2개 부족, 브뮤다는 의견이 최소 6건 부족하다. 채택한 문의 항목의 전달 예시는 다음과 같다.

~~~json
{"destination":"meeting","agenda_type":"customer_issue","question":"반복된 대용량 문의를 다음 상품 안내에 반영할까요?"}
~~~

같은 실행이 진행 중이면 기존 run_id를 반환한다. 실패한 작업은 새 키로 재시도하고 실패 기록은 보존한다. If-Match는 항목 version(0부터 시작)을 사용한다. 검토·신규 전달이 성공하면 1 증가한다. 동일 키 재시도는 이전 결과를 먼저 반환한다. 다른 본문에 같은 키는 422 idempotency_key_reused, 진행 중인 같은 키는 409 request_in_progress다. 입력 갱신과 버전 충돌은 409 version_conflict, 범위 오류·미채택 전달·근거 부족은 422 validation_failed에 구체적인 reason을 포함한다. 실패 시 원인과 다시 할 수 있는 동작을 표시한다.
