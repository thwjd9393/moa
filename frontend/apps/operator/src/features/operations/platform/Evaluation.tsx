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
import { Screen, Template } from "../../../Template";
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
export const evAlt = (k: any) => {
  const c = fmInitial()[k];
  return c.p === "Google"
    ? { p: "OpenAI", m: "GPT-4.1 mini", e: "" }
    : { p: "Google", m: "Gemini 3 Flash", e: "low" };
};
/* 합성 점수 · i 에이전트 순번 · j 0 현재 설정 1 비교 모델 · r 회차(0 최신) · t 0~2 공통 3 특화 */
export const evScore = (i: any, j: any, r: any, t: any) =>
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
export const evCases = (i: any) => ({ common: 60, special: 30 + i * 5 });
export const evJudge = (i: any, r: any) =>
  Math.round((86 + ((i * 3 + r) % 9)) * 10) / 10;
export function evRow(k: any, j: any, r: any) {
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
export const evPct = (v: any) =>
  '<span class="evScore ' +
  (v < 90 ? "low" : "") +
  '">' +
  v.toFixed(1) +
  "%</span>";
export function evPage() {
  evLast = "";
  const chosen = fmAgents.find((x) => x[0] === params()!.get("agent")),
    saved = fmState().saved,
    r = evRound;
  const ks = chosen ? [chosen[0]] : fmAgents.map((a) => a[0]),
    rows0 = ks.map((k) => evRow(k, 0, r));
  const avg = (f: any) => rows0.reduce((a, x) => a + f(x), 0) / rows0.length;
  const cards = [
    ["평가 회차", evRounds[r], "같은 문항 묶음을 다시 실행"],
    [
      "공통 영역 · 기본 테스트",
      avg((x: any) => x.cAvg).toFixed(1) + "%",
      "형식 · 금지 위반 · 근거 3종 평균",
    ],
    [
      "개별 영역 · 특화 테스트",
      avg((x: any) => x.s).toFixed(1) + "%",
      chosen
        ? (evSpecial as Record<string, any>)[chosen[0]][0]
        : "에이전트별 특화 문항 평균",
    ],
    [
      "AI 채점 ↔ 사람 채점",
      avg((x: any) => x.judge).toFixed(1) + "%",
      "표본 일치율 · 사람 채점 20문항",
    ],
  ];
  const parts = `<div class="evParts"><section class="paper"><h3>공통 영역 · 기본 테스트</h3><small>모든 에이전트가 같은 기준으로 받아요 · 에이전트마다 ${evCases(0).common}문항</small><ul>${evCommon.map(([n, d]) => "<li><b>" + n + "</b><small>" + d + "</small></li>").join("")}</ul></section><section class="paper"><h3>개별 영역 · 특화 테스트</h3><small>에이전트 업무에 맞춘 문항이에요</small><ul>${(chosen ? [chosen] : fmAgents).map((a) => "<li><b>" + a[1] + " · " + a[2] + " — " + (evSpecial as Record<string, any>)[a[0]][0] + "</b><small>" + (evSpecial as Record<string, any>)[a[0]][1] + "</small></li>").join("")}</ul></section></div>`;
  const head = [
    chosen ? "모델 · 추론 강도" : "에이전트",
    ...evCommon.map((x) => x[0]),
    "특화 테스트",
    "문항 수",
    "상세",
  ];
  const tr = (label: any, sub: any, x: any, act: any) =>
    "<tr><td><b>" +
    label +
    "</b><small>" +
    sub +
    "</small></td>" +
    x.c.map(evPct).join("") +
    "<td>" +
    evPct(x.s) +
    "<small>" +
    (evSpecial as Record<string, any>)[fmAgents[x.i][0]][0] +
    "</small></td><td>" +
    (x.n.common + x.n.special) +
    "</td><td>" +
    act +
    "</td></tr>";
  const rows = chosen
    ? [0, 1]
        .map((j) => {
          const c = j ? evAlt(chosen[0]) : fmInitial()[chosen[0]],
            x = evRow(chosen[0], j, r);
          return tr(
            fmDesc(c),
            c.p +
              (fmDesc(c) === fmDesc(saved[chosen[0]])
                ? " · 현재 설정"
                : j
                  ? " · 비교 모델"
                  : ""),
            x,
            '<button class="textlink" value="' +
              chosen[0] +
              '" data-click="evInspect|' +
              j +
              '">실패 문항 보기</button>',
          );
        })
        .join("")
    : fmAgents
        .map(([k, g, n]) =>
          tr(
            n,
            g,
            evRow(k, 0, r),
            link(
              "/ops/evaluation?agent=" + k,
              "모델 비교",
              "textlink",
              "arrow-right",
            ),
          ),
        )
        .join("");
  const byRound = [2, 1, 0]
    .map((q) => {
      const L = ks.map((k) => evRow(k, 0, q));
      return (
        "<tr><td>" +
        evRounds[q] +
        "</td><td>" +
        (L.reduce((a, x) => a + x.cAvg, 0) / L.length).toFixed(1) +
        "%</td><td>" +
        (L.reduce((a, x) => a + x.s, 0) / L.length).toFixed(1) +
        "%</td><td>" +
        (L.reduce((a, x) => a + x.judge, 0) / L.length).toFixed(1) +
        "%</td></tr>"
      );
    })
    .join("");
  return (
    "" +
    `
 <p class="evBasis">${badge("평가셋 기준", "info")} 같은 문항 묶음을 회차마다 다시 돌려 점수를 비교해요. 실서비스 응답 시간 · 오류율 · 비용은 ${link("/ops/metrics", "운영 지표", "textlink", "arrow-right")}에서 봐요.</p>
 <div class="fmBar"><select aria-label="에이전트 선택" data-change="agent"><option value="">전체 에이전트</option>${fmAgents.map((a) => '<option value="' + a[0] + '" ' + (a === chosen ? "selected" : "") + ">" + a[1] + " · " + a[2] + "</option>").join("")}</select><span></span>${evRounds.map((n, q) => '<button aria-pressed="' + (q === r) + '" data-click="evRound|' + q + '">' + n.split(" · ")[0] + "</button>").join("")}</div>
 <div class="fmSummary">${cards.map(([t, v, s]) => '<section class="paper"><small>' + t + "</small><strong>" + v + "</strong><small>" + s + "</small></section>").join("")}</div>
 ${parts}
 <div class="evLine"><h2>${chosen ? chosen[1] + " · " + chosen[2] + " · 모델별 비교" : "에이전트별 평가"}</h2><small>${evRounds[r]} · 같은 문항 기준</small></div>
 <section class="paper fmTable" style="margin-top:14px"><div class="tablewrap"><table class="data-table"><thead><tr>${head.map((t) => "<th>" + t + "</th>").join("")}</tr></thead><tbody>${rows}</tbody></table></div></section>
 <details class="fold"><summary>회차별 점수와 평가 기준</summary><p>점수는 통과한 문항 ÷ 전체 문항이에요. 90% 미만은 강조해요. 평가셋 문항은 회차마다 같아서 모델 · 프롬프트를 바꾼 효과를 비교할 수 있어요. 실서비스 기록과 섞지 않아요.</p><table class="data-table"><thead><tr><th>회차</th><th>공통 영역</th><th>개별 영역</th><th>AI ↔ 사람 채점 일치</th></tr></thead><tbody>${byRound}</tbody></table></details>`
  );
}
export function evInspect(k: any, j: any) {
  const a = fmAgents.find((x) => x[0] === k)!,
    x = evRow(k, +j, evRound),
    c = +j ? evAlt(k) : fmInitial()[k],
    miss = (v: any) => Math.round(((100 - v) / 100) * (x.n.common / 3));
  dialog(
    "실패 문항",
    '<div class="stack"><small>' +
      evRounds[evRound] +
      " · 합성 데이터 · 문항 원문 없이 번호만</small><h2>" +
      a[1] +
      " · " +
      a[2] +
      " · " +
      fmDesc(c) +
      "</h2>" +
      evCommon
        .map(([n], t) =>
          info(n, miss(x.c[t]) + "문항 실패 · " + x.c[t].toFixed(1) + "%"),
        )
        .join("") +
      info(
        (evSpecial as Record<string, any>)[k][0],
        Math.round(((100 - x.s) / 100) * x.n.special) +
          "문항 실패 · " +
          x.s.toFixed(1) +
          "%",
      ) +
      "<p>실패 문항 번호는 평가 실행 기록에서 열어요. 같은 문항으로 다시 돌리면 모델 · 프롬프트 변경 효과를 비교할 수 있어요.</p></div>",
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
