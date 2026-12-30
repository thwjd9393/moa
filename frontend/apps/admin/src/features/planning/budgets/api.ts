import type { Allocation, BudgetProps, Plan, Preview, Snapshot } from "./types";

export class BudgetError extends Error {
  constructor(public status: number, message: string) { super(message); }
}
type WireRow = Omit<Allocation, "name" | "code">;
type WireBudget = { version: number; as_of: string | null; period: { year: number };
  marketing_budget: Allocation["amount"] | null; allocated_total: Allocation["amount"];
  remaining: Allocation["amount"]; rows: WireRow[]; all_allocated: boolean };
const codeFor = (key: string): Allocation["code"] =>
  (["instagram_ad", "youtube_ad", "influencer", "reserve"].includes(key) ? key : "custom") as Allocation["code"];
function fromWire(value: WireBudget): Snapshot {
  return { year: value.period.year, configured: value.marketing_budget !== null || value.rows.length > 0,
    version: value.version, as_of: value.as_of, marketing_budget: value.marketing_budget,
    allocated: value.allocated_total, unallocated: value.remaining,
    rows: value.rows.map(row => ({ ...row, name: row.label, code: codeFor(row.key) })) };
}
function toWire(plan: Plan, year: number) {
  return { period: { year }, marketing_budget: plan.marketing_budget,
    rows: plan.rows.map(({ row_id, kind, key, label, amount, carryover_allowed, transfer_allowed, is_reserve }) =>
      ({ row_id: row_id || undefined, kind, key, label, amount, carryover_allowed, transfer_allowed, is_reserve })) };
}
export function budgetApi({ year, request }: BudgetProps) {
  const base = "/api/v1/admin/budget";
  async function call(url: string, init?: RequestInit) {
    const response = await request(url, init);
    if (!response.ok) {
      const problem = await response.json().catch(() => ({}));
      throw new BudgetError(response.status, problem.title || "입력한 금액과 항목을 확인해 주세요.");
    }
    return response;
  }
  return {
    async read(signal: AbortSignal): Promise<Snapshot> {
      const value = await (await call(base, { signal })).json();
      return fromWire(value);
    },
    async save(plan: Plan, version: number): Promise<Snapshot> {
      const value = await (await call(base, { method: "PUT", body: JSON.stringify(toWire(plan, year)),
        headers: { "Content-Type": "application/json", "If-Match": String(version) } })).json();
      return fromWire(value);
    },
    async preview(file: File): Promise<Preview> {
      const body = new FormData(); body.append("file", file);
      const value = await (await call(base + "/import", { method: "POST", body })).json();
      const next = fromWire(value.preview);
      return { version: next.version, rows: next.rows,
        errors: [...value.errors.map((e: { row?: number; reason: string }) => `${e.row ? `${e.row}행 · ` : ""}${e.reason}`),
          ...value.rule_check.errors.map((e: { reason: string }) => e.reason)],
        changes: value.diff.map((entry: { row_id: string | null; after: WireRow }) => entry.after.label) };
    },
    async download(blank = false) {
      const url = URL.createObjectURL(await (await call(base + `?format=csv${blank ? "&template=true" : ""}`)).blob());
      const link = document.createElement("a"); link.href = url; link.download = `budget-${year}.csv`;
      link.click(); setTimeout(() => URL.revokeObjectURL(url), 10000);
    },
  };
}
