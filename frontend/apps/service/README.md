# MOA 고객사 서비스 앱

공통 셸 담당은 배소정, 홈 담당은 박서윤이다. 세부 담당은 저장소 루트 README를 참고한다.

## 로컬 실행

저장소 루트에서 실행한다. 검증 환경은 Node 24와 npm 11이다.

```sh
cd frontend/apps/service
npm ci
npm run dev
```

터미널에 표시된 로컬 주소를 열고 시연 계정을 선택한 뒤 로그인한다. 처음에는 필수 약관을 선택한다. 고객사 계정 3개로 홈에 진입할 수 있다. MOA 운영자를 선택하면 즉시 별도 OPS 앱으로 이동한다. 두 앱은 각각의 폴더에서 npm ci 후 npm run dev로 함께 실행한다. 서비스는 http://127.0.0.1:5173/ 에서, OPS는 http://127.0.0.1:5180/ 에서 실행하며 포트가 사용 중이면 실행이 중단된다. 별도 배포 시 서비스의 VITE_OPERATOR_APP_URL과 OPS의 VITE_SERVICE_APP_URL에 각 목적지 전체 주소를 따옴표로 감싸 지정한다. 실제 인증, 서버 저장, AI 호출은 연결하지 않았다.

## 개인 메뉴 개발

1. 아래 표에서 src 기준 파일을 찾아 PagePlaceholder를 본인 화면으로 교체한다. 기본 내보내기를 유지하면 사이드바가 자동으로 연결된다.
2. 해당 폴더에 components, mock.ts, types.ts, 페이지 CSS를 필요에 따라 추가한다. 공통 셸은 main.tsx와 Shell.tsx가 담당한다.
3. 예를 들어 MirrorPage.tsx에서 다음처럼 시작한다.

```tsx
export default function MirrorPage() {
  return <section className="service-page"><h1>브랜드 거울 리포트</h1></section>
}
```

4. 로그인 후 #/mirror에서 확인한다. 다른 화면에서는 <a href="#/mirror">브랜드 거울</a>로 이동한다. 하위 주소는 첫 경로의 페이지를 연다. 상세 화면과 쿼리 해석은 각 메뉴 담당자가 구현한다.
5. npm run build로 타입과 빌드를 검사한 뒤 개인 브랜치에서 변경 파일을 확인하고 PR을 요청한다.

| 메뉴 | 경로 | src 기준 파일 |
| --- | --- | --- |
| 오늘 브리핑 | #/home | features/planning/home/Briefing.tsx, Calendar.tsx |
| 승인 대기열 | `#/approvals` | `features/governance/approvals/ApprovalsPage.tsx` |
| 통합 인박스 | `#/inbox` | `features/engagement/sns/InboxPage.tsx` |
| 관제센터 | `#/monitoring` | `features/operations/monitoring/MonitoringPage.tsx` |
| 캠페인 | `#/campaigns` | `features/planning/campaigns/CampaignsPage.tsx` |
| 전략 회의 | `#/meetings` | `features/planning/strategy/StrategyPage.tsx` |
| 인플루언서 | `#/influencers` | `features/planning/influencers/InfluencersPage.tsx` |
| 콘텐츠 | `#/content` | `features/engagement/creative/ContentPage.tsx` |
| 가상 전시장 | `#/expo` | `features/planning/expo/ExpoPage.tsx` |
| 성과 | `#/performance` | `features/planning/performance/PerformancePage.tsx` |
| 미스터리 쇼퍼 | `#/shopper` | `features/operations/shopper/ShopperPage.tsx` |
| 브랜드 거울 리포트 | `#/mirror` | `features/operations/mirror/MirrorPage.tsx` |

현재 홈 이외의 메뉴는 연결 확인용 빈 화면이다. 가상 전시장과 미스터리 쇼퍼는 고도화 후보다. 신규 메뉴는 routes.ts와 Shell.tsx 및 모바일 더보기(Panels.tsx)를 함께 검토한다. 관리자 연결은 별도 앱이 준비될 때까지 안내만 표시한다.

[디자인](../../DESIGN.md) · [작업 지침](../../AGENTS.md)
