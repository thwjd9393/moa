type ModelConfig = { p: string; m: string; e: string };
type ModelMap = Record<string, ModelConfig>;
type Revision = {
  names: string[];
  before: ModelMap;
  after: ModelMap;
  time: string;
};
import { dispatch } from "../../../Screen";
import {
  db,
  paint,
  isOps,
  key,
  notify,
  dialog,
  badge,
  info,
  params,
  icon,
  pageTitle,
  link,
  esc,
  oxCard,
  commands,
} from "../../../store";
let evLast = "";
import { Screen } from "../../../Screen";

export const fmCatalog = {
  OpenAI: {
    "GPT-4.1 mini": [],
    "GPT-4.1": [],
    "GPT-5 mini": ["low", "medium", "high"],
    "GPT-5": ["low", "medium", "high"],
  },
  Google: {
    "Gemini 3 Flash": ["minimal", "low", "medium", "high"],
    "Gemini 3.1 Flash-Lite": ["minimal", "low", "medium", "high"],
  },
};
export const fmAgents = [
  ["strategy_chair", "전략 회의", "의장", "결론 종합", "GPT-5", "high"],
  [
    "strategy_finance",
    "전략 회의",
    "재무 분석",
    "예산 검토",
    "GPT-5 mini",
    "medium",
  ],
  [
    "mirror_review",
    "거울 리포트",
    "리뷰 분석",
    "고객 의견 분류",
    "Gemini 3.1 Flash-Lite",
    "low",
  ],
  ["mirror_sns", "거울 리포트", "SNS 분석", "댓글·DM 요약", "GPT-4.1 mini", ""],
  [
    "mirror_supervisor",
    "거울 리포트",
    "최종 종합",
    "개선안 도출",
    "GPT-5",
    "high",
  ],
  [
    "inbox_classify",
    "인박스",
    "메시지 분류",
    "문의 유형 판단",
    "Gemini 3 Flash",
    "minimal",
  ],
  [
    "creative_copy",
    "콘텐츠",
    "광고 문구 생성",
    "소재 초안 작성",
    "GPT-4.1",
    "",
  ],
  [
    "monitor_analysis",
    "관제센터",
    "원인 분석",
    "장애 근거 요약",
    "GPT-5 mini",
    "medium",
  ],
  [
    "assistant_router",
    "어시스턴트",
    "요청 분류",
    "업무 경로 선택",
    "GPT-4.1 mini",
    "",
  ],
];
export const fmInitial = () =>
  Object.fromEntries(
    fmAgents.map(([k, , , , m, e]) => [
      k,
      { p: m.startsWith("GPT") ? "OpenAI" : "Google", m, e },
    ]),
  );
export type ModelState = { saved: ModelMap; history: Revision[] };
export const fmState = (): ModelState =>
  (db.fmConfig ??= { saved: fmInitial(), history: [] });
export let fmDraft: ModelMap | null = null,
  fmFilter = "",
  fmTab = 0;
export const fmDiff = () =>
  fmAgents.filter(
    ([k]) => JSON.stringify(fmDraft![k]) !== JSON.stringify(fmState().saved[k]),
  );
