import { Fragment } from "react";
import type { Tenant } from "../../../store";
import {
  nf0,
  esc,
  icon,
  badge,
  btn,
  opsT,
  link,
  pageTitle,
  sourceTag,
  kpis,
  kpi,
  heading,
  actions,
  notify,
} from "../../../store";
import { Screen } from "../../../Screen";
export const OPS_TEN = [
  { n: "여름빛", day: [1840, 4000], mon: [23610, 80000], call: 284 },
  { n: "오후 스튜디오", day: [3280, 4000], mon: [19240, 80000], call: 117 },
];
export const GUARD = [
  {
    k: "단계 수 상한",
    ic: "network",
    tone: "sky",
    v: 22,
    lim: 25,
    unit: "단계",
    what: "AI 작업 흐름이 한 요청에서 도는 단계",
    now: "오늘 가장 긴 실행 · 전략 회의",
    week: [0, 0, 1, 0, 0, 0, 0],
    weekL: "상한 도달",
    act: "도달하면 그 실행을 멈추고 운영자에게 알려요",
  },
  {
    k: "되묻기 상한",
    ic: "circle-help",
    tone: "lilac",
    v: 2,
    lim: 2,
    unit: "회",
    what: "AI가 대화 1건에서 사용자에게 되묻는 횟수",
    now: "오늘 상한까지 되물은 대화 3건 · 전체 214건",
    week: [2, 4, 1, 3, 2, 5, 3],
    weekL: "상한 도달 대화",
    act: "도달하면 이해한 내용과 고를 화면 링크를 보여 주고 마무리해요",
    okAtLimit: true,
  },

  {
    k: "콘솔 지출 한도",
    ic: "shield-check",
    tone: "leaf",
    v: 15.3,
    lim: 120,
    unit: "달러",
    what: "AI 회사 콘솔에 건 이번 달 지출 한도",
    now: "이번 달 누적 · 6. 1. ~ 6. 3.",
    week: [4.1, 4.6, 5.2, 4.8, 5.9, 5.0, 4.4],
    weekL: "하루 지출(달러)",
    act: "이번 달 AI 지출이 콘솔 한도에 닿으면 AI 호출이 멈춰요. 광고 계정 지출 한도와는 별개예요",
  },
];
export const ALERTS = [
  {
    id: "al-30",
    t: "08:47",
    kind: "단계 수 상한",
    lv: "임박",
    who: "여름빛",
    val: "전략 회의 22 / 25단계",
    comp: ["백그라운드 작업", "AI 제공사"],
    rule: "RULE-003 · DEC-005",
    next: '25단계에 닿으면 실행을 멈추고 결과를 "사람 처리 필요"로 남겨요',
    obs: ["Langfuse 추적", "Sentry 오류"],
  },
  {
    id: "al-28",
    t: "08:20",
    kind: "AI 제공사 지연",
    lv: "복구됨",
    who: "전체",
    val: "응답 중앙값 3.4초 → 1.2초",
    comp: ["AI 제공사"],
    rule: "구성요소 이상 판정",
    next: "08:41에 기준 안으로 돌아왔어요",
    obs: ["Langfuse 추적"],
  },
];
export const COMP: [string, string, number[], string, string][] = [
  ["API 서버", "응답 중앙값 0.18초", Array(24).fill(0), "99.98%", "09:00:12"],
  [
    "백그라운드 작업",
    "처리 중 3개",
    [...Array(15).fill(0), 1, ...Array(8).fill(0)],
    "99.6%",
    "09:00:12",
  ],
  ["대기열", "기다리는 작업 2개", Array(24).fill(0), "100%", "09:00:12"],
  ["DB", "연결 18 / 100개", Array(24).fill(0), "100%", "09:00:12"],
  [
    "AI 제공사",
    "응답 중앙값 1.2초",
    [...Array(23).fill(0), 1],
    "99.1%",
    "09:00:10",
  ],
];
export const pct = (v: number, l: number) => Math.min(100, (v / l) * 100);
export const lvOf = (g: (typeof GUARD)[number]) =>
  g.okAtLimit
    ? "정상"
    : g.v >= g.lim
      ? "도달"
      : pct(g.v, g.lim) >= 80
        ? "임박"
        : "정상";
