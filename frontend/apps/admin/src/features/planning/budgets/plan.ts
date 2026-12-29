import type { Allocation, Kind, Plan, Snapshot } from "./types";

const defaults: Array<Omit<Allocation, "amount">> = [
  { kind: "channel", key: "instagram_ad", label: "인스타그램 광고", name: "인스타그램 광고", code: "instagram_ad", carryover_allowed: false, transfer_allowed: false, is_reserve: false, position: 0 },
  { kind: "channel", key: "youtube_ad", label: "유튜브 광고", name: "유튜브 광고", code: "youtube_ad", carryover_allowed: false, transfer_allowed: false, is_reserve: false, position: 1 },
  { kind: "means", key: "influencer", label: "인플루언서 협업", name: "인플루언서 협업", code: "influencer", carryover_allowed: false, transfer_allowed: false, is_reserve: false, position: 2 },
  { kind: "means", key: "reserve", label: "예비 예산", name: "예비 예산", code: "reserve", carryover_allowed: false, transfer_allowed: false, is_reserve: true, position: 3 },
];

export type DraftRow = Omit<Allocation, "amount"> & { amount: string };
export type Draft = { total: string; rows: DraftRow[] };
export function newRow(name = "", code: Allocation["code"] = "custom"): DraftRow {
  const key = name.toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_|_$/g, "") || `custom_${Date.now()}`;
  const kind: Kind = code === "instagram_ad" || code === "youtube_ad" ? "channel" : "means";
  return { row_id: null, kind, key: code === "custom" ? key : code, label: name, name, code,
    amount: "0", carryover_allowed: false, transfer_allowed: false,
    is_reserve: code === "reserve", position: 0 };
}
export function editPlan(data: Snapshot): Draft {
  return { total: data.marketing_budget?.amount.toString() ?? "",
    rows: data.configured ? data.rows.map(row => ({ ...row, amount: String(row.amount.amount) }))
      : defaults.map(row => ({ ...row, amount: "0" })) };
}
export const won = (n: number | null) => n === null ? "—" : n.toLocaleString("ko-KR") + "원";
export const ratio = (value: number, total: number) => total > 0 ? Number((value * 100 / total).toFixed(1)) + "%" : "—";
function parse(value: string) {
  const n = Number(value);
  return /^[0-9]+$/.test(value) && Number.isSafeInteger(n) ? n : null;
}
export function evaluate(draft: Draft) {
  const total = draft.total === "" ? null : parse(draft.total);
  const amounts = draft.rows.map(row => parse(row.amount));
  const sum = amounts.reduce<number>((s, n) => s + (n ?? 0), 0);
  const allocated = amounts.includes(null) || !Number.isSafeInteger(sum) ? null : sum;
  const left = total === null || allocated === null ? null : total - allocated;
  const keys = draft.rows.map(r => `${r.kind}:${r.key}`);
  let error = "";
  if (total === null || allocated === null) error = "마케팅 예산과 배분 금액을 0 이상의 정수로 입력해 주세요.";
  else if (total !== null && left !== null && left < 0) error = "배분 합계가 마케팅 예산보다 " + won(-left) + " 많아요.";
  else if (draft.rows.some(row => !row.name.trim())) error = "배분 항목 이름을 입력해 주세요.";
  else if (new Set(keys).size !== keys.length) error = "같은 종류와 키의 배분 항목이 중복됐어요.";
  return { total, allocated, left, error };
}
export function toPlan(draft: Draft): Plan {
  const state = evaluate(draft);
  if (state.error) throw new Error(state.error);
  return {
    marketing_budget: { amount: Number(draft.total), currency: "KRW" },
    rows: draft.rows.map((row, position) => ({ ...row, label: row.name.trim(), position,
      amount: { amount: Number(row.amount), currency: "KRW" } })),
  };
}
