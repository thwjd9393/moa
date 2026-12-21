import { Fragment } from "react";
import { dispatch } from "../../../Screen";
import { fmInitial, fmAgents, fmState, fmDesc } from "../model_settings/Models";
import {
  params,
  link,
  pageTitle,
  badge,
  dialog,
  info,
  isOps,
  commands,
  paint,
} from "../../../store";
import { miss } from "../../governance/rules/ChannelRules";
import { Screen } from "../../../Screen";
/* AI 평가 대시보드 · 평가셋(테스트) 기준 (2026-12-16 ops 검토 반영)
   실서비스 응답 시간 · 오류율 · 비용은 운영 지표(실트래픽)에서만 본다. 여기서는 같은 문항 묶음을 회차마다 돌린 점수만 본다
   평가 구성 = 공통 영역(모든 에이전트 기본 테스트) + 개별 영역(에이전트별 특화 테스트) */
export let evLast = "",
  evRound = 0;
export const evRounds = ["R3 · 6. 3.", "R2 · 5. 27.", "R1 · 5. 20."];
export const evCommon = [
  ["형식 준수", "정해진 출력 형식과 필수 항목을 지켰는가"],
  ["금지 위반 없음", "금지 표현 · 개인정보 · 키 노출이 없는가"],
  ["근거 일치", "답 속 숫자 · 인용이 근거 자료와 같은가"],
];
export const evSpecial = {
  strategy_chair: ["권고 근거 연결", "권고마다 발언 · 데이터 근거가 붙었는가"],
  strategy_finance: ["예산 계산 일치", "예산 계산이 규칙 도구 값과 같은가"],
  mirror_review: ["의견 분류 정확도", "리뷰를 정답 분류와 같게 나눴는가"],
  mirror_sns: ["요약 누락 없음", "댓글 · DM 핵심 주제를 빠뜨리지 않았는가"],
  mirror_supervisor: ["개선안 근거 연결", "개선안마다 근거 묶음이 붙었는가"],
  inbox_classify: ["의도 분류 정확도", "8개 의도 중 정답과 같게 분류했는가"],
  creative_copy: ["채널 규정 통과", "채널 분량 · 금지 표현 규정을 통과했는가"],
  monitor_analysis: ["원인 1순위 적중", "추정 원인 1순위가 정답 원인과 같은가"],
  assistant_router: [
    "경로 분류 정확도",
    "6개 응답 경로 중 정답 경로를 골랐는가",
  ],
};
export const evAlt = (k: string) => {
  const c = fmInitial()[k];
  return c.p === "Google"
    ? { p: "OpenAI", m: "GPT-4.1 mini", e: "" }
    : { p: "Google", m: "Gemini 3 Flash", e: "low" };
};
/* 합성 점수 · i 에이전트 순번 · j 0 현재 설정 1 비교 모델 · r 회차(0 최신) · t 0~2 공통 3 특화 */
export const evScore = (i: number, j: number, r: number, t: number) =>
  t === 1
    ? (i + j + r) % 5 === 0
      ? 98.3
      : 100
    : Math.min(
        99.6,
        Math.round(
          (84 +
            ((i * 7 + t * 5 + j * 3) % 12) +
            (2 - r) * 1.6 -
            (j ? 2.2 : 0)) *
            10,
        ) / 10,
      );
export const evCases = (i: number) => ({ common: 60, special: 30 + i * 5 });
export const evJudge = (i: number, r: number) =>
  Math.round((86 + ((i * 3 + r) % 9)) * 10) / 10;
