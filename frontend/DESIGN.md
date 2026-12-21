# MOA 서비스 화면 디자인

기준은 B Studio의 오늘 브리핑이다. apps/service/src/styles/studio.css가 원본 공통 스타일이고 theme.ts가 앰비언트 색을 계산한다. 공통 페이지 틀은 styles/page.css에서 관리한다.

| 용도 | CSS 변수 |
| --- | --- |
| 배경, 카드, 보조 영역 | --app, --surface, --subtle |
| 제목, 본문, 설명 | --ink, --text, --sub |
| 경계, 선택 | --line, --selected |
| 동작, 링크, 포인트 | --primary, --link, --accent |
| 성공, 경고, 오류 | --good, --warn, --bad |

- Pretendard Variable을 상속한다. 페이지 제목은 24~32px, 패널 제목은 19px로 둔다.
- service-page 안에서 섹션 간격 24px, service-panel의 모서리 20px와 안쪽 여백 20~40px를 재사용한다.
- 버튼은 primary / secondary, 아이콘은 Icons.tsx를 먼저 확인한다. 색만으로 상태를 전달하지 않는다.
- 개별 화면에서 body, :root, .main, button 등 전역 규칙을 재정의하지 않는다. 예를 들어 .mirror-page .topic으로 범위를 제한한다.
- 셸에서 이미 본문 폭과 사이드바 여백을 처리한다. 화면 전체 너비를 고정하지 않는다.
- 프로필 → 화면 색 바꾸기에서 기본·다크·라벤더를 적용해 글자와 포커스를 확인한다. 좁은 화면에서 모바일 메뉴와 표가 겹치지 않는지 확인한다.

예시

```tsx
<section className="service-page mirror-page">
  <h1>브랜드 거울 리포트</h1>
  <article className="service-panel"><h2>소비자 인사이트</h2></article>
</section>
```
