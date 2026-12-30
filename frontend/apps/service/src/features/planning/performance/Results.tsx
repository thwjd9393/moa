import { useState } from "react";
import { Badge, Button } from "../../../ui";
import { Settings14, Sparkles16 } from "../../../Icons";
import {
  allChannels,
  channels,
  comparing,
  count,
  dailyData,
  finance,
  fmt,
  percent,
  previousProduct,
  slices,
  spanName,
  sum,
  unit,
  verdict,
} from "./mock";
import type { Campaign, Daily, Span, TrendKey } from "./types";
import { Meter } from "./Meter";
import type { Calculation } from "./api";

function Range({
  c,
  span,
  set,
}: {
  c: Campaign;
  span: Span;
  set: (s: Span) => void;
}) {
  return (
    <select
      aria-label="실적 범위"
      value={span}
      onChange={(e) => set(e.target.value as Span)}
    >
      <option value="all">캠페인 누적</option>
      {c.slices.map((s) => (
        <option key={s.week} value={s.week}>
          {spanName(c, s.week)}
          {c.status === "진행 중" ? " 현재까지" : ""}
        </option>
      ))}
    </select>
  );
}
function Money({ data }: { data: NonNullable<ReturnType<typeof finance>> }) {
  return (
    <div className="pf-finance">
      {[
        ["광고 기여 매출", fmt(data.revenue) + "만 원"],
        ["구매 전환율", data.cvr],
        ["광고비", fmt(data.cost) + "만 원"],
        ["ROAS", data.roas],
      ].map(([name, v]) => (
        <div key={name}>
          <small>{name}</small>
          <b>{v}</b>
        </div>
      ))}
    </div>
  );
}

