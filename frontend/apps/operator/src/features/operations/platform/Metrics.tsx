import { Fragment } from "react";
import {
  src,
  db,
  esc,
  badge,
  icon,
  heading,
  tabs,
  ui,
  pageTitle,
  sourceTag,
  link,
  kpis,
  kpi,
  actions,
  paint,
} from "../../../store";
import { Screen } from "../../../Screen";
export const DL = ["5.28", "5.29", "5.30", "5.31", "6.1", "6.2", "6.3"],
  WL = ["4.15", "4.22", "4.29", "5.6", "5.13", "5.20", "5.27"];
export const K = (
  id: string,
  n: string,
  v: string,
  u: string,
  s: number[],
  def: string,
  src: string,
  cyc: string,
  alert: string,
  st = "",
  extra: { lim?: number; sub?: string; week?: number; low?: number } = {},
) => ({ id, n, v, u, s, def, src, cyc, alert, st: st || "정상", ...extra });
type Metric = ReturnType<typeof K>;
export const MT: Record<string, Metric[]> = {
  에이전트: [
    K(
      "KPI-001",
      "어시스턴트 경로 분포",
      "38",
      "%",
      [35, 37, 36, 40, 39, 37, 38],
      "경로별 응답 수 ÷ 전체 응답 수(경로 6종)",
      "EV-006",
      "일",
      "한 경로가 전주 대비 2배 이상(제안)",
      "",
      { sub: "가장 많은 경로 · rag" },
    ),
    K(
      "KPI-002",
      "핸드오프율",
      "4.2",
      "%",
      [3.8, 4.1, 3.9, 4.4, 4.0, 4.6, 4.2],
      "handoff 응답 수 ÷ 전체 응답 수",
      "EV-006",
      "일",
      "전주 대비 2배 이상(제안)",
    ),
    K(
      "KPI-003",
      "거절률",
      "1.9",
      "%",
      [1.2, 1.5, 1.1, 1.4, 1.3, 1.7, 1.9],
      "reject 응답 수 ÷ 전체 응답 수",
      "EV-006",
      "일",
      "전주 대비 2배 이상(제안 · 공격 의심)",
    ),
    K(
      "KPI-004",
      "되묻기 상한 도달률",
      "1.4",
      "%",
      [0.9, 1.8, 0.5, 1.4, 1.0, 2.3, 1.4],
      "되묻기 상한에 닿은 대화 수 ÷ 대화 수",
      "EV-005 · EV-006",
      "일",
      "10% 이상(제안)",
      "",
      { lim: 10, sub: "오늘 3건 ÷ 214건" },
    ),
    K(
      "KPI-005",
      "근거 없음 비율",
      "34",
      "%",
      [18, 21, 19, 24, 27, 31, 34],
      '"근거 없음"으로 끝난 rag 응답 수 ÷ rag 응답 수',
      "EV-006",
      "주",
      "30% 이상(제안 · 지식베이스 보강 신호)",
      "경보",
      { lim: 30, week: 1, sub: "지식베이스 보강이 필요해요" },
    ),
    K(
      "KPI-013",
      "인용 불일치율",
      "0",
      "%",
      [0, 0, 0, 0, 0, 0, 0],
      "원문과 다른 근거 문자열 수 ÷ 인용 수",
      "트레이스 · EV-007",
      "주",
      "0 초과",
      "",
      { week: 1, sub: "수집 성공 · 0건" },
    ),
    K(
      "KPI-014",
      "수치 불일치",
      "0",
      "건",
      [0, 0, 0, 0, 0, 0, 0],
      "AI 문장 속 숫자가 도구 · 코드 값과 다른 건(post_gate 숫자 일치 검사)",
      "EV-007",
      "일",
      "1건 이상",
      "",
      { sub: "수집 성공 · 0건" },
    ),
    K(
      "KPI-016",
      "첫 토큰 지연 p95",
      "1.9",
      "초",
      [1.7, 1.6, 2.1, 1.8, 2.4, 2.0, 1.9],
      "요청 시각부터 첫 토큰까지 p50 · p95",
      "트레이스 · EV-006",
      "시간 · 일",
      "p95 5초 초과(제안)",
      "",
      { lim: 5, sub: "p50 0.7초" },
    ),
    K(
      "KPI-017",
      "응답 완료 지연 p95",
      "8.4",
      "초",
      [7.9, 8.1, 9.6, 8.2, 10.4, 8.8, 8.4],
      "요청부터 응답 완료까지 p95 · 경로별",
      "트레이스 · EV-006",
      "시간 · 일",
      "p95 20초 초과(제안)",
      "",
      { lim: 20, sub: "가장 느린 경로 · compound" },
    ),
    K(
      "KPI-021",
      "그래프 순회 상한 도달",
      "0",
      "건",
      [0, 0, 1, 0, 0, 0, 0],
      "순회 상한에 닿아 멈춘 실행 수",
      "EV-026",
      "실시간",
      "1건 이상",
      "",
      { lim: 1, sub: "최근 7일 1건 · 5.30" },
    ),
    K(
      "KPI-022",
      "AI 호출 오류율",
      "0.9",
      "%",
      [0.4, 0.6, 0.5, 0.3, 0.7, 0.5, 0.9],
      "실패한 LLM 호출 ÷ 전체 호출(제공사 · 모델별)",
      "EV-008",
      "시간",
      "5% 이상 · 15분 지속(제안)",
      "",
      { lim: 5 },
    ),
    K(
      "KPI-023",
      "출구 검사 차단",
      "9",
      "건",
      [7, 10, 6, 8, 11, 9, 9],
      "post_gate에서 막힌 건(개인정보 · 키 · 숨은 지시 · 금지 표현) 종류별",
      "EV-007",
      "일",
      "키 · 토큰 노출 차단 1건 이상 → 즉시",
      "",
      { sub: "키 · 토큰 노출 0건" },
    ),
  ],
  규칙: [
    K(
      "KPI-030",
      "규칙별 적중 건수",
      "428",
      "건",
      [52, 61, 48, 40, 71, 79, 77],
      "규칙 · 버전별로 판정 행이 걸린 건수",
      "EV-009",
      "일",
      "—",
    ),
    K(
      "KPI-031",
      "규칙별 차단 건수",
      "23",
      "건",
      [3, 4, 2, 2, 4, 5, 3],
      "결과가 차단 · 거부인 판정 건수",
      "EV-009",
      "일",
      "전주 대비 3배 이상(제안 · 규칙 오류 의심)",
      "",
      { sub: "전주 21건 · 1.1배" },
    ),
    K(
      "KPI-032",
      "규칙 버전별 차단률",
      "5.4",
      "%",
      [4.9, 4.8, 5.1, 5.0, 5.6, 5.5, 5.4],
      "버전 v의 차단 건 ÷ 버전 v의 판정 건. 직전 버전과 비교",
      "EV-009",
      "버전 변경 후 7일",
      "직전 버전 대비 차단률 2배 이상(제안)",
      "",
      { sub: "검수 결정표 v7 · 직전 v6 4.9% · 1.1배" },
    ),
    K(
      "KPI-037",
      "규칙 판정 오류",
      "0",
      "건",
      [0, 0, 0, 0, 0, 0, 0],
      "입력 누락 · 표 오류로 판정하지 못한 건",
      "EV-009",
      "실시간",
      "1건 이상",
      "",
      { lim: 1, sub: "수집 성공 · 0건" },
    ),
  ],
  관제: [
    K(
      "KPI-042",
      "잘못된 자동 조치",
      "0",
      "건",
      [0, 0, 0, 0, 0, 0, 0],
      '되돌린 자동 조치 중 "오판"으로 표시된 건',
      "EV-012 · EV-018",
      "실시간",
      "1건 이상(목표 0)",
      "",
      { lim: 1, sub: "제안 전용 모드 · 자동 조치 0건" },
    ),
    K(
      "KPI-043",
      "실시간 반영 지연 p95",
      "1.1",
      "초",
      [0.9, 1.0, 1.2, 0.8, 1.3, 1.1, 1.1],
      "채널 실행 성공부터 열린 화면 반영까지 p95",
      "EV-012",
      "시간",
      "p95 2초 초과(PRD 10절)",
      "갱신 실패",
      { lim: 2, sub: "09:00 집계 실패 · 08:00 값" },
    ),
    K(
      "KPI-044",
      "채널 실행 실패율",
      "2.1",
      "%",
      [1.4, 2.0, 1.1, 1.8, 2.6, 2.3, 2.1],
      "실패한 채널 실행 ÷ 채널 실행(채널 · 조치별)",
      "EV-012",
      "시간",
      "10% 이상 · 30분 지속(제안)",
      "",
      { lim: 10 },
    ),
    K(
      "KPI-047",
      "보관 기한 삭제 실패",
      "0",
      "건",
      [0, 0, 0, 0, 0, 0, 0],
      "기한이 지났는데 남은 행 수",
      "EV-027 · DB",
      "일",
      "1건 이상",
      "",
      { lim: 1, sub: "수집 성공 · 0건" },
    ),
    K(
      "KPI-010",
      "답글 초안 금지 표현 포함",
      "0",
      "건",
      [0, 0, 0, 0, 0, 0, 0],
      "post_gate 금지 표현 검출로 폐기된 답글 후보 수",
      "EV-007 · EV-014",
      "일",
      "1건 이상이 내보내짐 → 즉시(목표 0)",
      "",
      { sub: "폐기 2건 · 내보낸 0건" },
    ),
  ],
  비즈니스: [
    K(
      "KPI-050",
      "활성 고객사",
      "2",
      "곳",
      [2, 2, 2, 2, 2, 2, 2],
      "최근 7일 안에 로그인 또는 AI 실행이 있는 고객사 수",
      "EV-001 · EV-008",
      "일",
      "—",
      "",
      { sub: "개설 3곳 중 · 새벽 커피는 가입 전" },
    ),
    K(
      "KPI-053",
      "초대 수락률",
      "67",
      "%",
      [50, 50, 100, 100, 100, 100, 67],
      "가입한 초대 수 ÷ 보낸 초대 수",
      "EV-033 · EV-001",
      "주",
      "—",
      "",
      { week: 1, sub: "보낸 3건 · 가입 2건" },
    ),
    K(
      "KPI-054",
      "메뉴별 사용률",
      "75",
      "%",
      [62, 62, 69, 69, 75, 75, 75],
      "메뉴를 쓴 활성 고객사 수 ÷ 활성 고객사 수",
      "EV-034",
      "주",
      "—",
      "",
      { week: 1, sub: "메뉴 8개 평균 · 메뉴별 막대 참고" },
    ),
    K(
      "KPI-056",
      "오늘 브리핑 채택률",
      "58",
      "%",
      [49, 52, 55, 51, 57, 60, 58],
      "열어 본 할 일 수 ÷ 제시한 할 일 수(최대 3)",
      "EV-024",
      "주",
      "—",
      "",
      { week: 1 },
    ),
    K(
      "KPI-057",
      '거울 리포트 "맞다" 비율',
      "72",
      "%",
      [64, 66, 70, 68, 71, 74, 72],
      '"맞다" 표시 항목 ÷ 확인한 항목',
      "EV-023",
      "리포트마다",
      "50% 미만(제안)",
      "",
      { lim: 50, low: 1 },
    ),
  ],
};
export const SIDE: Record<
  string,
  [string, string, [string, number | null, number?][], string]