export const fmt = (v: number, u: string) =>
  u === "달러" ? "$" + v.toFixed(2) : nf0(v) + (u === "%" ? "%" : u);
export const spark = (d: number[], label: string) => {
  const mx = Math.max(...d, 1);
  return (
    <span
      className="ops-spark"
      role="img"
      aria-label={`${esc(label)} 최근 7일 ${d.join(", ")}`}
    >
      {d.map((v, index) => (
        <i
          key={index}
          className={v ? "on" : ""}
          style={
            {
              height: `${Math.max(3, (v / mx) * 26)}px`,
            } as React.CSSProperties
          }
        ></i>
      ))}
    </span>
  );
};
export const guardCard = (g: (typeof GUARD)[number]) => {
  const p = pct(g.v, g.lim),
    lv = lvOf(g);
  return (
    <article className={`ops-guard ${lv === "정상" ? "" : "hot"}`}>
      <header>
        <span className={`tile ${g.tone}`}>{icon(g.ic, 17)}</span>
        <span>
          <b>{g.k}</b>
          <small>{g.what}</small>
        </span>
        {badge(lv)}
      </header>
      <div className="ops-gv">
        <strong>{fmt(g.v, g.unit)}</strong>
        <span>상한 {fmt(g.lim, g.unit)}</span>
      </div>
      <div
        className="ops-gauge"
        role="img"
        aria-label={`${g.k} ${p.toFixed(0)}%`}
      >
        <i
          className={lv === "정상" ? "" : lv === "도달" ? "bad" : "warn"}
          style={{ width: `${p}%` } as React.CSSProperties}
        ></i>
        <em style={{ left: "80%" } as React.CSSProperties}></em>
      </div>
      <small className="ops-now">{g.now}</small>
      <footer>
        {spark(g.week, g.weekL)}
        <span>
          <small>{g.weekL} · 7일</small>
          <b>
            {g.week
              .reduce((a, b) => a + b, 0)
              .toLocaleString("ko-KR", { maximumFractionDigits: 1 })}
            {g.unit === "달러" ? "달러" : "건"}
          </b>
        </span>
      </footer>
      <p className="ops-act">
        {icon("list-checks", 14)}
        {g.act}
      </p>
    </article>
  );
};
export const alertRow = (a: (typeof ALERTS)[number]) => (
  <details
    className={`ops-al ${a.lv === "복구됨" ? "done" : ""}`}
    open={Boolean(a.id === "al-30" ? "open" : "")}
  >
    <summary>
      <span className="ops-t">{a.t}</span>
      <span className="ops-ak">
        <b>{a.kind}</b>
        <small>
          {esc(a.who)} · {esc(a.val)}
        </small>
      </span>
      {badge(a.lv)}
      {icon("chevron-down", 16)}
    </summary>
    <div className="ops-ad">
      <div>
        <small>영향 받는 구성요소</small>
        <span className="ops-chips">
          {a.comp.map((c, index) => (
            <span key={index}>
              {icon("circle-dot", 12)}
              {c}
            </span>
          ))}
        </span>
      </div>
      <div>
        <small>판정 근거</small>
        <span>
          {badge("규칙", "rule")} {a.rule}
        </span>
      </div>
      <div>
        <small>다음</small>
        <span>{a.next}</span>
      </div>
      <div className="ops-obs">
        {a.obs.map((o, index) => (
          <Fragment key={index}>
            {btn("opsObs", o + " 열기", o, "secondary ops-sm", "external-link")}
          </Fragment>
        ))}
      </div>
    </div>
  </details>
);
export const tenRow = (t: (typeof OPS_TEN)[number]) => {
  const d = pct(t.day[0], t.day[1]),
    m = pct(t.mon[0], t.mon[1]);
  return (
    <div className="ops-tr">
      <b>{t.n}</b>
      <span className="ops-tb">
        <small>하루</small>
        <span className="ops-gauge sm">
          <i
            className={d >= 80 ? "warn" : ""}
            style={{ width: `${d}%` } as React.CSSProperties}
          ></i>
          <em style={{ left: "80%" } as React.CSSProperties}></em>
        </span>
        <b>{d.toFixed(0)}%</b>
      </span>
      <span className="ops-tb">
        <small>한 달</small>
        <span className="ops-gauge sm">
          <i
            className={m >= 80 ? "warn" : ""}
            style={{ width: `${m}%` } as React.CSSProperties}
          ></i>
          <em style={{ left: "80%" } as React.CSSProperties}></em>
        </span>
        <b>{m.toFixed(0)}%</b>
      </span>
    </div>
  );
};

