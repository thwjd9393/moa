import type { Campaign, Daily, Edit, Metric, Slice, Span, Week } from "./types";

// B Studio, 2026-06-03. Replace this demo adapter with the agreed API response.
export const dates: Record<Week, string> = {
  "2026-W23": "6. 1. – 6. 3.",
  "2026-W22": "5. 25. – 5. 31.",
  "2026-W21": "5. 18. – 5. 24.",
};
export const weeks = Object.keys(dates) as Week[];
export const allChannels = "전체 채널";
export const metrics: Metric[] = ["방문", "상담 접수", "구매", "인터뷰 완료"];
export const preferences = [
  "기본 분석",
  "구매 전환율",
  "방문 세션",
  "광고 효율",
];
export const campaigns: Campaign[] = [
  {
    id: "sun",
    name: "여름 선케어 상담",
    start: "06.01",
    end: "06.14",
    metric: "상담 접수",
    target: 80,
    status: "진행 중",
    finalized: false,
    slices: [
      {
        week: "2026-W23",
        counts: {
          인스타그램: 40,
          유튜브: 9,
          "카카오톡 채널": 4,
          "네이버 검색": 21,
        },
      },
    ],
    next: "채널별 상담 신청 수와 실제 접수 기록을 대조해 보세요.",
  },
  {
    id: "launch",
    name: "여름 선케어 신제품 출시",
    start: "06.03",
    end: "06.17",
    metric: "방문",
    target: 1000,
    status: "진행 중",
    finalized: false,
    slices: [
      { week: "2026-W23", counts: { 인스타그램: 420, "네이버 검색": 200 } },
    ],
    next: "두 채널의 링크가 같은 상품 상세페이지로 연결되는지 확인해 보세요.",
  },
  {
    id: "voice",
    name: "여름빛 고객 인터뷰",
    start: "06.01",
    end: "06.18",
    metric: "인터뷰 완료",
    target: 20,
    status: "진행 중",
    finalized: false,
    slices: [{ week: "2026-W23", counts: { 자사몰: 5, 인스타그램: 3 } }],
    next: "신청 후 아직 인터뷰를 마치지 않은 인원을 확인해 보세요.",
  },
  {
    id: "duo",
    name: "선케어 듀오 기획전",
    start: "05.18",
    end: "05.31",
    metric: "구매",
    target: 120,
    status: "종료",
    finalized: true,
    slices: [
      { week: "2026-W22", counts: { 인스타그램: 44, "네이버 검색": 26 } },
      { week: "2026-W21", counts: { 인스타그램: 31, "네이버 검색": 19 } },
    ],
    next: "방문이 늘어난 날의 구매 발생 세션도 함께 늘었는지 확인해 보세요.",
  },
  {
    id: "spring",
    name: "봄 수분 크림 체험단",
    start: "05.25",
    end: "05.31",
    metric: "방문",
    target: 2000,
    status: "종료",
    finalized: true,
    slices: [
      { week: "2026-W22", counts: { 인스타그램: 1510, "네이버 블로그": 640 } },
    ],
    next: "다음 체험단 모집에서는 방문과 신청을 구분해 기록해 보세요.",
  },
];

export const funnels: Record<Span, number[]> = {
  all: [4820, 1240, 806],
  "2026-W23": [605, 157, 95],
  "2026-W22": [1400, 480, 310],
  "2026-W21": [1210, 324, 217],
};
export const daily: Partial<Record<Week, Daily>> = {
  "2026-W22": {
    orders: [7, 10, 9, 12, 8, 11, 13],
    visits: [260, 270, 310, 280, 255, 300, 325],
    buyers: [7, 10, 9, 12, 8, 11, 13],
    revenue: 600,
    cost: 150,
  },
  "2026-W21": {
    orders: [5, 6, 9, 6, 7, 8, 9],
    visits: [130, 140, 170, 120, 140, 145, 155],
    buyers: [5, 6, 9, 6, 7, 8, 9],
    revenue: 500,
    cost: 100,
  },
};
export const previousProduct: Record<string, number> = {
  인스타그램: 58,
  "네이버 검색": 32,
};
export const accuracy: Record<string, [string, number, number][]> = {
  "회의 구성별": [
    ["균형형", 6, 8],
    ["성과 중심", 4, 6],
    ["리스크 점검", 2, 3],
  ],
  에이전트별: [
    ["퍼포먼스", 10, 14],
    ["재무", 11, 14],
    ["브랜드", 8, 11],
    ["법무", 9, 11],
    ["반대 전담", 7, 17],
  ],
};

export const fmt = (n: number) =>
  n.toLocaleString("ko-KR", { maximumFractionDigits: 2 });
export const percent = (n: number, d: number) =>
  d ? fmt((n / d) * 100) + "%" : "—";
export const unit = (c: Campaign) => (c.metric === "방문" ? "세션" : "건");
export const sum = (xs: number[]) => xs.reduce((a, b) => a + b, 0);
export const channels = (c: Campaign) => [
  ...new Set(c.slices.flatMap((s) => Object.keys(s.counts))),
];
export const slices = (c: Campaign, span: Span) =>
  c.slices.filter((s) => span === "all" || s.week === span);
export const spanName = (c: Campaign, span: Span) =>
  span === "all"
    ? c.start + " – " + (c.status === "진행 중" ? "06.03" : c.end)
    : c.id === "launch"
      ? "6. 3."
      : dates[span];
export function count(c: Campaign, span: Span = "all", channel = allChannels) {
  return sum(
    slices(c, span).map((s) =>
      channel === allChannels
        ? sum(Object.values(s.counts))
        : s.counts[channel],
    ),
  );
}
export function verdict(c: Campaign) {
  if (c.status === "진행 중") return "진행 중 · 최종 판단 전";
  if (!c.finalized) return "집계 확정 대기";
  return count(c) >= c.target ? "목표 달성" : "목표 미달";
}
export function applyEdits(c: Campaign, edits: Edit[]): Campaign {
  const changed = edits.filter((e) => e.id === c.id);
  if (!changed.length) return c;
  return {
    ...c,
    finalized: false,
    slices: c.slices.map((s) => changed.find((e) => e.week === s.week) ?? s),
  };
}

// Daily measurements only exist for the original all-channel duo sample.
export function dailyData(c: Campaign, row: Slice, ch: string) {
  return c.id === "duo" && ch === allChannels && !("id" in row)
    ? daily[row.week]
    : undefined;
}
export function finance(c: Campaign, span: Span, ch: string) {
  const data = slices(c, span).map((s) => dailyData(c, s, ch));
  if (!data.length || data.some((x) => !x)) return null;
  const known = data.filter((x): x is Daily => !!x);
  const visits = sum(known.flatMap((x) => x.visits)),
    buyers = sum(known.flatMap((x) => x.buyers));
  const revenue = sum(known.map((x) => x.revenue)),
    cost = sum(known.map((x) => x.cost));
  return {
    visits,
    buyers,
    revenue,
    cost,
    roas: percent(revenue, cost),
    cvr: percent(buyers, visits),
  };
}
export function comparing(c: Campaign, span: Span, ch: string) {
  return c.id === "duo" && span !== "2026-W21" && !!finance(c, "all", ch);
}
