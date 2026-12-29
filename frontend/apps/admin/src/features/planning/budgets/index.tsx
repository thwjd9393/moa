import { createElement, useEffect, useMemo, useState } from "react";
import { createUI } from "../../../../../../packages/ui";
import { budgetApi, BudgetError } from "./api";
import { editPlan, evaluate, newRow, ratio, toPlan, won, type Draft, type DraftRow } from "./plan";
import type { Allocation, BudgetProps, Preview, Snapshot } from "./types";
import "./budget.css";

const { Button, Badge } = createUI(createElement);
const options = (row: Allocation) => [
  row.carryover_allowed && "이월 가능", row.transfer_allowed && "전용 가능",
].filter(Boolean).join(" · ");

function Overview({ total, allocated, left }: ReturnType<typeof evaluate>) {
  const over = left !== null && left < 0;
  const cards = [
    ["마케팅 예산", won(total), "연간 한도"],
    ["배분 합계", won(allocated), total && allocated !== null ? "전체의 " + ratio(allocated, total) : "채널·수단 포함"],
    [over ? "초과 금액" : "남은 금액", won(over ? -left : left),
      over ? "배분 금액을 줄여 주세요" : total === 0 ? "0원으로 설정" :
      left === 0 ? "모두 배분했어요" : "추가로 배분할 수 있는 금액"],
  ];
  return <div className="bg-summary" aria-live="polite">
    {cards.map(([label, value, hint], i) => <div key={label} className={i === 2 && over ? "bg-over" : ""}>
      <span>{label}</span><strong>{value}</strong><small>{value === "—" ? "금액 입력 전" : hint}</small>
    </div>)}
  </div>;
}

function Allocations({ data }: { data: Snapshot }) {
  const total = data.marketing_budget!.amount;
  const max = Math.max(1, ...data.rows.map(row => row.amount.amount));
  return <ul className="bg-rows">
    {data.rows.map(row => <li key={row.name}>
      <div><b>{row.name}</b>{options(row) && <small>{options(row)}</small>}</div>
      <div aria-hidden="true" className="bg-track"><i style={{ width: row.amount.amount * 100 / max + "%" }} /></div>
      <div className="bg-value">{won(row.amount.amount)}<span>{ratio(row.amount.amount, total)}</span></div>
    </li>)}
  </ul>;
}

function Amount({ label, value, update }: { label: string; value: string; update: (v: string) => void }) {
  return <label className="bg-amount">
    <input aria-label={label + " 금액"} inputMode="numeric" required pattern="[0-9,]*"
      value={/^[0-9]+$/.test(value) && Number.isSafeInteger(+value) ? Number(value).toLocaleString("ko-KR") : value}
      onFocus={e => e.target.select()}
      onChange={e => update(e.target.value.replaceAll(",", ""))} />원
  </label>;
}

function Editor({ draft, update }: { draft: Draft; update: (value: Draft) => void }) {
  function change(i: number, patch: Partial<DraftRow>) {
    update({ ...draft, rows: draft.rows.map((row, j) => i === j ? { ...row, ...patch } : row) });
  }
  return <>
    <div className="bg-edit-row bg-total"><b>마케팅 예산</b>
      <Amount label="마케팅 예산" value={draft.total} update={total => update({ ...draft, total })} />
    </div>
    {draft.rows.map((row, i) => <div className="bg-edit-row" key={i}>
      {row.code === "custom" ? <>
        <select aria-label={row.name || "배분 종류"} value={row.kind}
          onChange={e => change(i, { kind: e.target.value as Allocation["kind"] })}>
          <option value="channel">채널</option><option value="means">수단</option>
        </select>
        <input aria-label={"배분 항목 " + (i + 1)} maxLength={60} required
          placeholder="예: 체험단 운영" value={row.name} onChange={e => change(i, { name: e.target.value, label: e.target.value })} />
        <input aria-label={row.name + " 식별 키"} maxLength={60} pattern="[a-z0-9_-]+" required
          placeholder="예: sampling" value={row.key} onChange={e => change(i, { key: e.target.value })} />
      </> : <b>{row.kind === "channel" ? "채널 · " : "수단 · "}{row.name}</b>}
      <Amount label={row.name || "기타 항목"} value={row.amount} update={amount => change(i, { amount })} />
      <div className="bg-actions">
        <label><input type="checkbox" checked={row.carryover_allowed}
          onChange={e => change(i, { carryover_allowed: e.target.checked })} /> 이월 가능</label>
        <label><input type="checkbox" checked={row.transfer_allowed}
          onChange={e => change(i, { transfer_allowed: e.target.checked })} /> 전용 가능</label>
        <label><input type="checkbox" checked={row.is_reserve}
          onChange={e => change(i, { is_reserve: e.target.checked })} /> 예비</label>
        {row.code === "custom" && <Button variant="quiet" aria-label={(row.name || "기타 항목") + " 삭제"}
          onClick={() => update({ ...draft, rows: draft.rows.filter((_, j) => j !== i) })}>삭제</Button>}
      </div>
    </div>)}
    <Button variant="quiet" disabled={draft.rows.length >= 100}
      onClick={() => update({ ...draft, rows: [...draft.rows, newRow()] })}>＋ 기타 항목 추가</Button>
    <p className="bg-note">이월은 다음 해로, 전용은 다른 항목으로 옮길 수 있다는 뜻이에요. 체크해도 금액은 이동하지 않아요.</p>
  </>;
}