> = {
  에이전트: [
    "경로별 응답 비중",
    "KPI-001 · 오늘 · 응답 214건",
    [
      ["rag", 38],
      ["db", 27],
      ["compound", 16],
      ["action", 13],
      ["handoff", 4.2],
      ["reject", 1.9],
    ],
    "%",
  ],
  규칙: [
    "적중이 많은 규칙",
    "KPI-030 · KPI-031 · 최근 7일",
    [
      ["검수 결정표 v7", 351, 11],
      ["답글 조치 경로", 42, 6],
      ["조치 권한 3등급", 19, 4],
      ["폭주 방지 규칙", 16, 2],
    ],
    "건",
  ],
  관제: [
    "채널별 실행 실패율",
    "KPI-044 · 최근 7일",
    [
      ["인스타그램", 2.6],
      ["유튜브", 0.8],
      ["페이스북", null],
    ],
    "%",
  ],
  비즈니스: [
    "메뉴별 사용률",
    "KPI-054 · 활성 고객사 2곳 기준",
    [
      ["오늘 브리핑", 100],
      ["승인 대기열", 100],
      ["통합 인박스", 100],
      ["콘텐츠", 100],
      ["관제센터", 50],
      ["전략 회의", 50],
      ["성과", 50],
      ["브랜드 거울 리포트", 50],
    ],
    "%",
  ],
};
export const ROUTE = {
  rag: "문서 근거로 답함",
  db: "고객사 데이터 조회",
  compound: "조회 · 문서 · 규칙 함께",
  action: "외부 조치 요청 접수",
  handoff: "사람에게 넘김",
  reject: "금지 요청 거절",
};
export const nfv = (v: string, u: string) =>
  v === "" ? "—" : v + (u === "%" ? "%" : u);