export const fmDesc = (c: ModelConfig) => c.m + (c.e ? " · " + c.e : "");
export function fmChange(k: string, f: string, v: string) {
  const c = fmDraft![k];
  if (f !== "p" && f !== "m" && f !== "e") return;
  c[f] = v;
  if (f === "p")
    c.m = Object.keys(
      (fmCatalog as Record<string, Record<string, string[]>>)[c.p],
    )[0];
  if (f !== "e") {
    const list = (fmCatalog as Record<string, Record<string, string[]>>)[c.p][
      c.m
    ];
    c.e = list.includes(c.e) ? c.e : list[0] || "";
  }
  paint();
}
export function fmSelect(
  k: string,
  f: string,
  values: string[],
  v: string,
  title: string,
) {
  return (
    <select
      key={k + f + v}
      defaultValue={v}
      aria-label={title}
      data-k={k}
      data-f={f}
      disabled={Boolean(!values.length ? "disabled" : "")}
      onChange={(e) => dispatch("fmChange", e.currentTarget)}
    >
      {(values.length ? values : ["고정"]).map((x: string, index) => (
        <option key={index}>{x}</option>
      ))}
    </select>
  );
}
export function fmStore() {
  if (!isOps()) return;
  const s = fmState(),
    diff = fmDiff();
  if (!diff.length || !fmDraft) return;
  const item = {
    time: new Date().toLocaleString("ko-KR"),
    before: structuredClone(s.saved),
    after: structuredClone(fmDraft),
    names: diff.map((x) => x[0]),
  };
  s.history.unshift(item);
  s.saved = structuredClone(fmDraft);
  try {
    localStorage.setItem(key, JSON.stringify(db));
  } catch {
    s.saved = item.before;
    s.history.shift();
    return notify("저장하지 못했습니다. 브라우저 저장 공간을 확인하세요.");
  }
  fmTab | 0;
  notify(diff.length + "개 설정을 저장했습니다.");
}
export function fmRestore(i: number) {
  const entry = fmState().history[i];
  entry.names.forEach(
    (k: string) => (fmDraft![k] = structuredClone(entry.before[k])),
  );
  fmTab = 0;
  fmFilter = "";
  paint();
  notify("변경 전 설정을 불러왔어요. 확인 후 저장하세요.");
}
export function fmRun(k: string) {
  const agent = fmAgents.find((a) => a[0] === k)!,
    c = fmState().saved[k];
  dialog(
    "시연 호출 미리보기",

    <div className="stack">
      {badge("외부 API 호출 없음", "info")}
      <h2>
        {agent[1]} · {agent[2]}
      </h2>
      <p>저장된 설정으로 다음 요청을 구성합니다.</p>
      <section className="paper stack">
        {info("에이전트 ID", k)}
        {info("제공사", c.p)}
        {info("모델", c.m)}
        {info("추론 강도", c.e || "별도 설정 없음")}
      </section>
      {fmDiff().some((a) => a[0] === k) ? (
        <p>저장 전 변경 사항은 이 요청에 포함되지 않습니다.</p>
      ) : (
        ""
      )}
    </div>,
  );
}
export function fmPage() {
  const target = fmAgents.find((a) => a[0] === params()!.get("agent"));
  if (target && evLast !== location.hash) {
    fmTab = 0;
    fmFilter = target[1];
    evLast = location.hash;
  }

  const s = fmState();
  fmDraft ??= structuredClone(s.saved);
  const diff = fmDiff(),
    groups = [...new Set(fmAgents.map((a) => a[1]))];
  const rows = fmAgents
    .filter((a) => !fmFilter || a[1] === fmFilter)
    .map((a) => {
      const [k, g, n, desc] = a,
        c = fmDraft![k],
        dirty = diff.includes(a);
      return (
        <tr
          key={k}
          className={dirty ? "fmDirty" : target === a ? "evSelected" : ""}
        >
          <td>{g}</td>
          <td>
            <b>{n}</b>
            <small>{desc}</small>
          </td>
          <td>
            {fmSelect(k, "p", Object.keys(fmCatalog), c.p, n + " 제공사")}
          </td>
          <td>
            {fmSelect(
              k,
              "m",
              Object.keys(
                (fmCatalog as Record<string, Record<string, string[]>>)[c.p],
              ),
              c.m,
              n + " 모델",
            )}
          </td>
          <td>
            {fmSelect(
              k,
              "e",
              (fmCatalog as Record<string, Record<string, string[]>>)[c.p][c.m],
              c.e,
              n + " 추론 강도",
            )}
          </td>
          <td>{dirty ? badge("변경 중", "warn") : "저장됨"}</td>
          <td className="ops-ra">
            <button
              className="textlink"
              value={k}
              onClick={(e) => dispatch("fmRun", e.currentTarget)}
            >
              호출 보기 ↗
            </button>
            <details className="ops-rmore">
              <summary
                aria-label={`${n} 다른 기록 보기`}
                title="다른 기록 보기"
              >
                {icon("ellipsis", 16)}
              </summary>
              <div>
                <a className="evLink" href={`#/ops/prompts?agent=${k}`}>
                  프롬프트 →
                </a>
                <a className="evLink" href={`#/ops/traces?agent=${k}`}>
                  실행 기록 →
                </a>
                <a className="evLink" href={`#/ops/evaluation?agent=${k}`}>
                  평가 보기 →
                </a>
              </div>
            </details>
          </td>
        </tr>
      );
    });
  return (
    <>
      <div className="fmSummary">
        {[
          ["전체 에이전트", fmAgents.length + "개"],
          ...Object.keys(fmCatalog).map((p) => [
            p + " 배정",
            Object.values(s.saved).filter((c) => c.p === p).length + "개",
          ]),
          ["저장 전 변경", diff.length + "건"],
        ].map(([t, v], index) => (
          <section key={index} className="paper">
            <small>{t}</small>
            <strong>{v}</strong>
          </section>
        ))}
      </div>
      <div className="fmBar">
        <button
          aria-pressed={!fmTab}
          onClick={(e) => dispatch("fmTab|0", e.currentTarget)}
        >
          에이전트 설정
        </button>
        <button
          aria-pressed={!!fmTab}
          onClick={(e) => dispatch("fmTab|1", e.currentTarget)}
        >
          변경 이력 · {s.history.length}
        </button>
        <span></span>
        {fmTab ? (
          ""
        ) : (
          <select
            key={fmFilter}
            defaultValue={fmFilter}
            aria-label="업무 필터"
            onChange={(e) => dispatch("fmFilter", e.currentTarget)}
          >
            <option value="">전체 업무</option>
            {groups.map((x, index) => (
              <option key={index}>{x}</option>
            ))}
          </select>
        )}
      </div>
      {fmTab ? (
        <div className="stack">
          {s.history.length ? (
            s.history.map((h: Revision, i: number) => (
              <section key={i} className="paper stack">
                <b>{esc(h.time)} · MOA 운영자</b>
                {h.names.map((k: string, index) => (
                  <p key={index}>
                    {fmAgents
                      .find((x) => x[0] === k)!
                      .slice(1, 3)
                      .join(" / ")}
                    　{fmDesc(h.before[k])} → {fmDesc(h.after[k])}
                  </p>
                ))}
                <button
                  className="secondary"
                  value={i}
                  onClick={(e) => dispatch("fmRestore", e.currentTarget)}
                >
                  변경 전 설정 불러오기
                </button>
              </section>
            ))
          ) : (
            <section className="paper">저장된 변경 이력이 없습니다.</section>
          )}
        </div>
      ) : (
        <section className="paper fmTable">
          <div className="tablewrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>업무</th>
                  <th>에이전트</th>
                  <th>제공사</th>
                  <th>모델</th>
                  <th>추론 강도</th>
                  <th>상태</th>
                  <th>저장 설정</th>
                </tr>
              </thead>
              <tbody>{rows}</tbody>
            </table>
          </div>
        </section>
      )}
      <div className="fmBar fmBottom">
        <small>
          모델과 추론 옵션은 시연 예시입니다. 설정은 이 브라우저에만 저장됩니다.
        </small>
        <span></span>
        <button
          className="secondary"
          disabled={Boolean(diff.length ? "" : "disabled")}
          onClick={(e) => dispatch("fmDraft", e.currentTarget)}
        >
          변경 취소
        </button>
        <button
          className="primary"
          disabled={Boolean(diff.length ? "" : "disabled")}
          onClick={(e) => dispatch("fmStore", e.currentTarget)}
        >
          전체 변경 저장 ({diff.length})
        </button>
      </div>
    </>
  );
}
export function oxConnections() {
  return oxCard(
    "AI 제공사 · 시연",
    Object.keys(fmCatalog).map((p, index) => (
      <div key={index} className="oxLine">
        <b>{p}</b>
        {badge("시연용", "info")}
      </div>
    )),
  );
}

Object.assign(commands, {
  fmChange: (e: HTMLSelectElement | HTMLButtonElement) =>
    e.dataset.k && e.dataset.f && fmChange(e.dataset.k, e.dataset.f, e.value),
  fmRun: (e: HTMLSelectElement | HTMLButtonElement) => fmRun(e.value),
  fmFilter: (e: HTMLSelectElement | HTMLButtonElement) => {
    fmFilter = e.value;
    paint();
  },
  fmTab: (_: unknown, [v]: string[]) => {
    fmTab = Number(v);
    paint();
  },
  fmRestore: (e: HTMLSelectElement | HTMLButtonElement) =>
    fmRestore(Number(e.value)),
  fmDraft: () => {
    fmDraft = null;
    paint();
  },
  fmStore: () => fmStore(),
});

export function ModelsPage() {
  return (
    <>
      <Screen
        route="models"
        title="AI 모델"
        description="업무와 에이전트별로 다음 호출에 사용할 모델을 지정합니다."
        action={link("/ops/evaluation", "AI 평가", "secondary", "chart-column")}
        source={fmPage()}
      />
      <div className="ox">{oxConnections()}</div>
    </>
  );
}
