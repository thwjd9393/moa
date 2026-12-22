import { Fragment } from "react";
import type { Tenant } from "../../../store";
import {
  ui,
  esc,
  badge,
  nf0,
  won,
  FEAT,
  spread,
  heading,
  icon,
  info,
  btn,
  opsT,
  pageTitle,
  sourceTag,
  kpis,
  kpi,
  options,
  actions,
  paint,
  dialog,
  form,
  input,
  submit,
  forms,
  err,
  uid,
  changed,
  persist,
  notify,
} from "../../../store";
import { oxIsDemo } from "../simulation/Simulation";
import { Screen } from "../../../Screen";
export const D7 = ["5.28", "5.29", "5.30", "5.31", "6.1", "6.2", "6.3"];
export const per = () =>
    ui.filter.opsPer === "최근 30일" ? "최근 30일" : "최근 7일",
  mul = () => (per() === "최근 30일" ? 4.2 : 1);
export const callsOf = (t: Tenant) =>
    Math.round(t.calls.reduce((a, b) => a + b, 0) * mul()),
  costOf = (t: Tenant) =>
    Math.round(t.f.reduce((a, [, c]) => a + (c || 0), 0) * mul());
export const ini = (n: string) => esc(n.slice(0, 1));
export const eul = (n: string) => {
  const c = n.charCodeAt(n.length - 1);
  return n + (c >= 0xac00 && c <= 0xd7a3 && (c - 0xac00) % 28 ? "을" : "를");
};
export const tRow = (
  t: Tenant,
  sel: boolean,
  mxC: number,
  mxW: number,
  tc: number,
) => {
  const c = callsOf(t),
    w = costOf(t),
    off = t.st === "비활성";
  return (
    <tr
      className={`${sel ? "ops-sel" : ""} ${off ? "ops-off" : ""} ops-click`}
      data-action="opsTen"
      data-v={t.id}
      onClick={(e) => {
        e.preventDefault();
        actions["opsTen"]?.(t.id, e.currentTarget);
      }}
    >
      <td>
        <button
          className="ops-tn"
          data-action="opsTen"
          data-v={t.id}
          aria-pressed={sel}
          onClick={(e) => {
            e.preventDefault();
            actions["opsTen"]?.(t.id, e.currentTarget);
          }}
        >
          <span className="ops-av">{ini(t.n)}</span>
          <span>
            <b>
              {esc(t.n)}
              {typeof oxIsDemo === "function" && oxIsDemo(t)
                ? " " + badge("시연용", "info")
                : ""}
            </b>
            <small>
              개설 {t.since} · 멤버 {t.mem} · 채널 {t.ch}
            </small>
          </span>
        </button>
      </td>
      <td>
        <span className="ops-st">
          {badge(t.st, off ? "muted" : "ok")}
          {badge(
            "초대 " + t.inv,
            t.inv === "수락함"
              ? "muted"
              : t.inv === "발송 실패"
                ? "danger"
                : "warn",
          )}
        </span>
      </td>
      <td data-l="AI 호출">
        {c ? (
          <span className="cellbar">
            <b>
              {nf0(c)}회 · {((c / tc) * 100).toFixed(0)}%
            </b>
            <i
              style={{ width: `${(c / mxC) * 100}%` } as React.CSSProperties}
            ></i>
          </span>
        ) : (
          <small className="ops-mut">사용 기록 없음</small>
        )}
      </td>
      <td data-l="최근 7일">
        {c ? (
          <span
            className="op-mini"
            role="img"
            aria-label={`최근 7일 ${t.calls.join(", ")}회`}
          >
            {t.calls.map((v, index) => (
              <i
                key={index}
                style={
                  {
                    height: `${Math.max(2, (v / Math.max(...t.calls)) * 34)}px`,
                  } as React.CSSProperties
                }
              ></i>
            ))}
          </span>
        ) : (
          <small className="ops-mut">—</small>
        )}
      </td>
      <td data-l="원가">
        {w ? (
          <span className="cellbar">
            <b>{won(w)}</b>
            <i
              style={{ width: `${(w / mxW) * 100}%` } as React.CSSProperties}
            ></i>
          </span>
        ) : (
          <small className="ops-mut">0원</small>
        )}
      </td>
      <td className="ops-num" data-l="호출 1회">
        {c ? won(Math.round(w / c)) : "—"}
      </td>
    </tr>
  );
};
export function tenDetail(t: Tenant) {
  const c = callsOf(t),
    w = costOf(t),
    fs = t.f.map(([n, cost], i) => ({
      k: FEAT[i],
      n: Math.round(n * mul()),
      cost: cost == null ? null : Math.round(cost * mul()),
    })),
    mx = Math.max(1, ...fs.map((x) => x.cost || 0)),
    off = t.st === "비활성";
  const daily = spread(
      t.f.reduce((a, [, x]) => a + (x || 0), 0),
      t.calls.some(Boolean) ? t.calls : [1, 1, 1, 1, 1, 1, 1],
    ),
    dm = Math.max(1, ...daily);
  const left = (
    <section className="paper stack">
      {heading(
        t.n + " · 기능별 사용량과 원가",

        <small>{per()}</small>,
      )}
      {c ? (
        <>
          <div className="ops-feat">
            <div className="ops-fh">
              <span>기능</span>
              <span>원가</span>
              <span>호출</span>
              <span>원가</span>
            </div>
            {fs.map((x, index) => (
              <div key={index}>
                <span>{x.k}</span>
                <span className="cc-bar">
                  <i
                    style={
                      {
                        width: `${((x.cost || 0) / mx) * 100}%`,
                      } as React.CSSProperties
                    }
                  ></i>
                </span>
                <b>{nf0(x.n)}회</b>
                <b>
                  {x.cost == null ? (
                    x.n ? (
                      badge("단가 없음", "warn")
                    ) : (
                      <small className="ops-mut">—</small>
                    )
                  ) : (
                    won(x.cost)
                  )}
                </b>
              </div>
            ))}
            <div className="ops-ft">
              <span>합계</span>
              <span></span>
              <b>{nf0(c)}회</b>
              <b>{won(w)}</b>
            </div>
          </div>
          <small className="ops-note">
            {icon("badge-info", 14)}이미지 생성은 기본 도구를 D-02에서 정해요.
            단가가 없으면 원가 합계에서 빼고 ‘단가 없음’으로 보여요.
          </small>
        </>
      ) : (
        <div className="ops-empty">
          {icon("mail", 22)}
          <b>아직 사용 기록이 없어요</b>
          <small>
            첫 관리자가 초대를 수락하고 멤버를 초대하면 사용량이 쌓여요.
          </small>
        </div>
      )}
    </section>
  );
  const right = (
    <section className="paper stack">
      {heading(
        "고객사 정보",

        <small>집계만 · 원문 없음</small>,
      )}
      {c ? (
        <div className="ops-dc">
          <small>최근 7일 일별 원가</small>
          <span
            className="ops-bars"
            role="img"
            aria-label={`일별 원가 ${daily.map((v, i) => D7[i] + " " + v + "원").join(", ")}`}
          >
            {daily.map((v, i) => (
              <span key={i}>
                <i
                  style={
                    {
                      height: `${Math.max(3, (v / dm) * 64)}px`,
                    } as React.CSSProperties
                  }
                ></i>
                <em>{D7[i]}</em>
              </span>
            ))}
          </span>
        </div>
      ) : (
        ""
      )}
      <div className="ops-facts">
        {info("상태", t.st)}
        {info(
          "구분",
          typeof oxIsDemo === "function" && oxIsDemo(t)
            ? "시연용 고객사 · 시연 환경 기능 사용"
            : "일반 고객사 · 시연 환경 기능 없음",
        )}
        {info("개설일", t.since)}
        {info(
          "첫 관리자 초대",
          t.inv === "수락함" ? "수락함 · 가입 완료" : t.inv,
        )}
        {info("멤버 · 연결 채널", t.mem + "명 · " + t.ch + "개")}
      </div>
      <div className="inline ops-acts">
        {t.inv !== "수락함"
          ? btn("opsReinv", "초대 메일 다시 보내기", t.id, "secondary", "send")
          : ""}
        {off
          ? btn("opsOn", "다시 활성화", t.id, "secondary", "rotate-ccw")
          : btn(
              "opsOff",
              "비활성화",
              t.id,
              "secondary ops-danger",
              "circle-minus",
            )}
      </div>
    </section>
  );
  return (
    <div className="split ops-mid">
      {left}
      {right}
    </div>
  );
}

