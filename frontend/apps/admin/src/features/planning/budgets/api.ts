import type { BudgetProps, Plan, Preview, Snapshot } from "./types";

export class BudgetError extends Error {
  constructor(public status: number, message: string) { super(message); }
}

export function budgetApi({ year, request }: BudgetProps) {
  const base = "/api/v1/admin/budgets/" + year;
  async function call(suffix: string, init?: RequestInit) {
    const response = await request(base + suffix, init);
    if (!response.ok) {
      const problem = await response.json().catch(() => ({}));
      throw new BudgetError(response.status, problem.title || "입력한 금액과 항목을 확인해 주세요.");
    }
    return response;
  }
  return {
    async read(signal: AbortSignal): Promise<Snapshot> {
      return (await call("", { signal })).json();
    },
    async save(plan: Plan, version: number): Promise<Snapshot> {
      return (await call("", {
        method: "PUT", body: JSON.stringify(plan),
        headers: { "Content-Type": "application/json", "If-Match": String(version) },
      })).json();
    },
    async preview(file: File, version: number): Promise<Preview> {
      const body = new FormData();
      body.append("file", file);
      return (await call("/previews", { method: "POST", body,
        headers: { "If-Match": String(version), "Idempotency-Key": crypto.randomUUID() },
      })).json();
    },
    async download() {
      const url = URL.createObjectURL(await (await call("/template.csv")).blob());
      const link = document.createElement("a");
      link.href = url;
      link.download = "budget-" + year + ".csv";
      link.click();
      setTimeout(() => URL.revokeObjectURL(url), 10000);
    },
  };
}
