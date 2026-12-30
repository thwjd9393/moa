import { allChannels, dailyData, sum } from "./mock";
import type { Campaign, Span } from "./types";

const dateFor: Record<string, [string, string]> = {
  "2026-W21": ["2026-05-18", "2026-05-24"],
  "2026-W22": ["2026-05-25", "2026-05-31"],
  "2026-W23": ["2026-06-01", "2026-06-03"],
};

export type Calculation = {
  campaign_id: string;
  current: {
    period: { from: string; to: string };
    sessions: number | null;
    orders: number | null;
    purchase_sessions: number | null;
    leads: number | null;
    purchase_cvr_pct: number | null;
  };
  previous: {
    sessions: number | null;
    orders: number | null;
    purchase_sessions: number | null;
    leads: number | null;
    purchase_cvr_pct: number | null;
  } | null;
  goal: {
    metric: string;
    target: number | null;
    cumulative: number | null;
    finalized: boolean | null;
    reason: string | null;
    achievement_pct: number | null;
  };
  changes: Record<
    string,
    { delta: number | null; unit: string; reason: string | null }
  >;
  observations: { rule: string; status: string; reason: string | null }[];
};

// The Studio B fixtures all belong to 2026. The reporting cutoff is in KST.
export async function calculatePeriod(
  c: Campaign,
  span: Span,
  signal: AbortSignal,
) {
  const through = "2026-06-03";
  const start = "2026-" + c.start.replace(".", "-");
  const end = "2026-" + c.end.replace(".", "-");
  const actuals = c.slices.map((slice) => {
    const [from, to] = dateFor[slice.week];
    const data = dailyData(c, slice, allChannels);
    const value = sum(Object.values(slice.counts));
    return {
      start: from < start ? start : from,
      end: to > end ? end : to,
      orders: c.metric === "구매" ? value : null,
      leads: c.metric === "상담 접수" ? value : null,
      sessions: c.metric === "방문" ? value : data ? sum(data.visits) : null,
      purchase_sessions: data ? sum(data.buyers) : null,
    };
  });
  const [period_start, period_end] =
    span === "all" ? [start, end] : dateFor[span];
  const response = await fetch(
    (import.meta.env.VITE_PERFORMANCE_API_URL || "http://127.0.0.1:5188") +
      "/dev/performance/measure",
    {
      method: "POST",
      signal,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        campaign_id: c.id,
        start,
        end,
        status: c.status === "종료" ? "ended" : "running",
        metric:
          c.metric === "방문"
            ? "sessions"
            : c.metric === "구매"
              ? "orders"
              : "leads",
        target: c.target,
        finalized: c.finalized,
        period_start,
        period_end,
        through,
        actuals,
      }),
    },
  );
  if (!response.ok) throw new Error("성과 계산 결과를 불러오지 못했어요.");
  return (await response.json()) as Calculation | null;
}