function body() {
  const T = opsT(),
    act = T.filter((t) => t.st === "활성"),
    tc = T.reduce((a, t) => a + callsOf(t), 0),
    tw = T.reduce((a, t) => a + costOf(t), 0),
    mxC = Math.max(1, ...T.map(callsOf)),
    mxW = Math.max(1, ...T.map(costOf)),
    wait = T.filter((t) => t.inv !== "수락함").length;
  const sel = T.find((t) => t.id === ui.filter.opsTen) || T[0];
  return (
    <>
      {kpis([
        kpi(
          "ok",
          "활성 고객사",
          act.length + "곳",
          wait ? "첫 관리자 초대 대기 " + wait + "곳" : "모두 가입 완료",
        ),
        kpi("ink", "AI 호출", nf0(tc) + "회", per() + " 합계"),
        kpi("new", "AI 원가", won(tw), "단가 없는 기능은 빼고 합산"),
        kpi(
          "ink",
          "호출 1회 원가",
          tc ? won(Math.round(tw / tc)) : "—",
          "원가 ÷ 호출",
        ),
      ])}
      <div className="ops-bar">
        {options(["최근 7일", "최근 30일"], per(), "filter", "opsPer")}
        <small className="ops-mut">
          {icon("lock", 13)}고객사 콘텐츠 원문은 보이지 않고 고객사별 집계만
          보여요
        </small>
      </div>
      <section className="paper">
        {heading(
          "고객사 목록",

          <small>행을 누르면 아래에 기능별 원가가 나와요</small>,
        )}
        <div className="tablewrap">
          <table className="data-table op-ten ops-tt">
            <thead>
              <tr>
                <th>고객사</th>
                <th>상태</th>
                <th>AI 호출 · 비중</th>
                <th>최근 7일</th>
                <th>원가</th>
                <th>호출 1회</th>
              </tr>
            </thead>
            <tbody>
              {T.map((t) => (
                <Fragment key={t.id}>
                  {tRow(t, t === sel, mxC, mxW, tc || 1)}
                </Fragment>
              ))}
            </tbody>
          </table>
        </div>
      </section>
      {tenDetail(sel)}
      <small className="ops-note">
        {icon("badge-info", 14)}요금제 · 매출 지표는 다루지 않아요. 고객사별 AI
        사용 비용만 집계해요.
      </small>
    </>
  );
}

