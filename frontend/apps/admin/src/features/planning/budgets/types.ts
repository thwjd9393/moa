export type Money = { amount: number; currency: "KRW" };
export type Kind = "channel" | "means";
export type Allocation = {
  row_id?: string | null;
  kind: Kind;
  key: string;
  label: string;
  name: string;
  code: "instagram_ad" | "youtube_ad" | "influencer" | "reserve" | "custom";
  amount: Money;
  carryover_allowed: boolean;
  transfer_allowed: boolean;
  is_reserve: boolean;
  position: number;
};
export type Plan = { marketing_budget: Money; rows: Allocation[] };
export type Snapshot = {
  year: number;
  configured: boolean;
  version: number;
  as_of: string | null;
  marketing_budget: Money | null;
  allocated: Money | null;
  unallocated: Money | null;
  rows: Allocation[];
};
export type Preview = { version: number; rows: Allocation[]; errors: string[]; changes: string[] };
export type BudgetProps = {
  year: number;
  canEdit: boolean;
  request: (url: string, init?: RequestInit) => Promise<Response>;
};
