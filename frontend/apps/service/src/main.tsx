import { Suspense } from "react";
import { routes, routeFrom, useRoute } from "./routes";
import {
  useState,
  useEffect,
  useLayoutEffect,
  useRef,
  type ReactNode,
} from "react";
import { createRoot } from "react-dom/client";
import { Login, Consent } from "./Login";
import { users, type Action, type Submit } from "./demo";
import { Sidebar, Header, MobileDock, Footer } from "./Shell";
import * as P from "./Panels";
import { Title, Tasks, Campaigns } from "./features/planning/home/Briefing";
import { Calendar, Month, Peek } from "./features/planning/home/Calendar";
import { campaigns } from "./features/planning/home/campaigns";
import { Ambient, plain } from "./Ambient";
import { apply, nameOf, type Theme } from "./theme";
import "./styles/studio.css";

const panels = {
  account: P.Account,
  about: P.About,
  legal: P.Legal,
  more: P.More,
  newCampaign: P.NewCampaign,
  chat: P.Chat,
  lvHelp: P.LvHelp,
  hcRules: P.HcRules,
  rfForgot: P.Forgot,
};
const loginTargets = [".rf-card", ".rf-links", ".rf-acc"];
const targets = [
  ".lv-banner",
  ".lv-title",
  ".lv-new",
  ".lv-week",
  ".lv-month",
  ".lv-weekbar",
  ".lv-tasks",
  ".lv-badge",
  ".lv-task time",
  ".lv-cta",
  ".lv-ai",
  ".lv-taskfoot",
  ".lv-taskfoot>button",
  ".lv-camps",
  ".lv-camps .lv-text",
];
function Marks({ common }: { common: boolean }) {
  const [marks, set] = useState<{ x: number; y: number; n: string }[]>([]);
  useLayoutEffect(() => {
    const update = () =>
      set(
        (common ? [...targets, ".sidebar", ".topbar"] : targets).flatMap(
          (s, i) => {
            const box = document.querySelector(s)?.getBoundingClientRect();
            return box && box.width
              ? [
                  {
                    x: box.x + 4,
                    y: box.y + 4,
                    n: i < 15 ? String(i + 1) : "C" + (i - 14),
                  },
                ]
              : [];
          },
        ),
      );
    const resize = new ResizeObserver(update);
    resize.observe(document.body);
    window.addEventListener("scroll", update, true);
    window.addEventListener("resize", update);
    return () => {
      resize.disconnect();
      window.removeEventListener("scroll", update, true);
      window.removeEventListener("resize", update);
    };
  }, [common]);
  return (
    <div className="dsc-layer" aria-hidden>
      {marks.map((m) => (
        <span key={m.n} className="dsc-mark" style={{ left: m.x, top: m.y }}>
          {m.n}
        </span>
      ))}
    </div>
  );
}
function Modal({
  name,
  close,
  children,
}: {
  name: string;
  close: () => void;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useLayoutEffect(() => {
    const el = ref.current!;
    el.showModal();
    return () => el.close();
  }, []);
  const amb = name === "ambient";
  return (
    <dialog
      ref={ref}
      id={amb ? "ambient-editor" : "dialog"}
      className={
        name === "month"
          ? "month-board"
          : name === "chat"
            ? "drawer as-drawer"
            : ""
      }
      aria-labelledby={amb ? "amb-title" : "dialog-title"}
      onCancel={close}
      onClick={(e) => {
        if (e.target === e.currentTarget) close();
      }}
    >
      {children}
    </dialog>
  );
}
function App() {
  const [idx, setIdx] = useState(() =>
    users
      .slice(0, 3)
      .findIndex((u) => u.mail === sessionStorage.getItem("moa.preview")),
  );
  const [first, setFirst] = useState(
    sessionStorage.getItem("moa.first") === "true",
  );
  useEffect(() => {
    sessionStorage.setItem("moa.first", String(first));
  }, [first]);
  function restart(on: boolean) {
    logout();
    setFirst(on);
    setCommon(false);
    setError("");
  }
  const [terms, setTerms] = useState(false);
  const [mail, setMail] = useState(""),
    [password, setPassword] = useState(""),
    [error, setError] = useState("");
  const [collapsed, collapse] = useState(
    localStorage.getItem("moa.side") === "collapsed",
  );
  const [desc, describe] = useState(false),
    [common, setCommon] = useState(false);
  const [panel, open] = useState(""),
    [pop, popover] = useState("");
  const [theme, change] = useState<Theme>(
    () => JSON.parse(localStorage.getItem("moa.theme") || "null") || plain,
  );
  const [note, notify] = useState(""),
    [busy, job] = useState(true),
    [read, mark] = useState(false),
    [basic, toggle] = useState(false);
  const [answer, reply] = useState(""),
    [message, explain] = useState("");
  const [month, monthTo] = useState("2026-06"),
    [day, pick] = useState(""),
    [preview, show] = useState("sun");
  const [list, update] = useState(campaigns);
  const user = users[idx] || users[0],
    home = idx >= 0 && !terms;
  const close = () => {
    open("");
    popover("");
    reply("");
  };
  const info = (m: string) => {
    close();
    explain(m);
    open("info");
  };
  function logout() {
    close();
    setIdx(-1);
    setPassword("");
    setMail("");
    setTerms(false);
    setError("");
    describe(false);
    mark(false);
    sessionStorage.removeItem("moa.preview");
  }
  function enter(n: number, agreed = false) {
    close();
    if (n === 3) {
      window.location.assign(
        import.meta.env.VITE_OPERATOR_APP_URL || "http://127.0.0.1:5180/#/ops/status",
      );
      return;
    }
    setIdx(n);
    setPassword("");
    mark(false);
    const pending =
      !agreed &&
      (first || !localStorage.getItem("moa.consent." + users[n].mail));
    setTerms(pending);
    if (pending) sessionStorage.removeItem("moa.preview");
    if (!pending) sessionStorage.setItem("moa.preview", users[n].mail);
  }
  useLayoutEffect(() => {
    const d = document.documentElement.dataset;
    d.side = collapsed ? "collapsed" : "expanded";
    localStorage.setItem("moa.side", d.side);
    d.front = home ? "yes" : "no";
    d.desc = desc ? "on" : "off";
  }, [collapsed, home, desc]);
  const route = useRoute();
  const { Page, title: pageTitle } = routes[route];
  useLayoutEffect(() => {
    const sync = () => {
      const expected = home
        ? first
          ? "home"
          : routeFrom(location.hash)
        : terms
          ? "consent"
          : "login";
      if (!home || first || !expected)
        history.replaceState(null, "", "#/" + (expected || "home"));
      close();
      describe(false);
      window.scrollTo(0, 0);
    };
    sync();
    window.addEventListener("hashchange", sync);
    return () => window.removeEventListener("hashchange", sync);
  }, [home, terms, first]);
  useLayoutEffect(() => {
    document.title =
      (home
        ? first
          ? "첫 이용 안내"
          : pageTitle
        : terms
          ? "약관 동의"
          : "로그인") + " · MOA";
  }, [home, terms, first, pageTitle]);
  useLayoutEffect(() => {
    apply(theme);
  }, [theme]);
  useEffect(() => {
    if (!note) return;
    const timer = setTimeout(() => notify(""), 2600);
    return () => clearTimeout(timer);
  }, [note]);
  useEffect(() => {
    function keys(e: KeyboardEvent) {
      if (e.key === "Escape") popover("");
      if (panel) return;
      if (route === "home" && e.shiftKey && e.key.toLowerCase() === "d") {
        e.preventDefault();
        describe((v) => !v);
      }
      if (home && e.ctrlKey && e.key.toLowerCase() === "k") {
        e.preventDefault();
        open("chat");
      }
    }
    window.addEventListener("keydown", keys);
    return () => window.removeEventListener("keydown", keys);
  }, [home, panel, route]);
  const act: Action = (a, v = "") => {
    if (a === "desc" && route !== "home" && home) {
      notify("현재 디스크립션은 홈에서 제공해요.");
      return;
    }
    if (a === "notices" || a === "jobs") {
      popover(pop === a ? "" : a);
      return;
    }
    if (a === "hcReadAll") {
      mark(true);
      return;
    }
    popover("");
    switch (a) {
      case "lvSkip":
        setFirst(false);
        break;
      case "close":
        close();
        break;
      case "rfPick":
        if (v === users[3].mail) return enter(3);
        setMail(v);
        setPassword("moa1234");
        setError("");
        break;
      case "rfLogout":
      case "rfDecline":
        logout();
        break;
      case "toggleSide":
        collapse(!collapsed);
        break;
      case "desc":
        describe(v === "1");
        break;
      case "month":
      case "day":
        monthTo(v.slice(0, 7));
        pick(a === "day" ? v : "");
        open("month");
        break;
      case "peek":
      case "fromMonth":
        show(v);
        open(a);
        break;
      case "lvToggleAI":
        toggle(!basic);
        close();
        break;
      case "cancelJob":
        job(false);
        notify("시연 작업을 취소했어요.");
        break;
      case "resetDialog":
        open("reset");
        break;
      case "rfTerms":
        info(
          "시연용 필수 약관 3개에 동의했어요. 새 기능 소식 받기 · " +
            (localStorage.getItem("moa.consent." + user.mail) === "yes"
              ? "동의"
              : "미동의"),
        );
        break;
      case "ask":
        reply(
          v.includes("DM")
            ? "상담 문의 DM의 답장 기한이 42분 남았어요."
            : v.includes("승인")
              ? "승인 대기열에 1건이 있어요."
              : v.includes("상담")
                ? "상담 접수 성공률은 62%예요. 관제센터에서 확인해 주세요."
                : "시연 화면에서는 실제 AI를 호출하지 않아요.",
        );
        break;
      case "d3DlgClear":
        document
          .querySelectorAll<HTMLInputElement | HTMLTextAreaElement>(
            "#dialog input:not([type=hidden]),#dialog textarea",
          )
          .forEach((el) => {
            el.value = "";
            el.classList.remove("d3-ai");
          });
        break;
      default:
        if (a in panels || a === "ambient") open(a);
        else info("이 설정은 담당 메뉴에서 연결할 예정입니다.");
    }
  };
  const submit: Submit = (e) => {
    e.preventDefault();
    const form = e.currentTarget,
      data = new FormData(form),
      get = (k: string) => String(data.get(k) || "").trim();
    if (panel === "account") {
      enter(users.findIndex((u) => u.role === get("role")));
      return;
    }
    if (panel === "rfForgot") {
      info(
        "시연 화면에서는 재설정 이메일을 발송하지 않아요. 시연 계정을 선택해 주세요.",
      );
      return;
    }
    if (panel === "chat") {
      act("ask", get("question"));
      form.reset();
      return;
    }
    if (panel === "newCampaign") {
      const name = get("name"),
        start = get("from"),
        end = get("to");
      if (!name || !get("goal") || end < start || start < "2026-06-03") {
        form.querySelector<HTMLInputElement>("input[name=from]")?.focus();
        reply(
          "이름과 목표를 입력하고 시연일(6월 3일) 이후의 시작일과 종료일을 확인해 주세요.",
        );
        return;
      }
      update([
        ...list,
        {
          name,
          start,
          end,
          color: 4,
          goal: get("goal"),
          id: "draft" + list.length,
          metric: "미설정",
          cost: "미설정",
          channel: "미설정",
        },
      ]);
      close();
      notify("캘린더에 시연 일정을 추가했어요.");
      return;
    }
    const n = users.findIndex((u) => u.mail === mail.trim().toLowerCase());
    if (n < 0 || password !== "moa1234") {
      setError("시연 계정의 이메일과 비밀번호를 확인해 주세요.");
      return;
    }
    setError("");
    enter(n);
  };
  const shell = { act, user, desc, busy, read };
  const props = { ...shell, submit, basic, answer, theme: nameOf(theme) };
  const Panel = panels[panel as keyof typeof panels];
  const title =
    panel === "month"
      ? "캠페인 캘린더"
      : panel === "reset"
        ? "시연 데이터 초기화"
        : panel === "info"
          ? "안내"
          : "캠페인 일정";
  return (
    <div
      style={{ display: "contents" }}
      onClick={(e) => {
        const target = e.target as HTMLElement;
        if (!target.closest('.notice-pop,.jobs-trigger,[title="알림"]'))
          popover("");
        if (target.closest("[data-dsc-off]")) describe(false);
        const go = target.closest<HTMLElement>("[data-dsc-go]");
        if (go) {
          const el = document.querySelector(
            (home ? targets : loginTargets)[Number(go.dataset.dscGo)] ||
              ".rf-card",
          );
          el?.scrollIntoView({ block: "center", behavior: "smooth" });
          el?.animate(
            [
              { outline: "2px solid var(--primary)" },
              { outline: "2px solid transparent" },
            ],
            1000,
          );
        }
        const a = target.closest("a");
        if (
          !a ||
          e.defaultPrevented ||
          !a.getAttribute("href")?.startsWith("#")
        )
          return;
        if (home && routeFrom(a.hash)) {
          if (first) setFirst(false);
          close();
          if (a.hash === location.hash) window.scrollTo(0, 0);
          return;
        }
        e.preventDefault();
        if (a.hash === "#main") {
          document.getElementById("main")?.focus();
          return;
        }
        info(
          (a.title || a.textContent?.trim().slice(0, 35) || "선택한 메뉴") +
            " · 담당자가 연결할 화면입니다. " +
            a.hash,
        );
      }}
    >
      <a className="skip" href="#main">
        본문으로 이동
      </a>
      {idx < 0 ? (
        <Login
          {...{ mail, password, setMail, setPassword, error, act, submit }}
        />
      ) : terms ? (
        <Consent
          user={user}
          act={act}
          agree={(news) => {
            localStorage.setItem(
              "moa.consent." + user.mail,
              news ? "yes" : "no",
            );
            enter(idx, true);
          }}
        />
      ) : (
        <>
          <Sidebar {...shell} first={first} />
          <div className="stage">
            {first ? <P.FirstHeader {...shell} /> : <Header {...shell} />}
            <main className="main" id="main" tabIndex={-1}>
              {first ? (
                <P.First user={user} act={act} />
              ) : Page ? (
                <Suspense fallback={<p role="status">화면을 불러오는 중…</p>}>
                  <Page />
                </Suspense>
              ) : (
                <div className="lv lv-home">
                  <Title act={act} />
                  <div className="lv-grid">
                    <Calendar list={list} act={act} />
                    <Tasks key={idx} role={idx} act={act} basic={basic} />
                  </div>
                  <Campaigns act={act} />
                </div>
              )}
              <Footer {...shell} />
            </main>
          </div>
          <MobileDock {...shell} />
        </>
      )}
      {!home && (
        <div className="dsc-switch dsc-float">
          <button aria-pressed={!desc} onClick={() => describe(false)}>
            화면
          </button>
          <button aria-pressed={desc} onClick={() => describe(true)}>
            디스크립션
          </button>
        </div>
      )}
      {!desc && (
        <div className="ft-chip">
          {first ? (
            <>
              <span>첫 접속 화면 보는 중</span>
              <button className="ft-sub" onClick={() => restart(true)}>
                처음부터 다시
              </button>
              <button className="ft-main" onClick={() => restart(false)}>
                운영 화면으로
              </button>
            </>
          ) : (
            <button className="ft-main" onClick={() => restart(true)}>
              <span aria-hidden="true">✧</span>첫 접속 화면 보기
            </button>
          )}
        </div>
      )}
      {desc && (
        <div
          style={{ display: "contents" }}
          onChange={(e) => setCommon((e.target as HTMLInputElement).checked)}
        >
          {home ? (
            <>
              <P.Desc {...props} />
              <Marks common={common} />
            </>
          ) : (
            <P.LoginDesc {...props} />
          )}
        </div>
      )}
      {pop === "jobs" && <P.Jobs {...props} />}
      {pop === "notices" && <P.Notices {...props} />}
      {panel && (
        <Modal key={panel} name={panel} close={close}>
          {Panel ? (
            <>
              <Panel {...props} />
              {panel === "newCampaign" && answer && (
                <p role="alert">{answer}</p>
              )}
            </>
          ) : panel === "ambient" ? (
            <Ambient
              theme={theme}
              close={close}
              save={(v) => {
                change(v);
                localStorage.setItem("moa.theme", JSON.stringify(v));
                close();
                notify("화면 색상을 저장했습니다.");
              }}
            />
          ) : (
            <>
              <div className="dialog-head">
                <h2 id="dialog-title">
                  {title}
                  {panel === "month" && (
                    <small className="cal-scope">진행 예정 · 진행 중</small>
                  )}
                </h2>
                <button className="iconbtn" aria-label="닫기" onClick={close}>
                  ✕
                </button>
              </div>
              <div className="dialog-body">
                {panel === "month" ? (
                  <Month list={list} act={act} month={month} day={day} />
                ) : panel === "info" ? (
                  <p>{message}</p>
                ) : panel === "reset" ? (
                  <>
                    <p>
                      이 브라우저의 시연 일정과 계정 동의 기록, 화면 설정을
                      초기화할까요?
                    </p>
                    <button
                      className="primary"
                      onClick={() => {
                        users.forEach((u) =>
                          localStorage.removeItem("moa.consent." + u.mail),
                        );
                        localStorage.removeItem("moa.theme");
                        change(plain);
                        update(campaigns);
                        collapse(false);
                        job(true);
                        toggle(false);
                        logout();
                      }}
                    >
                      초기화
                    </button>
                  </>
                ) : (
                  <Peek
                    c={list.find((c) => c.id === preview)!}
                    back={
                      panel === "fromMonth" ? () => open("month") : undefined
                    }
                  />
                )}
              </div>
            </>
          )}
        </Modal>
      )}
      <div id="feedback" role="status" className={note ? "show" : ""}>
        {note}
      </div>
    </div>
  );
}
createRoot(document.getElementById("app")!).render(<App />);