export const stv = (k: Metric) =>
  k.st === "경보"
    ? "danger"
    : k.st === "갱신 실패"
      ? "warn"
      : k.st === "데이터 없음"
        ? "muted"
        : "ok";
export const mspark = (k: Metric) => {
  if (!k.s.length) return <span className="ops-nodata">집계 전</span>;
  const mx = Math.max(...k.s, k.lim && !k.low ? 0 : 0, 1e-9);
  return (
    <span
      className="ops-spark wide"
      role="img"
      aria-label={`${esc(k.n)} 추세 ${k.s.join(", ")}`}
    >
      {k.s.map((v, i) => (
        <i
          key={i}
          className={`${v ? "on" : ""} ${i === k.s.length - 1 ? "now" : ""}`}
          style={
            {
              height: `${mx ? Math.max(3, (v / mx) * 30) : 3}px`,
            } as React.CSSProperties
          }
        ></i>
      ))}
    </span>
  );
};
export function mLine(k: Metric) {
  const L = k.week ? WL : DL,
    vals = k.s,
    W = 640,
    H = 210,
    top = Math.max(...vals, k.lim || 0) * 1.18 || 1,
    x = (i: number) => 48 + (i * (W - 72)) / (vals.length - 1),
    y = (v: number) => H - 28 - (v / top) * (H - 50),
    p = vals.map((v, i) => x(i) + "," + y(v)).join(" "),
    f = (v: number) => (v % 1 ? v.toFixed(1) : v.toLocaleString("ko-KR"));
  return (
    <svg
      className="op-line ops-line"
      viewBox={`0 0 ${W} ${H}`}
      role="img"
      aria-label={`${esc(k.n)} ${vals.map((v, i) => L[i] + " " + f(v) + k.u).join(", ")}`}
    >
      {[0, 0.5, 1].map((t, index) => (
        <line
          key={index}
          x1="48"
          x2={W - 24}
          y1={y((top / 1.18) * t)}
          y2={y((top / 1.18) * t)}
        />
      ))}
      <polygon points={`${x(0)},${y(0)} ${p} ${x(vals.length - 1)},${y(0)}`} />
      <polyline points={p} />
      {k.lim ? (
        <>
          <line
            className="lim"
            x1="48"
            x2={W - 24}
            y1={y(k.lim)}
            y2={y(k.lim)}
          />
          <text x="52" y={y(k.lim) - 6}>
            경보 기준 {f(k.lim)}
            {k.u === "%" ? "%" : k.u}
            {k.low ? " 미만" : ""}
          </text>
        </>
      ) : (
        ""
      )}
      {vals.map((v, i) => (
        <Fragment key={i}>
          <>
            <circle cx={x(i)} cy={y(v)} r={i === vals.length - 1 ? 5 : 3.5} />
            <text x={x(i)} y={H - 8} textAnchor="middle">
              {L[i]}
            </text>
            <text className="v" x={x(i)} y={y(v) - 10} textAnchor="middle">
              {f(v)}
            </text>
          </>
        </Fragment>
      ))}
    </svg>
  );
}
export const card = (k: Metric, sel: boolean) => (
  <button
    className={`ops-kc ${sel ? "on" : ""} st-${stv(k)}`}
    data-action="opsK"
    data-v={k.id}
    aria-pressed={sel}
    onClick={(e) => {
      e.preventDefault();
      actions["opsK"]?.(k.id, e.currentTarget);
    }}
  >
    <span className="ops-kh">
      <small>{k.id}</small>
      {badge(k.st, stv(k))}
    </span>
    <b className="ops-kn">{esc(k.n)}</b>
    <span className="ops-kv">
      <strong>{nfv(k.v, k.u)}</strong>
      {mspark(k)}
    </span>
    <small className="ops-ks">
      {esc(k.sub || "집계 " + k.cyc + " · 09:00")}
    </small>
  </button>
);
export function feat(k: Metric) {
  const body =
    k.st === "데이터 없음" ? (
      <div className="ops-empty">
        {icon("chart-column", 22)}
        <b>데이터 없음</b>
        <small>아직 집계 전이에요. 수집에 성공한 0건과 다르게 표시해요.</small>
      </div>
    ) : (
      <>
        {k.st === "갱신 실패" ? (
          <p className="ops-fail">
            {icon("triangle-alert", 15)}09:00 집계를 가져오지 못했어요. 08:00
            값을 보여 주고 나머지 지표는 계속 집계해요.
          </p>
        ) : (
          ""
        )}
        {mLine(k)}
      </>
    );
  return (
    <section className="paper stack ops-feat2">
      {heading(
        k.n,

        <span className="ops-hint">
          {badge(k.st, stv(k))}
          <small>{k.id}</small>
        </span>,
      )}
      <div className="ops-big">
        <strong>{nfv(k.v, k.u)}</strong>
        <span>{esc(k.sub || "")}</span>
      </div>
      {/p95/.test(k.n) ? (
        <p className="ops-term">
          {icon("circle-help", 14)}p95는 100건 중 95건이 이 시간 안에 끝났다는
          뜻이에요. 느린 5건만 빼고 본 값이에요.
        </p>
      ) : (
        ""
      )}
      {body}
      <dl className="ops-def">
        <div>
          <dt>산식</dt>
          <dd>{esc(k.def)}</dd>
        </div>
        <div>
          <dt>단위 · 주기</dt>
          <dd>
            {k.u} · {k.cyc}
          </dd>
        </div>
        <div>
          <dt>출처</dt>
          <dd>{k.src}</dd>
        </div>
        <div>
          <dt>경보 기준</dt>
          <dd>{esc(k.alert)}</dd>
        </div>
        <div>
          <dt>집계 시각</dt>
          <dd>
            {k.st === "갱신 실패"
              ? "08:00 (09:00 갱신 실패)"
              : k.st === "데이터 없음"
                ? "—"
                : "6. 3. 09:00"}
          </dd>
        </div>
      </dl>
    </section>
  );
}
export function side(tab: string) {
  const [t, sub, rows, u] = SIDE[tab],
    mx = Math.max(...rows.map((r) => r[1] || 0), 1);
  return (
    <section className="paper stack">
      {heading(
        t,

        <small>{sub}</small>,
      )}
      <div className="ops-sb">
        {rows.map((r, index) => (
          <div key={index}>
            <span>
              {esc(r[0])}
              {(ROUTE as Record<string, string>)[r[0]] ? (
                <small className="ops-rt">
                  {(ROUTE as Record<string, string>)[r[0]]}
                </small>
              ) : (
                ""
              )}
            </span>
            {r[1] == null ? (
              <>
                <span className="ops-mut">미연결</span>
                <b>—</b>
              </>
            ) : (
              <>
                <span className="cc-bar">
                  <i
                    style={
                      {
                        width: `${(r[1] / mx) * 100}%`,
                      } as React.CSSProperties
                    }
                  ></i>
                  {r[2] != null ? (
                    <i
                      className="blk"
                      style={
                        {
                          width: `${(r[2] / mx) * 100}%`,
                        } as React.CSSProperties
                      }
                    ></i>
                  ) : (
                    ""
                  )}
                </span>
                <b>
                  {r[1].toLocaleString("ko-KR")}
                  {u}
                  {r[2] != null ? <small> · 차단 {r[2]}</small> : ""}
                </b>
              </>
            )}
          </div>
        ))}
      </div>
      <small className="ops-note">
        {icon("lock", 13)}고객사 콘텐츠 원문 없이 집계 값만 모아요.
      </small>
    </section>
  );
}