actions.opsTen = (id) => {
  ui.filter.opsTen = id;
  paint();
};
actions.opsNew = () =>
  dialog(
    "고객사 개설",
    form(
      "opsNew",
      <>
        {input("고객사 이름", "name")}
        {input("첫 고객사 관리자 이메일", "mail", "", { type: "email" })}
        <p className="formhint">
          개설하면 첫 관리자에게 초대 메일이 가요. 그 사람이 가입한 뒤 멤버를
          초대해요. 초대 메일은 7일 동안 유효해요.
        </p>
        {submit("개설하고 초대 메일 보내기")}
      </>,
    ),
  );
forms.opsNew = (d, f) => {
  const T = opsT(),
    n = d.name.trim();
  if (!n) {
    f.querySelector<HTMLInputElement>("[name=name]")?.focus();
    return err(f, "고객사 이름을 입력해 주세요.");
  }
  if (T.some((t) => t.n === n)) return err(f, "같은 이름의 고객사가 있어요.");
  const t: Tenant = {
    id: uid("t"),
    n,
    since: "2026. 6. 3.",
    st: "활성",
    inv: "발송됨",
    mem: 0,
    ch: 0,
    day: 0,
    calls: [0, 0, 0, 0, 0, 0, 0],
    f: FEAT.map(() => [0, null]),
  };
  T.push(t);
  ui.filter.opsTen = t.id;
  changed("개설 완료 · 초대 메일 발송됨(" + d.mail.trim() + ")");
};
actions.opsReinv = (id) => {
  const t = opsT().find((x) => x.id === id);
  if (!t) return;
  t.inv = "발송됨";
  persist();
  paint();
  notify(t.n + " 첫 관리자에게 초대 메일을 다시 보냈어요.");
};
actions.opsOff = (id) => {
  const t = opsT().find((x) => x.id === id);
  if (!t) return;
  dialog(
    "고객사 비활성화",

    <div className="stack">
      <p>
        <b>{esc(eul(t.n))}</b> 비활성화하면 아래처럼 바뀌어요.
      </p>
      <ul className="ops-imp">
        <li>
          {icon("lock", 14)}멤버 {t.mem}명이 바로 로그인할 수 없어요
        </li>
        <li>{icon("circle-stop", 14)}AI 호출과 채널 수집 · 발행을 멈춰요</li>
        <li>
          {icon("shield-check", 14)}데이터와 기록은 지우지 않아요. 다시 활성화할
          수 있어요
        </li>
      </ul>
      <div className="inline">
        {btn("close", "취소", "", "secondary")}
        {btn("opsOffGo", "비활성화", id, "primary", "circle-minus")}
      </div>
    </div>,
  );
};
actions.opsOffGo = (id) => {
  const t = opsT().find((x) => x.id === id);
  if (!t) return;
  t.st = "비활성";
  changed(eul(t.n) + " 비활성화했어요.");
};
actions.opsOn = (id) => {
  const t = opsT().find((x) => x.id === id);
  if (!t) return;
  t.st = "활성";
  persist();
  paint();
  notify(eul(t.n) + " 다시 활성화했어요.");
};

export function TenantsPage() {
  return (
    <Screen
      route="tenants"
      title="고객사 · AI 비용"
      description="고객사별 AI 사용량과 비용 · 기능별 원가 · 합성 데이터"
      action={
        <div className="inline">
          {sourceTag()}
          {btn("opsNew", "고객사 개설", "", "primary", "plus")}
        </div>
      }
      source={body()}
    />
  );
}
