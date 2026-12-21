import { routes, useRoute } from "./routes";
import * as I from "./Icons";
import type { User, Action } from "./demo";
export function Sidebar({
  act,
  user,
  first,
}: {
  first: boolean;
  act: Action;
  user: User;
  desc: boolean;
  busy: boolean;
  read: boolean;
}) {
  const route = useRoute();
  return (
    <aside className="sidebar">
      <div className="brand-row">
        <a className="brand" href="#/home" aria-label="MOA 시작 화면">
          <img className="brand-mark" src="assets/moa-mark.svg" alt="" />
          <span className="brand-word">
            <I.Logo />
            <small>Marketing Studio</small>
          </span>
        </a>
        <button
          className="iconbtn side-toggle"
          aria-label="메뉴 접기/펼치기"
          title="메뉴 접기/펼치기"
          aria-expanded="true"
          onClick={() => act("toggleSide", "")}
        >
          <I.Glyph3 />
        </button>
      </div>
      <nav className="side-nav" aria-label="업무 메뉴">
        <div className="nav-group">
          <p className="nav-label">매일 운영</p>
          <a
            href="#/home"
            className={route === "home" ? "navitem active" : "navitem"}
            aria-current={route === "home" ? "page" : undefined}
            title="오늘 브리핑"
            aria-label="오늘 브리핑"
          >
            <I.PanelsTopLeft19 />
            <span>오늘 브리핑</span>
          </a>
          <a
            href="#/approvals"
            className={route === "approvals" ? "navitem active" : "navitem"}
            aria-current={route === "approvals" ? "page" : undefined}
            title="승인 대기열"
            aria-label="승인 대기열"
          >
            <I.BadgeCheck19 />
            <span>승인 대기열</span>
            {!first && <span className="count">1</span>}
          </a>
          <a
            href="#/inbox"
            className={route === "inbox" ? "navitem active" : "navitem"}
            aria-current={route === "inbox" ? "page" : undefined}
            title="통합 인박스"
            aria-label="통합 인박스"
          >
            <I.Inbox19 />
            <span>통합 인박스</span>
            <span
              className="count"
              title="대응할 것 · 처리 대기 글과 확인 필요 외부 언급"
            >
              10
            </span>
          </a>
          <a
            href="#/monitoring"
            className={route === "monitoring" ? "navitem active" : "navitem"}
            aria-current={route === "monitoring" ? "page" : undefined}
            title="관제센터"
            aria-label="관제센터"
          >
            <I.Activity19 />
            <span>관제센터</span>
          </a>
        </div>
        <div className="nav-group">
          <p className="nav-label">기획 · 제작</p>
          <a
            href="#/campaigns"
            className={route === "campaigns" ? "navitem active" : "navitem"}
            aria-current={route === "campaigns" ? "page" : undefined}
            title="캠페인"
            aria-label="캠페인"
          >
            <I.Megaphone19 />
            <span>캠페인</span>
          </a>
          <a
            href="#/meetings"
            className={route === "meetings" ? "navitem active" : "navitem"}
            aria-current={route === "meetings" ? "page" : undefined}
            title="전략 회의"
            aria-label="전략 회의"
          >
            <I.MessagesSquare19 />
            <span>전략 회의</span>
          </a>
          <a
            href="#/influencers"
            className={route === "influencers" ? "navitem active" : "navitem"}
            aria-current={route === "influencers" ? "page" : undefined}
            title="인플루언서"
            aria-label="인플루언서"
          >
            <I.Users19 />
            <span>인플루언서</span>
          </a>
          <a
            href="#/content"
            className={route === "content" ? "navitem active" : "navitem"}
            aria-current={route === "content" ? "page" : undefined}
            title="콘텐츠"
            aria-label="콘텐츠"
          >
            <I.Images19 />
            <span>콘텐츠</span>
          </a>
          <a
            href="#/expo"
            className={route === "expo" ? "navitem active" : "navitem"}
            aria-current={route === "expo" ? "page" : undefined}
            title="가상 전시장"
            aria-label="가상 전시장"
          >
            <I.Layers319 />
            <span>가상 전시장</span>
          </a>
        </div>
        <div className="nav-group">
          <p className="nav-label">분석 · 돌아보기</p>
          <a
            href="#/performance"
            className={route === "performance" ? "navitem active" : "navitem"}
            aria-current={route === "performance" ? "page" : undefined}
            title="성과"
            aria-label="성과"
          >
            <I.ChartNoAxesCombined19 />
            <span>성과</span>
          </a>
          <a
            href="#/shopper"
            className={route === "shopper" ? "navitem active" : "navitem"}
            aria-current={route === "shopper" ? "page" : undefined}
            title="미스터리 쇼퍼"
            aria-label="미스터리 쇼퍼"
          >
            <I.ScanEye19 />
            <span>미스터리 쇼퍼</span>
          </a>
          <a
            href="#/mirror"
            className={route === "mirror" ? "navitem active" : "navitem"}
            aria-current={route === "mirror" ? "page" : undefined}
            title="브랜드 거울 리포트"
            aria-label="브랜드 거울 리포트"
          >
            <I.BookOpen19 />
            <span>브랜드 거울 리포트</span>
          </a>
        </div>
      </nav>
      <div className="side-foot">
        <a
          href="#/admin"
          className="navitem "
          title={user.role === "마케터" ? "설정 보기" : "관리자 화면"}
        >
          <I.Settings19 />
          <span>{user.role === "마케터" ? "설정 보기" : "관리자 화면"}</span>
        </a>
        <button
          className="profile"
          title="내 계정 · 시연 역할 · 환경설정"
          aria-label="내 계정 · 시연 역할 · 환경설정"
          onClick={() => act("account", "")}
        >
          <span className="avatar">{user.avatar}</span>
          <span>
            <b>{user.name}</b>
            <small>{user.role}</small>
          </span>
          <I.ChevronsUpDown15 />
        </button>
      </div>
    </aside>
  );
}
export function Header({
  act,
  desc,
  busy,
  read,
}: {
  act: Action;
  user: User;
  desc: boolean;
  busy: boolean;
  read: boolean;
}) {
  const route = useRoute();
  return (
    <header className="topbar">
      <div className="crumb">
        <img
          src="assets/moa.svg"
          className="mobile-only mobilelogo"
          alt="MOA"
        />
        <span className="crumb-label">
          <I.Layers15 />  {routes[route].group}
        </span>
        <I.ChevronRight13 />
        <strong>{routes[route].title}</strong>
      </div>
      <div className="toolbar">
        <div className="dsc-switch" role="group" aria-label="보기 방식">
          <button
            type="button"
            aria-pressed={!desc}
            onClick={() => act("desc", "0")}
          >
            화면
          </button>
          <button
            type="button"
            title="Shift+D"
            aria-pressed={desc}
            onClick={() => act("desc", "1")}
          >
            디스크립션
          </button>
        </div>
        <span className="org">
          <span className="orgmark">
            <I.Sun15 />
          </span>
          여름빛 브랜드
        </span>
        <span className="divider" />
        <button
          className="quiet assist-trigger"
          onClick={() => act("chat", "")}
        >
          <I.Sparkles16 />
          <span className="assistant-label">어시스턴트</span>
        </button>
        <button
          className="quiet jobs-trigger"
          aria-haspopup="dialog"
          aria-expanded="false"
          onClick={() => act("jobs", "")}
        >
          <I.RefreshCw16 />
          <span>
            AI 작업 {busy ? 1 : 0}
            <span className="jobs-long">개 진행 중</span>
          </span>
        </button>
        <button
          aria-label="알림"
          title="알림"
          className={read ? "iconbtn" : "iconbtn bell-dot"}
          aria-haspopup="dialog"
          aria-expanded="false"
          onClick={() => act("notices", "")}
        >
          <I.Bell19 />
        </button>
        <button
          className="iconbtn"
          type="button"
          aria-label="사용 가이드"
          title="사용 가이드"
          onClick={() => act("lvHelp", "")}
        >
          <I.CircleHelp18 />
        </button>
        <button
          className="mobile-only iconbtn"
          aria-label="내 계정"
          onClick={() => act("account", "")}
        >
          <I.CircleUserRound18 />
        </button>
      </div>
    </header>
  );
}
export function MobileDock({
  act,
}: {
  act: Action;
  user: User;
  desc: boolean;
  busy: boolean;
  read: boolean;
}) {
  const route = useRoute();
  return (
    <nav
      className="mobile-dock"
      aria-label="모바일 메뉴"
      style={{
        gridTemplateColumns: "repeat(5,1fr)",
      }}
    >
      <a className={route === "home" ? "active" : ""} href="#/home">
        <I.House19 />홈
      </a>
      <a className={route === "approvals" ? "active" : ""} href="#/approvals">
        <I.BadgeCheck19 />
        승인
      </a>
      <a className={route === "inbox" ? "active" : ""} href="#/inbox">
        <I.Inbox19 />
        인박스
      </a>
      <a className={route === "monitoring" ? "active" : ""} href="#/monitoring">
        <I.Activity19 />
        관제
      </a>
      <button onClick={() => act("more", "")}>
        <I.Menu19 />
        더보기
      </button>
    </nav>
  );
}
export function Footer({
  act,
}: {
  act: Action;
  user: User;
  desc: boolean;
  busy: boolean;
  read: boolean;
}) {
  return (
    <footer className="footer">
      <span>MOA · 마케팅 스튜디오</span>
      <span>
        <button onClick={() => act("about", "")}>시연 정보</button>  · {" "}
        <button onClick={() => act("legal", "")}>이용 안내</button>
      </span>
    </footer>
  );
}
