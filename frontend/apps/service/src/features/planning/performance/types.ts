export type Week = "2026-W21" | "2026-W22" | "2026-W23";
export type Span = Week | "all";
export type Metric = "방문" | "상담 접수" | "구매" | "인터뷰 완료";
export interface Slice {
  week: Week;
  counts: Record<string, number>;
}
export interface Campaign {
  id: string;
  name: string;
  start: string;
  end: string;
  metric: Metric;
  target: number;
  status: "진행 중" | "종료";
  finalized: boolean;
  slices: Slice[];
  next: string;
}
export interface Edit extends Slice {
  id: string;
}
export interface Daily {
  orders: number[];
  visits: number[];
  buyers: number[];
  revenue: number;
  cost: number;
}
export type TrendKey = "orders" | "visits" | "buyers" | "cvr";
