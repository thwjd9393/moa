# 브랜드 거울 리포트 DB 설계서

임익현 · SCR-015, SCR-016 · F-056~F-059 · dev 866d26b

[거울 리포트 API](거울리포트_API설계서.md)와 [공통 DB 설계서](데이터베이스설계서.md)를 기준으로 한다. 아래 8개 표는 거울 리포트 전용 신규 제안이다. 실제 마이그레이션과 다른 메뉴의 표 변경은 포함하지 않는다.

## 1. 소유 범위와 관계

~~~mermaid
erDiagram
    mirror_imports ||--o{ mirror_reviews : contains
    mirror_reviews o|--o{ mirror_opinions : supplies
    mirror_reports ||--o{ mirror_items : contains
    mirror_reports ||--|{ mirror_evidence : freezes
    mirror_opinions o|--o{ mirror_evidence : supports
    mirror_items ||--o{ mirror_deliveries : forwards
    mirror_reports ||--o{ mirror_history : records
~~~

- 팀 회의에서 결정한 INT 키를 적용한다. dev 공통 설계서의 UUID 규격과 차이가 있으므로 실제 FK 생성 전에 공통 테이블의 INT 전환을 확인한다.
- PostgreSQL moa 스키마의 8개 표에 tenant_id INT NOT NULL, id INT GENERATED ALWAYS AS IDENTITY, created_at timestamptz DEFAULT now()를 둔다. 공통 고객사 표 규칙에 따라 PRIMARY KEY (tenant_id, id)를 사용한다.
- 내부 참조(batch_id, report_id, item_id, delivery_id)와 다른 메뉴의 DB 키(product_id, run_id, 작업자 ID 등)는 INT다. 고객사 간 혼합을 방지하기 위해 같은 고객사 내 FK는 (tenant_id, 참조 열)로 대상의 (tenant_id, id)를 참조한다. 아래 UNIQUE와 일반 조회 인덱스는 tenant_id를 첫 열로 둔다.
- origin_id, reference_id, target_id는 종류별 대상 테이블의 INT 키이며 고객사와 종류를 함께 검증한다. 외부 리뷰 원본 키는 text로 유지한다. ?는 NULL 허용이다. 시각은 timestamptz, 날짜는 date, 코드와 문자열은 text, 개수와 버전은 integer다.
- ENABLE 및 FORCE RLS를 적용한다. 세션의 활성 멤버십과 원천 접근 범위를 확인한다. 정기 작업도 고객사별로 분리한다. 생성 시 허용된 출처를 고정하고 이후 조회·다운로드 시 권한을 다시 검사한다. 권한을 잃은 자료가 섞인 보고서 전체의 열람을 제한한다. 원문 보존 기한 경과만으로 집계까지 지우지는 않는다.
- product_id는 products, run_id는 ai_runs, 작업자 ID는 memberships의 같은 고객사 키를 참조한다. 원천 삭제가 필요한 가변 참조는 조회 키로만 보유하고 만료 시 해제한다. 보고서 이력은 연쇄 삭제하지 않는다.

## 2. 고객 의견과 입력 자료

|표|열|제약과 쓰기 규칙|
|---|---|---|
|mirror_imports|product_id, source_system, source, uploaded_by, rights_confirmed boolean, file_digest, inserted, duplicates, rejected, errors jsonb, processed_at?|권한 확인이 참인 요청만 처리한다. 행 오류에는 행 번호, 열, 사유만 저장한다. 원본 파일은 저장하지 않는다.|
|mirror_reviews|batch_id FK mirror_imports, product_id, source_system, source, review_key, content_digest, occurred_at, text_masked?, gender, consent_ref?, expires_at, purged_at?|UNIQUE(source,source_system,product_id,review_key). 배치와 상품·출처가 일치해야 한다. review_key는 외부 ID의 고객사별 가명 키다. 동일 키와 내용은 중복, 다른 내용은 충돌로 반환한다.|
|mirror_opinions|source, source_type, origin_kind, origin_id?, origin_key, product_id?, occurred_at, content_revision, classifier_version?, topics jsonb, sentiment, intent, availability, classified_at?|UNIQUE(source,origin_key). 본문 없이 분류와 원천 참조만 둔다. 상품 미연결은 NULL. 미분류 기본값은 빈 배열과 unknown이다.|

- source는 real, test, synthetic 중 하나로 고정한다. 출처를 확인하지 못한 건은 확인 전 집계에서 뺀다. gender는 male, female, unknown 중 하나다. 동의 근거가 없는 경우 unknown만 허용하고 철회 시 초기화한다. 동의 확인 기록은 배치와 행 번호로 추적한다. 사용자가 제공한 의견 기준 통계만 제공한다.
- origin_kind는 inbox_item, thread_message, mention, review 중 하나다. origin_id는 종류별 원천 ID이며 review는 mirror_reviews.id다. 저장 시 같은 고객사 소유와 유형을 검사한다. 인박스는 inbox_items와 inbox_thread_messages 중 고객 발화만 읽고 대화 첫 메시지가 두 표에 있으면 메시지 쪽을 우선한다. origin_key는 채널·계정·외부 메시지 ID로 통일한다. 외부 키가 없으면 스레드 내 원천 매핑을 확인하고 불확실한 중복 후보를 제외한다.
- 유튜브는 댓글만 받는다. mentions는 매체와 external_key, 리뷰는 출처·상품·review_key를 기준으로 구분한다. 수집 가능 여부는 기존 연동 상태에서 읽는다. 상품별로는 실제 상품 연결이 있는 행만 포함한다. 자사 channel_posts와 포지셔닝 정책 버전은 별도 비교 근거다.
- 가려진 본문은 원천에서 필요할 때만 읽는다. CSV 본문은 고객사 보존 정책으로 expires_at을 정하고 만료 시 본문과 동의 참조를 지운다. 의견 availability는 available, expired, revoked로 구분한다. 철회·만료 자료는 신규 분석에서 제외한다. 원천 갱신 시 분류를 초기화하고 처리 완료 후 반영한다. API 조회 자체는 분류 모델을 호출하지 않는다.
- 인덱스는 의견 (source,occurred_at DESC,id), (source,product_id,occurred_at DESC,id), topics GIN, 리뷰 (expires_at) WHERE purged_at IS NULL을 둔다. 주제별 집계는 고유 의견 ID를 세고 주제 비율을 합산하지 않는다.

## 3. 발행본과 판단 근거

|표|열|제약과 쓰기 규칙|
|---|---|---|
|mirror_reports|product_id?, period_from, period_to, compare_from?, compare_to?, source, sources text[], series_key, input_revision, revision, as_of, requested_via, requested_by?, run_id, status, rules_version, snapshot jsonb, finished_at?, failure_code?|UNIQUE(series_key,revision), UNIQUE(run_id). status는 queued, running, ready, partial, failed. 날짜 순서와 비교 기간 쌍을 검사한다. human은 요청자 필수, schedule은 브랜드만 허용한다.|
|mirror_items|report_id FK mirror_reports, module, fact, hypothesis?, suggestion?, actionable boolean, decision, edited_text?, version, reviewed_by?, reviewed_at?|module은 doctor, pulse, opportunity, relations. decision은 pending, adopted, excluded. version 기본 0. 진단 원안은 고정하고 검토 열만 바꾼다. effective_text는 수정문 또는 원안이다.|
|mirror_evidence|report_id FK mirror_reports, kind, reference_id, reference_revision, period_side, occurred_at?, labels jsonb, item_ids INT[]|UNIQUE(report_id,kind,reference_id,period_side). kind는 opinion, post, positioning. period_side는 current, previous. 의견은 mirror_opinions.id, 게시물은 channel_posts.id, 정책은 policy_unit_versions.id를 가리킨다. 발행 시 같은 고객사와 보고서의 항목만 연결한다.|

1. series_key는 상품 또는 브랜드, 두 기간, 정렬한 출처 목록, 데이터 구분과 접근 범위를 묶은 키다. input_revision은 해당 범위에 포함된 원천 ID·수정 버전·분류 버전, 상품·정책 버전, 분석 기준 버전을 정렬해 계산한다. 요청자, 요청 시각, 정렬 옵션, 성과 숫자는 제외한다.
2. API-660 미리보기는 현재 의견 ID를 evidence_id로 사용한다. API-663은 입력 버전을 재검사한다. 고객 의견이 없으면 작업을 만들지 않는다. 같은 범위를 잠그고 발행 번호를 부여하며 실행과 근거 목록을 함께 저장한다. (series_key,input_revision)에 status가 failed가 아닌 행만 부분 유일 인덱스를 둔다. 동시 요청은 기존 실행 또는 발행본을 받는다.
3. 실행 중 원천 버전이 바뀌어 당시 입력을 재현할 수 없으면 failed로 남기고 새 미리보기를 요청한다. 발행 시 항목, 근거 연결, snapshot, 이력과 EV-022를 한 트랜잭션에서 확정한다. failed 재시도는 새 실행과 새 번호를 쓴다. 발행 후 당시 집계, 근거 분류, 원안은 덮어쓰지 않는다.
4. snapshot에는 counts, modules와 부족 사유, comparison, comparison_reason, 세 탭의 집계와 관계 지도 노드·연결선을 둔다. 본문이나 작성자 정보는 넣지 않는다. 보고서 조회의 evidence_id는 mirror_evidence.id다. item_ids는 중복 없이 검증하고 GIN으로 조회한다. 근거 수와 검토 대기 수는 연결 및 항목에서 계산한다. 보고서에는 (product_id,created_at DESC,id), 항목에는 (report_id,decision)을 둔다.

## 4. 채택, 전달 및 이력

|표|열|제약과 쓰기 규칙|
|---|---|---|
|mirror_deliveries|item_id FK mirror_items, reviewed_version, destination, payload jsonb, payload_digest, requested_by, status, target_id?, reason?, attempts, next_attempt_at?, delivered_at?, applied_at?|destination은 meeting 또는 policy. UNIQUE(item_id,reviewed_version,destination,payload_digest). 채택 당시 문구와 구조화된 전달값을 고정한다. 최초 pending. 연동 대기는 자동 재시도하지 않는다.|
|mirror_history|report_id FK mirror_reports, item_id? FK mirror_items, delivery_id? FK mirror_deliveries, event, actor_id?, at, version?, detail jsonb|추가 전용. 보고서·항목·전달 건 일치를 검증한다. 생성 요청, 발행, 실패, 검토 결정과 수정 문구, 전달 결과와 적용 시각을 시간순으로 남긴다.|

- 검토와 전달은 항목 행을 잠그고 If-Match를 검사한다. 검토는 결정·문구를 갱신하고 EV-023과 이력을 남긴다. 전달은 가장 최근 채택 이력의 version을 reviewed_version으로 사용한다. 신규 전달도 항목 version을 증가시키되 채택 이력 번호는 유지한다. 채택 취소는 이미 보낸 요청을 취소하지 않는다.
- API-661, 663, 667은 공통 중복 요청 방지 규약을 사용한다. 전달 대기 저장과 이력 추가는 같은 트랜잭션에서 처리한다. 수신 재시도는 delivery_id를 고정한다. 실패 후 동일 요청을 다시 전송하기 전에 수신처 등록 여부를 조회한다.
- pending → delivered → used는 회의, pending → delivered → approved → applied 또는 delivered → rejected는 정책 흐름이다. 수신 실패는 failed, 재시도는 pending이다. delivered 이후에는 수신 ID가 필수다. 실제 정책 적용 시에만 applied_at을 채운다. 인덱스는 이력 (report_id,at DESC,id), 전달 (status,next_attempt_at)을 둔다.

## 5. 다른 담당자와의 연결 경계

- 회의 후보는 DB-64의 agenda_candidates를 사용하도록 제안한다. 현재 source_kind가 campaign_result와 next_plan만 허용하고 receiver_campaign_id가 필수이며 agenda_type 열이 없다. 거울 출처, 전달 ID 유일성, 유형 8종과 브랜드 안건의 캠페인 생략을 합의하기 전에는 integration_pending으로 남긴다. 성과용 API-684를 대신 호출하지 않는다.
- 정책 요청은 Admin API-266의 policy_change_requests로 연결한다. 요청 전 기준 버전을 확인하고 구버전이면 재검토한다. 공통 승인함에 중복 등록하지 않는다. 수신 연동과 브랜드 승격 기준이 확정되지 않은 범위는 보류한다.
- 성과 분석의 DB-65 원칙을 유지한다. 거울 발행본에 성과 분석 문장이나 지표 원장을 복제하지 않는다. 추후 필요 시 수치 조회만 연결한다.

## 6. 설계 검증 시나리오

|대상|입력과 예상 결과|
|---|---|
|660, 665|고객 발화 1건이 스레드와 인박스에 동시에 있어도 1건이다. 상품 미지정 의견은 상품 조회에서 빠진다.|
|661|동일 리뷰 재업로드 시 신규 0건. 같은 키와 다른 내용은 충돌로 분리한다.|
|662~664|이력이 없어도 의견 탐색 가능. 0건이면 생성 보류. 20건에 게시물 4개면 민심 체크기는 가능하고 주치의는 관찰만 한다. 동시 정기·수동 요청은 같은 입력이면 한 실행이다.|
|666~668|두 명이 같은 버전에서 수정하면 뒤 요청은 409다. 채택 후 미연동 전송은 대기다. 이후 문구를 바꿔도 기존 전달본은 유지된다.|
|669|다른 고객사의 보고서는 404다. 권한 철회 후 내보내기는 차단하고 허용된 파일에도 원문과 개인별 성별을 넣지 않는다.|