function body() {
  const tabs = Object.keys(MT),
    tab = MT[ui.filter.ops] ? ui.filter.ops : "에이전트",
    L = MT[tab],
    sel =
      L.find((k) => k.id === ui.filter.opsK) ||
      L.find((k) => k.st !== "정상") ||
      L[0];
  const all = tabs.flatMap((t) => MT[t]),
    cnt = (s: string) => all.filter((k) => k.st === s).length;
  return (
    <>
      <p className="evBasis">
        {badge("실트래픽 기준", "info")} 실제 서비스 호출로 집계해요. 평가셋으로
        돌린 점수는{" "}
        {link("/ops/evaluation", "AI 평가", "textlink", "arrow-right")}에서
        봐요.
      </p>
      {kpis([
        kpi("ok", "지표", all.length + "개", "4개 탭 · 정보구조도 2.4 배치"),
        kpi(
          cnt("경보") ? "danger" : "ok",
          "경보",
          cnt("경보") + "건",
          all
            .filter((k) => k.st === "경보")
            .map((k) => k.n)
            .join(" · ") || "없음",
        ),
        kpi(
          cnt("갱신 실패") ? "warn" : "ok",
          "갱신 실패",
          cnt("갱신 실패") + "건",
          all
            .filter((k) => k.st === "갱신 실패")
            .map((k) => k.n)
            .join(" · ") || "없음",
        ),
        kpi(
          "ink",
          "데이터 없음",
          cnt("데이터 없음") + "건",
          all
            .filter((k) => k.st === "데이터 없음")
            .map((k) => k.n)
            .join(" · ") || "없음",
        ),
      ])}
      <div className="ops-tabs" role="tablist">
        {tabs.map((t, index) => {
          const n = MT[t].filter((k: Metric) => k.st !== "정상").length;
          return (
            <button
              key={index}
              role="tab"
              aria-selected={t === tab}
              className={t === tab ? "on" : ""}
              data-action="filter"
              data-v={`ops|${t}`}
              onClick={(e) => {
                e.preventDefault();
                actions["filter"]?.(`ops|${t}`, e.currentTarget);
              }}
            >
              {t}
              <em>{MT[t].length}</em>
              {n ? (
                <i
                  className={`dot ${MT[t].some((k) => k.st === "경보") ? "danger" : "warn"}`}
                ></i>
              ) : (
                ""
              )}
            </button>
          );
        })}
      </div>
      <div className="ops-legend ops-stl">
        {[
          ["ok", "정상", "기준 안"],
          ["danger", "경보", "기준을 넘었어요"],
          ["warn", "갱신 실패", "이번 집계를 못 가져왔어요 · 직전 값"],
          ["muted", "데이터 없음", "아직 집계 전 · 0건과 달라요"],
        ].map(([v, t, d], index) => (
          <span key={index}>
            {badge(t, v)}
            <small>{d}</small>
          </span>
        ))}
      </div>
      <div className="split ops-mid ops-mtop">
        {feat(sel)}
        {side(tab)}
      </div>
      <section className="paper stack">
        {heading(
          tab + " 지표 " + L.length + "개",

          <small>카드를 누르면 위에 추세와 정의가 나와요</small>,
        )}
        <div className="ops-kgrid">
          {L.map((k) => (
            <Fragment key={k.id}> {card(k, k === sel)}</Fragment>
          ))}
        </div>
      </section>
    </>
  );
}
actions.opsK = (id) => {
  ui.filter.opsK = id;
  paint();
};

export function MetricsPage() {
  return (
    <Screen
      route="metrics"
      title="운영 지표"
      description="P-08 운영지표정의서 · 실서비스 호출(실트래픽) 기준 · 합성 데이터"
      action={sourceTag()}
      source={body()}
    />
  );
}