const names = {
  orders: "주문 건수",
  visits: "방문 세션",
  buyers: "구매 발생 세션",
  cvr: "구매 전환율",
};
function values(ds: Daily, key: TrendKey) {
  return key === "cvr"
    ? ds.buyers.map((n, i) => (100 * n) / ds.visits[i])
    : ds[key];
}
function Trend({
  now,
  prev,
  first,
}: {
  now: Daily;
  prev?: Daily;
  first: boolean;
}) {
  const [key, setKey] = useState<TrendKey>("orders");
  const a = values(now, key),
    b = prev && values(prev, key);
  const max = Math.max(...a, ...(b ?? []), 1);
  const top = Math.ceil(max / 4) * 4;
  const x = (i: number) => 50 + i * 103,
    y = (n: number) => 184 - (164 * n) / top;
  const points = (arr: number[]) =>
    arr.map((n, i) => x(i) + "," + y(n)).join(" ");
  const label = (v: number) => fmt(v) + (key === "cvr" ? "%" : "");
  const start = first ? 18 : 25;
  return (
    <article className="service-panel">
      <div className="pf-between">
        <h2>실적 추이</h2>
        <select
          aria-label="추이 지표"
          value={key}
          onChange={(e) => setKey(e.target.value as TrendKey)}
        >
          {Object.entries(names).map(([k, n]) => (
            <option key={k} value={k}>
              {n}
            </option>
          ))}
        </select>
      </div>
      <div className="pf-line pf-legend">
        <span>
          ━　5.{start}–{start + 6}
        </span>
        {b ? (
          <span>┄　5.18–24</span>
        ) : (
          <small>비교 가능한 직전 주 자료가 없어요.</small>
        )}
      </div>
      <svg
        className="pf-plot"
        viewBox="0 0 712 220"
        role="img"
        aria-label={
          names[key] + " 일별 추이. 아래 표에서 수치를 확인할 수 있어요."
        }
      >
        {[0, 1, 2, 3, 4].map((i) => (
          <g key={i}>
            <line
              x1="48"
              x2="684"
              y1={y((top * i) / 4)}
              y2={y((top * i) / 4)}
              stroke="var(--line)"
            />
            <text x="38" y={y((top * i) / 4) + 4} textAnchor="end">
              {label((top * i) / 4)}
            </text>
          </g>
        ))}
        {b && (
          <polyline
            points={points(b)}
            stroke="var(--sub)"
            strokeDasharray="7 6"
            strokeWidth="2.5"
            fill="none"
          />
        )}
        <polyline
          points={points(a)}
          fill="none"
          stroke="var(--chart)"
          strokeWidth="3"
          strokeLinejoin="round"
        />
        {a.map((n, i) => (
          <g key={i}>
            <text x={x(i)} y="210" textAnchor="middle">
              5.{start + i}
            </text>
            <circle
              cx={x(i)}
              cy={y(n)}
              r="4"
              fill="var(--surface)"
              stroke="var(--chart)"
              strokeWidth="3"
            >
              <title>
                5.{start + i} · {label(n)}
              </title>
            </circle>
          </g>
        ))}
      </svg>
      <details>
        <summary>일별 수치 보기</summary>
        <table>
          <thead>
            <tr>
              <th>날짜</th>
              <th>{names[key]}</th>
              {b && <th>직전 주 같은 요일</th>}
            </tr>
          </thead>
          <tbody>
            {a.map((n, i) => (
              <tr key={i}>
                <td>5.{start + i}</td>
                <td>{label(n)}</td>
                {b && <td>{label(b[i])}</td>}
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </article>
  );
}

function Breakdown({ c, span, ch }: { c: Campaign; span: Span; ch: string }) {
  const inScope = channels(c).filter((k) => ch === allChannels || ch === k);
  const total = count(c, span, ch);
  return (
    <div className="pf-bars">
      {inScope.map((k) => {
        const n = count(c, span, k);
        return (
          <div key={k}>
            <span>{k}</span>
            <Meter value={n} total={total || 1} />
            <b>
              {fmt(n)}
              {unit(c)}
            </b>
          </div>
        );
      })}
    </div>
  );
}

type DetailProps = {
  c: Campaign;
  span: Span;
  setSpan: (value: Span) => void;
  fromHome: boolean;
  channelParam: string | null;
  focus: string;
  openFocus: () => void;
  calculation: Calculation | null;
  calcError: boolean;
};
export function Detail({
  c,
  span,
  setSpan,
  fromHome,
  channelParam,
  focus,
  openFocus,
  calculation,
  calcError,
}: DetailProps) {
  const [ch, setCh] = useState(
    channelParam && channels(c).includes(channelParam)
      ? channelParam
      : allChannels,
  );
  const total = calculation?.goal.cumulative ?? count(c);
  const pct =
    calculation?.goal.achievement_pct != null
      ? fmt(calculation.goal.achievement_pct) + "%"
      : percent(total, c.target);
  const u = unit(c);
  const current = calculation?.current;
  const previous = calculation?.previous;
  const amount =
    c.metric === "구매"
      ? current?.orders
      : c.metric === "방문"
        ? current?.sessions
        : current?.leads;
  const n =
    ch !== allChannels
      ? count(c, span, ch)
      : span === "all"
        ? total
        : (amount ?? count(c, span, ch));
  const eligible = comparing(c, span, ch);
  const h05 = calculation?.observations.find((o) => o.rule === "H05");
  const compare = eligible && h05?.status === "matched";
  const canReset = !eligible && comparing(c, "all", allChannels);
  const reason =
    c.metric !== "구매"
      ? "이 캠페인은 " +
        c.metric +
        " 실적만 있어 방문과 구매 전환율을 함께 비교할 수 없어요."
      : ch !== allChannels
        ? "채널별 방문과 구매 발생 세션이 없어 전체 채널에서만 비교할 수 있어요."
        : span === "2026-W21"
          ? "캠페인의 첫 주라 비교할 직전 주가 없어요."
          : c.slices.some((s) => "id" in s)
            ? "수정한 주문 실적에 맞는 방문과 구매 발생 세션 자료가 필요해요."
            : !eligible
              ? "두 주의 방문과 구매 발생 세션이 필요해요."
              : calcError
                ? "주간 비교 결과를 불러오지 못했어요. 잠시 후 새로고침해 주세요."
                : !calculation
                  ? "두 주의 실적을 비교하고 있어요."
                  : h05?.status === "not_matched"
                    ? "방문 증가와 구매 전환율 하락이 함께 나타나지 않았어요."
                    : "두 주의 자료가 충분하지 않아 비교를 보류했어요.";
  const delta = calculation?.changes.purchase_cvr_pct.delta;
  const cell = (x?: number | null, suffix = "") =>
    x == null ? "—" : fmt(x) + suffix;
  const diff = (now?: number | null, prior?: number | null) =>
    now == null || prior == null
      ? "—"
      : (now > prior ? "+" : "") + fmt(now - prior);
  const money = finance(c, span, ch);
  const row = slices(c, span)[0];
  const now = dailyData(c, row, ch);
  const prev = eligible ? dailyData(c, c.slices[1], ch) : undefined;
  const before =
    ch === allChannels
      ? sum(Object.values(previousProduct))
      : previousProduct[ch];
  const third =
    focus === "구매 전환율"
      ? [
          "구매 전환율",
          "방문 100세션당 구매 발생 세션이 5개에서 3.5개로 줄었어요",
          "구매가 발생한 세션을 방문 세션으로 나눠요. 주문 건수와 구분해요.",
        ]
      : focus === "방문 세션"
        ? [
            "방문 세션",
            "지난주보다 1,000세션 늘었어요",
            "같은 요일을 기준으로 방문이 많이 늘어난 날을 확인해 보세요.",
          ]
        : [
            "광고 효율",
            "광고 기여 매출은 20% 늘고 ROAS는 100%p 낮아졌어요",
            "광고비 100만 → 150만 원 · 광고 기여 매출 500만 → 600만 원 · ROAS 500% → 400%",
          ];
  return (
    <>
      <div className="pf-between">
        <a href={fromHome ? "#/home" : "#/performance"}>
          ← {fromHome ? "오늘 브리핑" : "성과 현황"}
        </a>
        <a
          className="pf-outline"
          href={"#/performance/report/" + c.id + "?week=" + span}
        >
          전체 채널 보고서 →
        </a>
      </div>
      <div className="pf-between">
        <div className="pf-line">
          <h2>{c.name}</h2>
          <Badge tone={c.status === "진행 중" ? "success" : "neutral"}>
            {c.status}
          </Badge>
        </div>
        <small>
          운영 기간　2026. {c.start} – {c.end}
        </small>
      </div>
      <article className="service-panel pf-goal">
        <div className="pf-between">
          <h3>{c.metric} 목표 달성률</h3>
          <small>
            {c.status === "진행 중" ? "6. 3. 집계 기준" : "종료일 기준"} · 전체
            채널 누적
          </small>
        </div>
        <div className="pf-between">
          <strong>{pct}</strong>
          <span>
            <b>{fmt(total)}</b> / {fmt(c.target)}
            {u}
          </span>
        </div>
        <Meter value={total} total={c.target} />
        <div className="pf-between">
          <b>{verdict(c)}</b>
          <small>기간·채널 필터와 무관한 누적 실적</small>
        </div>
      </article>
      <div className="pf-line pf-filter">
        <b>실적 범위</b>
        <Range c={c} span={span} set={setSpan} />
        <select
          aria-label="실적 채널"
          value={ch}
          onChange={(e) => setCh(e.target.value)}
        >
          {[allChannels, ...channels(c)].map((k) => (
            <option key={k}>{k}</option>
          ))}
        </select>
        <span className="pf-right">
          선택 실적　
          <b>
            {fmt(n)}
            {u}
          </b>
        </span>
      </div>
      <article className="service-panel pf-analysis">
        <div className="pf-between">
          <h2>
            <Sparkles16 /> AI 핵심 분석
          </h2>
          <button onClick={openFocus}>
            <Settings14 /> 내 분석 기준
          </button>
        </div>
        <small>
          {focus}　·　
          {compare
            ? "주간 비교　5.18–24 → 5.25–31"
            : spanName(c, span) + " · " + ch}
          　·　시연용 분석
        </small>
        <details>
          <summary>
            <b>캠페인 목표</b>
            {c.metric} 목표의 {pct}를 채웠어요
          </summary>
          <p>
            {spanName(c, "all")} 전체 채널 {fmt(total)}
            {u} ÷ 목표 {fmt(c.target)}
            {u} · {verdict(c)}
          </p>
        </details>
        {compare ? (
          <>
            <details open>
              <summary>
                <b>복합 현상</b>방문은 {cell(previous?.sessions)}에서{" "}
                {cell(current?.sessions)}세션으로 늘고 구매 전환율은{" "}
                {cell(delta == null ? null : Math.abs(delta), "%p")} 낮아졌어요
              </summary>
              <table>
                <thead>
                  <tr>
                    <th>지표</th>
                    <th>5.18–24</th>
                    <th>5.25–31</th>
                    <th>변화</th>
                  </tr>
                </thead>
                <tbody>
                  {[
                    [
                      "방문 세션",
                      cell(previous?.sessions),
                      cell(current?.sessions),
                      diff(current?.sessions, previous?.sessions),
                    ],
                    [
                      "구매 발생 세션",
                      cell(previous?.purchase_sessions),
                      cell(current?.purchase_sessions),
                      diff(
                        current?.purchase_sessions,
                        previous?.purchase_sessions,
                      ),
                    ],
                    [
                      "구매 전환율",
                      cell(previous?.purchase_cvr_pct, "%"),
                      cell(current?.purchase_cvr_pct, "%"),
                      cell(delta, "%p"),
                    ],
                  ].map((r) => (
                    <tr key={r[0]}>
                      {r.map((v, i) => (
                        <td key={i}>{v}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
              <p>
                <b>다음 점검</b>　{c.next}
              </p>
            </details>
            <details>
              <summary>
                <b>{third[0]}</b>
                {third[1]}
              </summary>
              <p>{third[2]}</p>
            </details>
          </>
        ) : (
          <>
            <details open>
              <summary>
                <b>복합 현상</b>
                {eligible && !calculation && !calcError
                  ? "비교 중"
                  : eligible && h05?.status === "not_matched"
                    ? "해당 현상 없음"
                    : "비교 보류"}
              </summary>
              <p>
                {reason}{" "}
                {canReset && (
                  <button
                    onClick={() => {
                      setSpan("all");
                      setCh(allChannels);
                    }}
                  >
                    전체 채널 주간 비교 보기 →
                  </button>
                )}
              </p>
            </details>
            <details>
              <summary>
                <b>선택 실적</b>
                {ch} · {c.metric} 실적은 {fmt(n)}
                {u}이에요
              </summary>
              <p>
                {spanName(c, span)} · {c.next}
              </p>
            </details>
          </>
        )}
      </article>
      {money && (
        <article className="service-panel">
          <div className="pf-between">
            <b>구매 목표 · 전체 채널</b>
            <small>광고 지표는 동일 기여 기준 · {spanName(c, span)}</small>
          </div>
          <Money data={money} />
          <small>
            구매 발생 {fmt(money.buyers)}세션 / 방문 {fmt(money.visits)}세션 ·
            광고 기여 매출 기준
          </small>
        </article>
      )}
      {now && <Trend now={now} prev={prev} first={row.week === "2026-W21"} />}
      <article className="service-panel">
        <div className="pf-between">
          <h2>채널별 {c.metric}</h2>
          <small>
            {spanName(c, span)} · {ch}
          </small>
        </div>
        <Breakdown c={c} span={span} ch={ch} />
        {c.id === "duo" && span === "all" && c.finalized && (
          <details>
            <summary>같은 상품의 이전 캠페인과 비교</summary>
            <p>선케어 듀오 세트 · {ch} · 각 14일간 구매 실적</p>
            <p>
              봄맞이 선케어 듀오 {before}건 → 현재 기획전 {n}건
            </p>
          </details>
        )}
      </article>
    </>
  );
}

export function Report({
  c,
  campaigns,
  span,
}: {
  c: Campaign;
  campaigns: Campaign[];
  span: Span;
}) {
  const [senior, setSenior] = useState(false);
  const money = finance(c, span, allChannels);
  const total = count(c);
  return (
    <>
      <div className="pf-line pf-tools">
        <select
          aria-label="보고서 캠페인"
          value={c.id}
          onChange={(e) =>
            (location.hash = "#/performance/report/" + e.target.value)
          }
        >
          {campaigns.map((k) => (
            <option value={k.id} key={k.id}>
              {k.name}
            </option>
          ))}
        </select>
        <Range
          c={c}
          span={span}
          set={(v) =>
            (location.hash = "#/performance/report/" + c.id + "?week=" + v)
          }
        />
        <select
          aria-label="보고서 독자"
          value={Number(senior)}
          onChange={(e) => setSenior(e.target.value === "1")}
        >
          <option value="0">실무용</option>
          <option value="1">경영진용</option>
        </select>
        <a
          className="pf-right"
          href={"#/performance/brief/" + c.id + "?week=" + span}
        >
          상세 성과
        </a>
        <Button onClick={() => window.print()}>인쇄 / PDF 저장</Button>
      </div>
      <article className="service-panel pf-paper">
        <small>
          MOA　/　{senior ? "경영진" : "실무"}용 성과 보고서　·　시연 데이터
        </small>
        <h2>{c.name}</h2>
        <p>
          2026. {spanName(c, span)} · 전체 채널 · {c.status}
        </p>
        <div className="pf-strip">
          <b>
            기간 {c.metric} {fmt(count(c, span))}
            {unit(c)}
          </b>
          <span>
            누적 {fmt(total)} / 목표 {fmt(c.target)}
            {unit(c)}
          </span>
          <strong>
            {percent(total, c.target)} · {verdict(c)}
          </strong>
        </div>
        {money && <Money data={money} />}
        <h3>핵심 요약</h3>
        <p>
          {comparing(c, span, allChannels)
            ? "5월 18–24일 대비 25–31일의 방문은 두 배로 늘고 구매 전환율은 5%에서 3.5%로 낮아졌어요."
            : "캠페인 시작일부터 " +
              (c.status === "진행 중" ? "6월 3일" : "종료일") +
              "까지 " +
              c.metric +
              " 목표의 " +
              percent(total, c.target) +
              "를 기록했어요."}
        </p>
        {!senior && (
          <>
            <h3>기간 내 채널별 실적</h3>
            <Breakdown c={c} span={span} ch={allChannels} />
          </>
        )}
        <h3>다음 점검</h3>
        <p>{c.next}</p>
        <small>
          누적 집계 기간　{spanName(c, "all")} ·{" "}
          {c.slices.some((s) => "id" in s)
            ? "사용자 수정 시연값"
            : "B 시안 예시 실적"}
        </small>
      </article>
    </>
  );
}