function Review({ data, preview }: { data: Snapshot; preview: Preview }) {
  return <>
    {!!preview.errors.length && <ul className="bg-error" role="alert">
      {preview.errors.map((error, i) => <li key={i}>{error}</li>)}</ul>}
    {preview.changes.length > 0 && <ul className="bg-diff">
      {preview.rows.filter(row => preview.changes.includes(row.name)).map(row => {
        const before = data.rows.find(old => old.name === row.name)!;
        return <li key={row.name}><b>{row.name}</b>
          <div>{won(before.amount.amount)} · {options(before) || "이월·전용 불가"}</div>
          <div>→ {won(row.amount.amount)} · {options(row) || "이월·전용 불가"}</div></li>;
      })}
    </ul>}
  </>;
}

export default function BudgetPage(props: BudgetProps) {
  return <AnnualBudget key={props.year + "-" + props.canEdit} {...props} />;
}

function AnnualBudget({ year, canEdit, request }: BudgetProps) {
  const api = useMemo(() => budgetApi({ year, canEdit, request }), [year, canEdit, request]);
  const [data, setData] = useState<Snapshot>();
  const [draft, setDraft] = useState<Draft>();
  const [importing, setImporting] = useState(false);
  const [preview, setPreview] = useState<Preview>();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [conflict, setConflict] = useState(false);
  const [notice, setNotice] = useState("");
  const [reload, setReload] = useState(0);

  function close() {
    setDraft(undefined); setPreview(undefined); setImporting(false);
    setError(""); setNotice(""); setConflict(false);
  }
  useEffect(() => {
    const controller = new AbortController();
    close(); setData(undefined);
    api.read(controller.signal).then(value => {
      if (!controller.signal.aborted) setData(value);
    }).catch(() => {
      if (!controller.signal.aborted) setError("예산을 불러오지 못했어요.");
    });
    return () => controller.abort();
  }, [api, reload]);

  async function run(task: () => Promise<void>) {
    setBusy(true); setError(""); setNotice("");
    try { await task(); }
    catch (err) {
      setConflict(err instanceof BudgetError && err.status === 409);
      setError(err instanceof BudgetError ? err.message : "처리하지 못했어요. 연결을 확인해 주세요.");
    } finally { setBusy(false); }
  }

  const retry = <Button variant="secondary" onClick={() => setReload(v => v + 1)}>다시 불러오기</Button>;
  if (!data) return <div className="budget-page" role="status">{error || "예산을 불러오고 있어요."} {error && retry}</div>;
  const shown = preview ? { ...data, rows: preview.rows } : data;
  const summary = draft || shown.configured ? evaluate(draft ?? editPlan(shown))
    : { total: null, allocated: null, left: null, error: "" };
  const changed = draft && JSON.stringify(draft) !== JSON.stringify(editPlan(data));
  const canSave = canEdit && !conflict && !summary.error &&
    (draft ? changed : preview && preview.errors.length === 0 && preview.changes.length > 0);
  const save = () => run(async () => {
    if (!canSave) return;
    const next = await api.save(toPlan(draft ?? editPlan(shown)), preview?.version ?? data.version);
    setData(next); close(); setNotice("예산을 저장했어요.");
  });
  const edit = () => { close(); setDraft(editPlan(data)); };
  return <section className="budget-page service-page">
    <header className="bg-head">
      <div><h1>{year}년 마케팅 예산</h1>
        <p>{data.as_of ? "마지막 저장 " + new Date(data.as_of).toLocaleString("ko-KR", { timeZone: "Asia/Seoul" }) : "아직 등록된 예산이 없어요."}</p></div>
      {!canEdit ? <Badge>조회 전용</Badge> : (draft || importing) ?
        <Badge tone="warning">저장 전</Badge> : <Badge tone="info">연간 예산</Badge>}
    </header>
    <Overview {...summary} />
    <article className="service-panel">
      <div className="bg-head">
        <h2>{importing ? "CSV 변경 내역 검토" : "채널·수단별 배분"}</h2>
        {canEdit && !draft && !importing && data.configured && <div className="bg-actions">
          <Button variant="secondary" onClick={() => { close(); setImporting(true); }}>CSV 올리기</Button>
          <Button onClick={edit}>수정하기</Button></div>}
      </div>
      <fieldset disabled={busy}>
        {draft ? <Editor draft={draft} update={setDraft} /> : importing ? <>
          <p className="bg-note">CSV 검토는 미리보기만 만들어요. 확인 후 저장을 눌러야 실제 예산이 바뀝니다.</p>
          <div className="bg-actions">
            <Button variant="secondary" onClick={() => run(() => api.download(true))}>빈 CSV 양식 받기</Button>
            <input type="file" aria-label="예산 CSV 선택" accept=".csv,text/csv" onChange={e => {
              const file = e.target.files?.[0];
              setPreview(undefined);
              if (file) void run(async () => setPreview(await api.preview(file)));
            }} />
          </div>
          {preview && <Review data={data} preview={preview} />}
        </> : data.configured ? <>
          <Allocations data={data} />
          <p className="bg-note">남은 금액은 아직 배분하지 않은 예산이에요. 실제 광고비는 포함하지 않아요.</p>
        </> : <div className="bg-empty">
          <p>{canEdit ? "올해의 마케팅 예산을 등록하고 항목별로 나눠 보세요." : "고객사 관리자에게 올해 예산 등록을 요청해 주세요."}</p>
          {canEdit && <Button onClick={edit}>예산 등록하기</Button>}
        </div>}
        {draft && summary.error && <p role="alert" className="bg-error">{summary.error}</p>}
        {error && <div className="bg-error" role="alert">{error} {conflict && retry}</div>}
        {notice && <p role="status" className="bg-ok">{notice}</p>}
        {(draft || importing) && <div className="bg-actions bg-end">
          <Button variant="secondary" onClick={close}>취소</Button>
          <Button disabled={!canSave || busy} onClick={save}>{importing ? "검토한 내용 저장" : "한 번에 저장"}</Button>
        </div>}
      </fieldset>
    </article>
  </section>;
}
