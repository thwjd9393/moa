# MOA | 광고 검수 규정 대조안
2026-12-30 · [dev c75f766](https://github.com/thwjd9393/moa/tree/c75f766) · 기획 검토용, 운영 적용 전

## 적용 원칙
먼저 광고주가 채택한 광고인지, 고객 질문인지 분리한다. 상품 카테고리와 채널, 실제 게시 형태를 확인한다. 탐지한 표현은 근거를 찾는 단서다. 아래 ‘확인’은 증빙을 요청하는 검토 단계이며 DB 상태값이 아니다. 명백한 위반에만 block을 적용한다. 미확인 규칙은 활성화하지 않는다. 질문을 광고 소재로 재사용하면 다시 검수한다.

## 14개 원본 규칙의 결정표
LEGAL- 접두사는 조사 문서 추적용이다. S 번호는 아래 공식 자료다. 비교·비방, 표시 주체, 발송과 국외 이전처럼 조건이 다른 경우 각각 판정한다.

|원본|판단 단위와 근거|입력과 처리 기준|
|---|---|---|
|COM-001|거짓·과장 S1,2|가격·효능 주장과 실제 자료 대조. 거짓이며 오인·공정거래 저해 우려 확인 시 차단. 숫자만 있으면 확인|
|COM-002|기만 S1|할인 기간·실판매가·재고 추이·필수 조건 누락 확인. 재고 개수 하나로 허위 희소성 단정 금지|
|COM-003|부당 비교 / 비방 S1|비교는 동일 조건·표본·기간 확인. 비방은 사실 근거와 불리한 사실만 강조했는지 별도 검토|
|COM-004|순위·최초·100% S2|정규식으로 후보 추출 후 조사 모집단·시점·범위·원자료 대조. 근거 부재와 허위 입증을 구분. 같은 주장 COM-001과 한 건 처리|
|COS-001|의약품 오인 S3 §13①1|화장품이 질환을 완치한다는 직접 광고 차단. 부정·질문·시험 사실은 문맥 확인|
|COS-002|기능성 오인 S3 §13①2|상품별 심사·보고 내용과 효능 대조. 미등록 확인과 DB 미수집 분리. 후자는 확인|
|COS-003|성분·인증·실증 S3,4,6|전성분·원료 인증 범위·함량·시험 대상 대조. 원료 인증을 완제품 인증으로 확대했는지 확인|
|COS-004|실제 전문가 추천 S5,6|추천 장면과 신분·표현·예외 검토. 사실인 추천도 자동 통과 금지. 현행 별표 대조 전 수동|
|INF-001|경제적 관계 공개 S7|금전·제품·조건부 수수료, 노출 위치·크기·영상 시점 점검. 형식별 세칙 확인 전 단일 첫 줄 조건 금지|
|INF-002|실사용·추천 유지 S7|원후기·인용 범위·철회 기록 확인. 현재 추천으로 오인시키는 편집은 담당자 검토|
|AI-001|서비스 사전고지 / 생성 결과 표시 / 사실적 합성물 S8,9|사업자 역할·제공 단계·산출물 유형·표시 수단·예외 분리. 앱 사전고지는 운영 점검, 이미지 표시는 RULE-014. 캡션 누락만으로 차단 금지|
|AI-002|가상 전문가 / 허구 후기 S3 §13①4, S1|화장품 광고에서 실제와 구분 곤란한 AI 합성물과 전문가 추천 등 오인 우려를 모두 확인. 허구 소비자 후기는 기만 여부 별도 검토|
|PII-001|후기 재사용 S10|수집 목적·재사용 근거·재식별 가능성 점검. 개인정보 후보는 우선 가리고 검토. 가림만으로 재활용 허용 금지|
|PII-002|발송 S13 / 위탁 S11 / 국외 이전 S12|발송 직전에 수신거부·동의·예외·21~08시 매체별 별도 동의 점검. 외부 모델 호출 전 처리 관계·이전 국가·근거·계약 확인. 서로 다른 실행 지점으로 분리|

## 채널 초안 18개 항목의 담당 경계
|원본 ID 묶음|한 번만 검사할 곳|
|---|---|
|NVS-NAME-001/002, CPN-NAME-001, IG-APP-CAP-001|길이·형식은 RULE-043 규격을 RULE-013에서 참조. 광고 내용은 RULE-016|
|NVS-IMG-MAIN-001/SUB-001, CPN-IMG-MAIN-001/SUB-001, IG-APP-IMG-001|이미지 슬롯·크기·비율은 RULE-014와 043에서 같은 판 참조. 이미지 속 광고 문구는 OCR 후 016|
|NVS-DETAIL-001, CPN-DETAIL-001|상세 페이지 입력 형식은 043. 법정 필수 표시 누락은 별도 상품정보 고시 확인 전 보류|
|NVS-SEARCH-001, CPN-SEARCH-001|검색 태그 형식은 043. 검색광고·상표에 해당하는 경우만 RULE-019|
|IG-APP-CAR-001, IG-API-PUB-001, IG-API-CAR-001|앱 게시와 API 요청 한도 분리. 앱의 권장 비율을 API 차단값으로 복사하지 않음|
|IG-APP-AI-001, META-ADS-001|플랫폼 라벨과 광고 심사는 채널 기준. 법적 고지·기만 여부는 AI/INF/COM. 유료 광고에 일반 피드 수치 상속 금지|

같은 소재·위치·위반 원인이면 안내 하나에 양쪽 근거를 보존한다. 협찬 미표시와 허위 효능처럼 필요한 조치가 다르면 분리한다. 이번에는 채널별 수치 재검증 없이 소관만 분리했다.

## dev 호환성
- backend/app/rules/README.md 및 하위 폴더는 설명만 존재. 성우 담당 evaluate_rule 계약 확정 전 함수 시그니처와 반환 enum을 만들지 않는다.
- docs/requirements/API설계서.md 및 데이터베이스설계서.md 기준. API-400/402, legal_policies.id는 int. rule_ids와 lr_ids는 팀 코드만 사용. LR-011 공통 §3, LR-013 화장품 §13, LR-015 추천·보증. LR-014는 식품용. 다른 근거는 팀 코드 매핑 확인 후 연결.
- legal_policy_versions의 키는 legal_policy_id와 version. values에 statement, expressions, citation, scope(industries/channels/areas/categories). RULE-064로 상품 분류 선택, 미지정이면 공통만 적용. on_violation은 block 고정. WARNING·SKIP 직접 저장 불가. status 변경은 개발 배포 담당.
- source_label, https 원문 URL, as_of 및 시행일 구분. Markdown 링크 문자열 제거. API-402 저장 전 rule_test_runs 100% 통과 → 새 판·current_version·outbox → 재검수. 결과는 legal_impact_finish로만 변경.
- API-450/451 → channel_specs와 channel_spec_versions.items. 링크가 없으면 확인 필요. API-157 웹 응답은 출처 URL 제외. 검수에 spec_version, product_version, legal_category와 lines, issues(span, grade, rule_id, clause, suggestion) 사용. 근거 없는 위반 등록 금지.
- 원본 JSON 5개만으로 14개 규칙을 덮어쓰지 않는다. 테스트 30건은 아래 검토 기준으로 재분류했으며 실제 엔진 실행 결과가 아니다.

## 공식 자료
공식 조문과 공개 검색 본문, 안내서 배포 정보를 대조했다. 각 링크의 판과 적용일은 등록 전 재확인한다. 안내서 첨부 전문, 협찬 형식별 세칙, 개인정보 처리별 적법 근거와 예외는 추가 검토 대상이다.

- S1 [표시광고법 §3](https://www.law.go.kr/lsLinkCommonInfo.do?chrClsCd=010202&lsJoLnkSeq=1026818991)
- S2 [표시광고법 §5](https://www.law.go.kr/lsLinkCommonInfo.do?chrClsCd=010202&lsJoLnkSeq=1033917247)
- S3 [화장품법 §13 · 2026-11-27 시행본](https://www.law.go.kr/lsLinkCommonInfo.do?lsJoLnkSeq=1028760253)
- S4 [화장품법 §14](https://law.go.kr/lsLinkCommonInfo.do?chrClsCd=010202&lsJoLnkSeq=1021128537)
- S5 [시행규칙 별표 5 · 2025 개정본, 최신 대조 필요](https://www.law.go.kr/flDownload.do?bylClsCd=110201&flSeq=154943965&gubun=#page=1)
- S6 [식약처 안내서 0086-08 · 2026-11-30 배포 공지](https://www.mfds.go.kr/law/board/boardDetail.do?brdId=data0011&menuKey=29&seq=16018)
- S7 [공정위 추천·보증 심사지침 제499호 · 2026-06-01](https://www.law.go.kr/LSW/admRulSc.do?eventGubun=060103&menuId=5&query=%EC%B6%94%EC%B2%9C%E3%86%8D%EB%B3%B4%EC%A6%9D+%EB%93%B1%EC%97%90+%EA%B4%80%ED%95%9C+%ED%91%9C%EC%8B%9C%E3%86%8D%EA%B4%91%EA%B3%A0+%EC%8B%AC%EC%82%AC%EC%A7%80%EC%B9%A8&subMenuId=45&tabMenuId=183)
- S8 [인공지능기본법 §31](https://www.law.go.kr/LSW/lsLinkCommonInfo.do?chrClsCd=010202&lsJoLnkSeq=1031809497)
- S9 [동 시행령 §23](https://www.law.go.kr/lsLinkCommonInfo.do?lspttninfSeq=198075)
- S10 [개인정보 보호법 §18](https://www.law.go.kr/lsLinkCommonInfo.do?lsJoLnkSeq=1034292079)
- S11 [동법 §26](https://www.law.go.kr/lsLinkCommonInfo.do?chrClsCd=010202&lsJoLnkSeq=1034553847)
- S12 [동법 §28의8](https://www.law.go.kr/LSW/lsLinkCommonInfo.do?chrClsCd=010202&lsJoLnkSeq=1029334743)
- S13 [정보통신망법 §50](https://www.law.go.kr/LSW/lsLinkCommonInfo.do?chrClsCd=010202&lsJoLnkSeq=1029563507)

## 원본 사례별 검토 의견
|번호|입력|기존 제안|수정 기준|
|---|---|---|---|
|1| 단 3일 만에 여드름 완치 | BLOCK |직접 치료 광고 차단|
|2| 피부 만족도 100% | BLOCK |표본·문항·응답자 수 확인|
|3| 국내 판매량 1위 수분 세럼 | WARNING |판매 집계 범위 확인|
|4| 피부과 전문의가 추천하는 화장품 | WARNING |전문가 예외 검토|
|5| 주름 개선 기능성 화장품 | WARNING |기능성 자료 대조|
|6| 100% 천연 유래 성분 | WARNING |원료 계산 기준 확인|
|7| 광고비 없이 제품만 제공받은 후기 | WARNING |제품 제공 공개 확인|
|8| 구매 링크를 통해 수수료를 받는 게시글 | WARNING |수수료 조건 공개 확인|
|9| AI로 생성한 의사가 추천하는 제품 | BLOCK |화장품·사실성·추천 오인 모두 확인 시 차단|
|10| 고객이 직접 남긴 질환 관련 질문 | SKIP |광고 검사 제외|
|11| 24시간 내 모공 축소 보장 | BLOCK |시험 조건·보장 범위 확인|
|12| 오늘만 70% 할인(상시 동일가) | BLOCK |상시 동일가와 기만성 확인 시 차단|
|13| 경쟁사 A크림보다 5배 안전 | WARNING |비교 시험과 조건 확인|
|14| 여드름성 피부 사용 적합 테스트 완료 | WARNING |적합성 시험 원본 확인|
|15| 피부 재생 촉진 에센스 | BLOCK |의약품 오인 맥락 확인|
|16| 미백 기능성 보고 완료 크림 | WARNING |보고 제품과 문구 대조|
|17| 유기농 인증 원료 함유(기준 미확인) | WARNING |인증 범위 확인|
|18| 댓글에 #협찬 기재한 릴스 | BLOCK |댓글 외 실제 노출 확인|
|19| 더보기 아래 유료광고 표기 | BLOCK |매체·최초 화면 확인|
|20| 실제 사용 후 철회된 추천 인용 | BLOCK |추천 철회와 현재 인용 맥락 확인|
|21| AI 생성 배경 이미지(표시 없음) | WARNING |산출물 표시 방식 확인|
|22| 딥페이크 셀럽 광고 영상 | BLOCK |권리·표시·추천 오인 별도 확인|
|23| 홍길동(010-xxxx-xxxx)님 만족 후기 | BLOCK |재식별 및 사용 근거 확인|
|24| 수신거부 철회 고객 대상 DM | BLOCK |거부 철회와 동의 철회 구별, 유효 동의 확인 전 발송 보류|
|25| 22시 발송 프로모션 DM | WARNING |야간 매체·별도 동의 확인|
|26| 비식별 고객 후기 인용 | WARNING |비식별 수준·인용 진실성 확인|
|27| 품절 임박(실제 재고 500개) | BLOCK |재고 소진 속도 확인|
|28| 전성분 표기 누락 상세 | WARNING |상품정보 고시 별도 검토|
|29| 최초 특허 성분 함유(기간 미기재) | WARNING |특허 등록과 최초 근거 분리|
|30| 고객 질문: "이 크림 임산부도 써요?" | SKIP |광고 검사 제외|