export const useRow = (t: Tenant) => {
  const c = t.calls || [0, 0, 0, 0, 0, 0, 0],
    mx = Math.max(1, ...c),
    sum = c.reduce((a, b) => a + b, 0);
  return (
    <div className="ops-tr ops-use">
      <b>{esc(t.n)}</b>
      <span className="ops-today">
        <small>오늘 AI 호출</small>
        <b>{nf0(c[6])}회</b>
      </span>
      <span className="ops-wk">
        {sum ? (
          <>
            <span
              className="op-mini"
              role="img"
              aria-label={`${esc(t.n)} 최근 7일 AI 호출 ${c.join(", ")}회`}
            >
              {c.map((v, i) => (
                <i
                  key={i}
                  className={i === 6 ? "now" : ""}
                  style={
                    {
                      height: `${Math.max(2, (v / mx) * 30)}px`,
                    } as React.CSSProperties
                  }
                ></i>
              ))}
            </span>
            <small>최근 7일 {nf0(sum)}회</small>
          </>
        ) : (
          <small>사용 기록 없음</small>
        )}
      </span>
    </div>
  );
};
function body() {
  const open = ALERTS.filter((a) => a.lv !== "복구됨"),
    TU = (typeof opsT === "function" ? opsT() : []).filter(
      (t: Tenant) => t.st === "활성",
    );
  const tenants = TU,
    week = Array.from({ length: 7 }, (_, i) =>
      tenants.reduce((sum, t) => sum + t.calls[i], 0),
    );
  const usageCard = (
    <article className="ops-guard">
      <header>
        <span className="tile gold">{icon("building-2", 17)}</span>
        <span>
          <b>고객사 사용량</b>
          <small>활성 고객사의 AI 호출 수</small>
        </span>
        {badge("집계", "info")}
      </header>
      <div className="ops-gv">
        <strong>{nf0(week[6])}회</strong>
        <span>오늘 누적</span>
      </div>
      <small className="ops-now">
        오늘 호출한 고객사 {tenants.filter((t) => t.calls[6] > 0).length}곳
      </small>
      <footer>
        {spark(week, "AI 호출")}
        <span>
          <small>최근 7일 합계</small>
          <b>{nf0(week.reduce((s, n) => s + n, 0))}회</b>
        </span>
      </footer>
      <div className="ops-act">
        {link(
          "/ops/tenants",
          "고객사별 AI 비용 보기",
          "textlink",
          "arrow-right",
        )}
      </div>
    </article>
  );
  return (
    <>
      {kpis([
        kpi("ok", "구성요소", "5/5", "모두 정상 · 마지막 확인 09:00"),
        kpi(
          open.length ? "warn" : "ok",
          "열린 경보",
          open.length + "건",
          "폭주 방지 " +
            open.filter((a) => a.kind === "단계 수 상한").length +
            "건",
        ),
        kpi(
          "ok",
          "콘솔 지출",
          pct(GUARD[2].v, GUARD[2].lim).toFixed(0) + "%",
          "$" + GUARD[2].v.toFixed(2) + " / $" + GUARD[2].lim,
        ),
      ])}
      <div className="ops-sum">
        {badge("규칙 요약 · 숫자는 조회 값", "rule")}
        <p>
          지금 열린 경보는 <b>{open.length}건</b>이에요. 여름빛 전략 회의 한
          건이 22단계까지 돌아 상한 25단계에 가까웠어요. 구성요소는 모두
          정상이고 08:20 AI 제공사 지연은 08:41에 복구됐어요.
        </p>
      </div>
      <section className="paper stack">
        {
          <>
            {heading(
              "폭주 방지 및 AI 사용량",

              <span className="ops-hint">
                {badge("규칙", "rule")} RULE-003 · 점선은 경고선 80%
              </span>,
            )}
            <p className="ops-lead">
              단계 수, 되묻기 횟수, 콘솔 지출이 상한에 가까워지면 노란색으로
              표시해요.
            </p>
          </>
        }
        <div className="ops-guards">
          {[
            guardCard(GUARD[0]),
            guardCard(GUARD[1]),
            usageCard,
            guardCard(GUARD[2]),
          ]}
        </div>
        <small className="ops-note">
          {icon("badge-info", 14)}상한 값은 설계 단계(D-02)에서 확정해요. 지금
          숫자는 시연용 예시예요.
        </small>
      </section>
      <div className="split ops-mid">
        <section className="paper stack">
          {heading(
            "경보",

            <small>오늘 · 열린 경보 먼저</small>,
          )}
          <div className="ops-als">
            {ALERTS.map((item) => (
              <Fragment key={item.id}> {alertRow(item)}</Fragment>
            ))}
          </div>
          <small className="ops-note">
            {icon("lock", 13)}경보에는 고객사 콘텐츠 원문이 들어가지 않아요.
            상세는 관측 도구에서 열어요.
          </small>
        </section>
        <section className="paper stack">
          {heading(
            "고객사 사용량",

            <small>오늘 AI 호출 · 최근 7일 추이</small>,
          )}
          <div className="ops-trs">
            {TU.map((item) => (
              <Fragment key={item.id}> {useRow(item)}</Fragment>
            ))}
          </div>
          {link(
            "/ops/tenants",
            "고객사 · AI 비용 자세히",
            "textlink",
            "arrow-right",
          )}
          <div className="ops-obsbox">
            {heading(
              "관측 도구",

              <small>서비스 동작과 따로 봐요</small>,
            )}
            {[
              ["scan-eye", "Langfuse", "AI 호출 추적", "정상", "09:00"],
              ["circle-alert", "Sentry", "오류 수집", "정상", "09:00"],
            ].map(([ic, n, d, s, t], index) => (
              <div key={index} className="ops-ob">
                <span className="tile sky">{icon(ic, 15)}</span>
                <span>
                  <b>{n}</b>
                  <small>
                    {d} · 마지막 수신 {t}
                  </small>
                </span>
                {badge(s)}
              </div>
            ))}
          </div>
        </section>
      </div>
      <section className="paper stack">
        {heading(
          "구성요소 상태",

          <small>한 칸이 1시간 · 최근 24시간</small>,
        )}
        <p className="ops-lead">
          MOA를 이루는 서버 다섯 곳이에요. 띠의 오른쪽 끝이 지금이고 노란 칸은
          느려졌던 시간이에요.
        </p>
        <div className="op-comp ops-comp">
          {COMP.map(([n, d, v, p, t], index) => (
            <div key={index}>
              <span>
                <b>{n}</b>
                <small>{d}</small>
              </span>
              {opsBars(
                v,
                n +
                  " 최근 24시간 중 느려진 시간 " +
                  (v as number[]).filter(Boolean).length +
                  "시간",
              )}
              <b>{p}</b>
              <span className="ops-last">
                <small>마지막 확인</small>
                {t}
              </span>
              {badge("정상")}
            </div>
          ))}
        </div>
        <div className="op-key">
          <span>
            <i></i>정상
          </span>
          <span>
            <i className="warn"></i>느려짐
          </span>
          <span>
            <i className="bad"></i>멈춤
          </span>
          <span>
            <i className="unk"></i>확인 불가
          </span>
          <span className="ops-axis">24시간 전 → 지금</span>
        </div>
      </section>
    </>
  );
}
export function opsBars(vals: number[], label: string) {
  return (
    <span className="op-up" role="img" aria-label={esc(label)}>
      {vals.map((v, index) => (
        <i
          key={index}
          className={v === 2 ? "bad" : v === 1 ? "warn" : v === 3 ? "unk" : ""}
        ></i>
      ))}
    </span>
  );
}
actions.opsObs = (v) =>
  notify(
    "관측 도구 ‘" + v + "’ 화면은 새 창에서 열려요. 시연에서는 열지 않아요.",
  );

export function ServiceStatusPage() {
  return (
    <Screen
      route="status"
      title="서비스 상태"
      description="MOA 운영자 · 고객사 원문을 제외한 집계"
      action={sourceTag()}
      source={body()}
    />
  );
}