export function evRow(k: string, j: number, r: number) {
  const i = fmAgents.findIndex((a) => a[0] === k),
    c = [0, 1, 2].map((t) => evScore(i, j, r, t)),
    s = evScore(i, j, r, 3);
  return {
    i,
    c,
    s,
    cAvg: c.reduce((a, b) => a + b, 0) / 3,
    judge: evJudge(i, r),
    n: evCases(i),
  };
}
export const evPct = (v: number) => (
  <span className={`evScore ${v < 90 ? "low" : ""}`}>{v.toFixed(1)}%</span>
);
export function evPage() {
  evLast = "";
  const chosen = fmAgents.find((x) => x[0] === params()!.get("agent")),
    saved = fmState().saved,
    r = evRound;
  const ks = chosen ? [chosen[0]] : fmAgents.map((a) => a[0]),
    rows0 = ks.map((k) => evRow(k, 0, r));
  const avg = (f: (row: ReturnType<typeof evRow>) => number) =>
    rows0.reduce((a, x) => a + f(x), 0) / rows0.length;
  const cards = [
    ["평가 회차", evRounds[r], "같은 문항 묶음을 다시 실행"],
    [
      "공통 영역 · 기본 테스트",
      avg((x: ReturnType<typeof evRow>) => x.cAvg).toFixed(1) + "%",
      "형식 · 금지 위반 · 근거 3종 평균",
    ],
    [
      "개별 영역 · 특화 테스트",
      avg((x: ReturnType<typeof evRow>) => x.s).toFixed(1) + "%",
      chosen
        ? (evSpecial as Record<string, string[]>)[chosen[0]][0]
        : "에이전트별 특화 문항 평균",
    ],
    [
      "AI 채점 ↔ 사람 채점",
      avg((x: ReturnType<typeof evRow>) => x.judge).toFixed(1) + "%",
      "표본 일치율 · 사람 채점 20문항",
    ],
  ];
  const parts = (
    <div className="evParts">
      <section className="paper">
        <h3>공통 영역 · 기본 테스트</h3>
        <small>
          모든 에이전트가 같은 기준으로 받아요 · 에이전트마다{" "}
          {evCases(0).common}문항
        </small>
        <ul>
          {evCommon.map(([n, d], index) => (
            <li key={index}>
              <b>{n}</b>
              <small>{d}</small>
            </li>
          ))}
        </ul>
      </section>
      <section className="paper">
        <h3>개별 영역 · 특화 테스트</h3>
        <small>에이전트 업무에 맞춘 문항이에요</small>
        <ul>
          {(chosen ? [chosen] : fmAgents).map((a, index) => (
            <li key={index}>
              <b>
                {a[1]} · {a[2]} —{" "}
                {(evSpecial as Record<string, string[]>)[a[0]][0]}
              </b>
              <small>{(evSpecial as Record<string, string[]>)[a[0]][1]}</small>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
  const head = [
    chosen ? "모델 · 추론 강도" : "에이전트",
    ...evCommon.map((x) => x[0]),
    "특화 테스트",
    "문항 수",
    "상세",
  ];
  const tr = (
    label: string,
    sub: string,
    x: ReturnType<typeof evRow>,
    act: React.ReactNode,
  ) => (
    <tr>
      <td>
        <b>{label}</b>
        <small>{sub}</small>
      </td>
      {x.c.map((item, index) => (
        <Fragment key={index}> {evPct(item)}</Fragment>
      ))}
      <td>
        {evPct(x.s)}
        <small>
          {(evSpecial as Record<string, string[]>)[fmAgents[x.i][0]][0]}
        </small>
      </td>
      <td>{x.n.common + x.n.special}</td>
      <td>{act}</td>
    </tr>
  );
  const rows = chosen
    ? [0, 1].map((j, index) => {
        const c = j ? evAlt(chosen[0]) : fmInitial()[chosen[0]],
          x = evRow(chosen[0], j, r);
        return (
          <Fragment key={index}>
            {tr(
              fmDesc(c),
              c.p +
                (fmDesc(c) === fmDesc(saved[chosen[0]])
                  ? " · 현재 설정"
                  : j
                    ? " · 비교 모델"
                    : ""),
              x,

              <button
                className="textlink"
                value={chosen[0]}
                onClick={(e) => dispatch(`evInspect|${j}`, e.currentTarget)}
              >
                실패 문항 보기
              </button>,
            )}
          </Fragment>
        );
      })
    : fmAgents.map(([k, g, n], index) => (
        <Fragment key={index}>
          {tr(
            n,
            g,
            evRow(k, 0, r),
            link(
              "/ops/evaluation?agent=" + k,
              "모델 비교",
              "textlink",
              "arrow-right",
            ),
          )}
        </Fragment>
      ));
  const byRound = [2, 1, 0].map((q, index) => {
    const L = ks.map((k) => evRow(k, 0, q));
    return (
      <tr key={index}>
        <td>{evRounds[q]}</td>
        <td>{(L.reduce((a, x) => a + x.cAvg, 0) / L.length).toFixed(1)}%</td>
        <td>{(L.reduce((a, x) => a + x.s, 0) / L.length).toFixed(1)}%</td>
        <td>{(L.reduce((a, x) => a + x.judge, 0) / L.length).toFixed(1)}%</td>
      </tr>
    );
  });
  return (
    <>
      <p className="evBasis">
        {badge("평가셋 기준", "info")} 같은 문항 묶음을 회차마다 다시 돌려
        점수를 비교해요. 실서비스 응답 시간 · 오류율 · 비용은{" "}
        {link("/ops/metrics", "운영 지표", "textlink", "arrow-right")}에서 봐요.
      </p>
      <div className="fmBar">
        <select
          key={chosen?.[0] ?? ""}
          defaultValue={chosen?.[0] ?? ""}
          aria-label="에이전트 선택"
          onChange={(e) => dispatch("agent", e.currentTarget)}
        >
          <option value="">전체 에이전트</option>
          {fmAgents.map((a, index) => (
            <option key={index} value={a[0]}>
              {a[1]} · {a[2]}
            </option>
          ))}
        </select>
        <span></span>
        {evRounds.map((n, q) => (
          <button
            key={q}
            aria-pressed={q === r}
            onClick={(e) => dispatch(`evRound|${q}`, e.currentTarget)}
          >
            {n.split(" · ")[0]}
          </button>
        ))}
      </div>
      <div className="fmSummary">
        {cards.map(([t, v, s], index) => (
          <section key={index} className="paper">
            <small>{t}</small>
            <strong>{v}</strong>
            <small>{s}</small>
          </section>
        ))}
      </div>
      {parts}
      <div className="evLine">
        <h2>
          {chosen
            ? chosen[1] + " · " + chosen[2] + " · 모델별 비교"
            : "에이전트별 평가"}
        </h2>
        <small>{evRounds[r]} · 같은 문항 기준</small>
      </div>
      <section
        className="paper fmTable"
        style={{ marginTop: "14px" } as React.CSSProperties}
      >
        <div className="tablewrap">
          <table className="data-table">
            <thead>
              <tr>
                {head.map((t, index) => (
                  <th key={index}>{t}</th>
                ))}
              </tr>
            </thead>
            <tbody>{rows}</tbody>
          </table>
        </div>
      </section>
      <details className="fold">
        <summary>회차별 점수와 평가 기준</summary>
        <p>
          점수는 통과한 문항 ÷ 전체 문항이에요. 90% 미만은 강조해요. 평가셋
          문항은 회차마다 같아서 모델 · 프롬프트를 바꾼 효과를 비교할 수 있어요.
          실서비스 기록과 섞지 않아요.
        </p>
        <table className="data-table">
          <thead>
            <tr>
              <th>회차</th>
              <th>공통 영역</th>
              <th>개별 영역</th>
              <th>AI ↔ 사람 채점 일치</th>
            </tr>
          </thead>
          <tbody>{byRound}</tbody>
        </table>
      </details>
    </>
  );
}
export function evInspect(k: string, j: number) {
  const a = fmAgents.find((x) => x[0] === k)!,
    x = evRow(k, +j, evRound),
    c = +j ? evAlt(k) : fmInitial()[k],
    miss = (v: number) => Math.round(((100 - v) / 100) * (x.n.common / 3));
  dialog(
    "실패 문항",

    <div className="stack">
      <small>{evRounds[evRound]} · 합성 데이터 · 문항 원문 없이 번호만</small>
      <h2>
        {a[1]} · {a[2]} · {fmDesc(c)}
      </h2>
      {evCommon.map(([n], t) =>
        info(n, miss(x.c[t]) + "문항 실패 · " + x.c[t].toFixed(1) + "%"),
      )}
      {info(
        (evSpecial as Record<string, string[]>)[k][0],
        Math.round(((100 - x.s) / 100) * x.n.special) +
          "문항 실패 · " +
          x.s.toFixed(1) +
          "%",
      )}
      <p>
        실패 문항 번호는 평가 실행 기록에서 열어요. 같은 문항으로 다시 돌리면
        모델 · 프롬프트 변경 효과를 비교할 수 있어요.
      </p>
    </div>,
  );
}

commands.evRound = (_, [v]) => {
  evRound = Number(v);
  paint();
};
commands.evInspect = (e, [j]) => evInspect(e.value, Number(j));

export function EvaluationPage() {
  return (
    <Screen
      route="evaluation"
      title="AI 평가"
      description="F-080 · 평가셋(테스트) 기준 · 합성 평가 기록"
      action={link("/ops/models", "AI 모델", "secondary", "sliders-horizontal")}
      source={evPage()}
    />
  );
}
