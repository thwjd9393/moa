import { useSimulationClock } from "./features/operations/simulation/Simulation";
import { useLayoutEffect, useReducer, useState } from "react";
import { createRoot } from "react-dom/client";
import { pages } from "./pages";
import { Template } from "./Template";
import { Ambient } from "./Ambient";
import { apply, palette, presets, type Theme } from "./theme";
import {
  actions,
  closeDialog,
  icon,
  MOA_WORD,
  opsSections,
  opsCurrent,
  db,
  persist,
  notify,
  sideCollapsed,
  dialog,
} from "./store";

const lavender = palette(presets.find((p) => p[0] === "라벤더")!);
const serviceHomeHref =
  import.meta.env.VITE_SERVICE_APP_URL || "http://127.0.0.1:5173/#/home";
type Tab = [string, string];
type Item = [string, string, Tab[]];
type Snapshot = {
  sections: [string, Item[]][];
  current: {
    group: string;
    title: string;
    tabs: Tab[];
    tab: Tab;
    root: string;
  };
};
function Icon({ name, size = 19 }: { name: string; size?: number }) {
  return <Template source={icon(name, size)} />;
}
function Sidebar({ sections, current }: Snapshot) {
  return (
    <aside className="sidebar">
      <div className="brand-row">
        <a className="brand" href="#/ops/status" aria-label="MOA 시작 화면">
          <img className="brand-mark" src="/assets/moa-mark.svg" alt="" />
          <span className="brand-word">
            <Template source={MOA_WORD} />
            <small>Marketing Studio</small>
          </span>
        </a>
        <button
          className="iconbtn side-toggle"
          onClick={(e) => actions.toggleSide("", e.currentTarget)}
          aria-label="메뉴 접기/펼치기"
          title="메뉴 접기/펼치기"
          aria-expanded={document.documentElement.dataset.side !== "collapsed"}
        >
          <Icon name="panel-left" size={18} />
        </button>
      </div>
      <nav className="side-nav" aria-label="업무 메뉴">
        {sections.map(([group, items]) => (
          <div key={group} className="nav-group">
            <p className="nav-label">{group}</p>
            {items.map(([label, glyph, tabs]) => {
              const active = current.title === label;
              return (
                <a
                  key={label}
                  href={"#/ops/" + tabs[0][0]}
                  className={"navitem" + (active ? " active" : "")}
                  title={label}
                  aria-label={label}
                  aria-current={active ? "page" : undefined}
                >
                  <Icon name={glyph} />
                  <span>{label}</span>
                </a>
              );
            })}
          </div>
        ))}
      </nav>
      <div className="side-foot">
        <button
          className="profile"
          onClick={() => actions.account()}
          aria-label="내 계정 · 환경설정"
        >
          <span className="avatar">운</span>
          <span>
            <b>MOA 운영자</b>
            <small>플랫폼 운영</small>
          </span>
          <Icon name="chevrons-up-down" size={15} />
        </button>
      </div>
    </aside>
  );
}
// Keep the original prototype's delegated mock handlers inside the page boundary.

function App() {
  useSimulationClock();
  const [, refresh] = useReducer((x) => x + 1, 0);
  const [edit, setEdit] = useState(false);
  const [theme, setTheme] = useState<Theme>(db.ambient ?? lavender);
  actions.ambient = () => {
    closeDialog();
    setEdit(true);
  };
  actions.more = () =>
    dialog(
      "전체 메뉴",
      opsSections
        .map(
          ([group, items]) =>
            '<p class="nav-label">' +
            group +
            "</p>" +
            items
              .map(
                ([label, g, tabs]) =>
                  '<a class="navitem" href="#/ops/' +
                  tabs[0][0] +
                  '">' +
                  icon(g, 19) +
                  label +
                  "</a>",
              )
              .join(""),
        )
        .join(""),
      "drawer",
    );
  useLayoutEffect(() => {
    function navigate() {
      closeDialog();
      refresh();
      window.scrollTo(0, 0);
    }
    window.addEventListener("hashchange", navigate);
    window.addEventListener("ops:render", refresh);
    return () => {
      window.removeEventListener("hashchange", navigate);
      window.removeEventListener("ops:render", refresh);
    };
  }, []);
  useLayoutEffect(() => {
    document.documentElement.dataset.ops = "on";
    document.documentElement.dataset.lv = "custom";
    apply(theme);
    if (edit)
      (
        document.getElementById("ambient-editor") as HTMLDialogElement
      ).showModal();
  }, [edit, theme]);
  if (location.hash === "#/ops/demo")
    history.replaceState(null, "", "#/ops/scenarios");
  if (!opsCurrent()) history.replaceState(null, "", "#/ops/status");
  const current = opsCurrent()!;
  const Page = pages[current.tab[0]];
  document.title = current.tab[1] + " · MOA OPS";
  return (
    <>
      <Sidebar current={current} sections={opsSections} />
      <div className="stage">
        <header className="topbar">
          <div className="crumb">
            <a
              className="service-home-link"
              href={serviceHomeHref}
              aria-label="MOA 서비스 홈으로 이동"
              title="운영자 화면을 나가고 MOA 서비스 홈으로 이동"
            >
              <Icon name="arrow-left" size={16} />
              <span>서비스 홈</span>
            </a>
            <span className="crumb-separator" aria-hidden="true" />
            <img
              src="/assets/moa.svg"
              className="mobile-only mobilelogo"
              alt="MOA"
            />
            <span className="crumb-label">
              <Icon name="layers" size={15} />　{current.group}
            </span>
            <Icon name="chevron-right" size={13} />
            <strong>{current.title}</strong>
          </div>
          <div className="toolbar">
            <button className="amb-open" onClick={() => actions.ambient()}>
              <span>앰비언트 컬러</span>
            </button>
            <span className="org">
              <span className="orgmark">
                <Icon name="building-2" size={15} />
              </span>
              MOA 운영
            </span>
            <span className="divider" />
            <button
              className="iconbtn"
              title="내 계정"
              onClick={() => actions.account()}
            >
              <Icon name="circle-user-round" />
            </button>
          </div>
        </header>
        <main className="main" id="main" tabIndex={-1}>
          <Page />
          <footer className="footer">
            <span>MOA · 마케팅 스튜디오</span>
            <span>
              <button onClick={() => actions.about()}>시연 정보</button> ·{" "}
              <button onClick={() => actions.legal()}>이용 안내</button>
            </span>
          </footer>
        </main>
      </div>
      <nav className="mobile-dock">
        {[
          ["status", "상태", "activity"],
          ["tenants", "고객사", "building-2"],
          ["models", "AI 설정", "sparkles"],
        ].map(([k, t, g]) => (
          <a
            key={k}
            href={"#/ops/" + k}
            className={current.tab[0] === k ? "active" : ""}
          >
            <Icon name={g} />
            {t}
          </a>
        ))}
        <button onClick={() => actions.more()}>
          <Icon name="menu" />
          더보기
        </button>
      </nav>
      {edit && (
        <dialog id="ambient-editor" onCancel={() => setEdit(false)}>
          <Ambient
            theme={theme}
            close={() => setEdit(false)}
            save={(v) => {
              const next = v.off ? lavender : v;
              db.ambient = next;
              persist();
              setTheme(next);
              setEdit(false);
              notify("화면 색상을 저장했습니다.");
            }}
          />
        </dialog>
      )}
    </>
  );
}
createRoot(document.getElementById("app")!).render(<App />);
