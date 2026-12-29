import type { Allocation, Plan, Snapshot } from "./types";

const defaults = [
  ["instagram_ad", "인스타그램 광고"], ["youtube_ad", "유튜브 광고"],
  ["influencer", "인플루언서 협업"], ["reserve", "예비 예산"],
] as const;

export type DraftRow = Omit<Allocation, "amount"> & { amount: string };
export type Draft = { total: string; rows: DraftRow[] };

export function newRow(name = "", code: Allocation["code"] = "custom"): DraftRow {
  return { code, name, amount: "0", carryover_allowed: false, transfer_allowed: false };
}

export function editPlan(data: Snapshot): Draft {
  return {
    total: data.marketing_budget?.amount.toString() ?? "",
    rows: data.configured
      ? data.rows.map(row => ({ ...row, amount: String(row.amount.amount) }))
      : defaults.map(([code, name]) => newRow(name, code)),
  };
}

export const won = (n: number | null) => n === null ? "—" : n.toLocaleString("ko-KR") + "원";
export const ratio = (value: number, total: number) =>
  total > 0 ? Number((value * 100 / total).toFixed(1)) + "%" : "—";

function parse(value: string) {
  const n = Number(value);
  return /^[0-9]+$/.test(value) && Number.isSafeInteger(n) ? n : null;
}

export function evaluate(draft: Draft) {
  const total = parse(draft.total);
  const amounts = draft.rows.map(row => parse(row.amount));
  const sum = amounts.reduce<number>((s, n) => s + (n ?? 0), 0);
  const allocated = amounts.includes(null) || !Number.isSafeInteger(sum) ? null : sum;
  const left = total === null || allocated === null ? null : total - allocated;
  const keys = draft.rows.map(r => r.name.normalize("NFKC").toLowerCase().replace(/\s/g, ""));
  let error = "";
  if (total === null || allocated === null) error = "금액은 빈칸 없이 0 이상의 정수로 입력해 주세요.";
  else if (left !== null && left < 0) error = "배분 합계가 마케팅 예산보다 " + won(-left) + " 많아요.";
  else if (keys.some(k => !k || /^[=+@-]/.test(k))) error = "추가한 항목의 이름을 확인해 주세요.";
  else if (new Set(keys).size !== keys.length) error = "같은 이름의 항목이 있어요.";
  return { total, allocated, left, error };
}

export function toPlan(draft: Draft): Plan {
  const state = evaluate(draft);
  if (state.error) throw new Error(state.error);
  return {
    marketing_budget: { amount: Number(draft.total), currency: "KRW" },
    rows: draft.rows.map(row => ({ ...row, name: row.name.trim(),
      amount: { amount: Number(row.amount), currency: "KRW" } })),
  };
}
