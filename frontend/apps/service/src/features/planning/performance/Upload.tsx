import { useEffect, useRef, useState, type ReactNode } from "react";
import { Button } from "../../../ui";
import { channels, dates, fmt, sum, unit } from "./mock";
import type { Campaign, Edit, Span, Week } from "./types";

export function Dialog({
  title,
  children,
  close,
}: {
  title: string;
  children: ReactNode;
  close: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const modal = ref.current!;
    modal.showModal();
    return () => modal.close();
  }, []);
  return (
    <dialog
      ref={ref}
      className="pf-modal"
      aria-labelledby="pf-title"
      onCancel={close}
    >
      <div className="pf-between">
        <h2 id="pf-title">{title}</h2>
        <button aria-label="닫기" onClick={close}>
          닫기 ✕
        </button>
      </div>
      {children}
    </dialog>
  );
}

// All names in the demo catalog are comma-free. Reject other column layouts.
const header = "period,campaign,channel,metric,actual";
function parse(text: string, c: Campaign, week: Week) {
  const [cols, ...lines] = text
    .replace(/^\uFEFF/, "")
    .trimEnd()
    .split(/\r?\n/);
  if (cols !== header)
    throw Error("열 제목과 순서가 달라요. 아래 CSV 양식을 사용해 주세요.");
  const values: Record<string, string> = {};
  lines.forEach((line, i) => {
    const record = line.split(",").map((v) => v.trim());
    const [w, name, ch, metric, v] = record;
    const issue =
      record.length !== 5
        ? "열 5개가 필요해요."
        : w !== week
          ? "주차를 " + week + "로 맞춰 주세요."
          : name !== c.name
            ? "캠페인 이름을 확인해 주세요."
            : metric !== c.metric
              ? "목표 지표를 확인해 주세요."
              : !channels(c).includes(ch)
                ? "등록되지 않은 채널이에요."
                : Object.hasOwn(values, ch)
                  ? "중복 채널이에요."
                  : "";
    if (issue) throw Error(i + 2 + "행 · " + issue);
    values[ch] = v;
  });
  if (channels(c).some((k) => !Object.hasOwn(values, k)))
    throw Error("빠진 채널이 있어요. 모든 채널을 입력해 주세요.");
  return values;
}

interface Props {
  data: Campaign[];
  initial: Campaign;
  span: Span;
  close: () => void;
  save: (edit: Edit) => void;
}
export function Upload({ data, initial, span, close, save }: Props) {
  const [c, pick] = useState(initial);
  const [week, setWeek] = useState<Week>(
    span === "all" ? initial.slices[0].week : span,
  );
  const [csv, setCsv] = useState(false);
  const [error, setError] = useState("");
  const [preview, setPreview] = useState<Edit | null>(null);
  const [draft, setDraft] = useState<Record<string, string>>({});
  const [filename, setFilename] = useState("");
  const request = useRef(0);
  const row = c.slices.find((s) => s.week === week)!;
  const keys = channels(c);
  function reset() {
    request.current++;
    setPreview(null);
    setDraft({});
    setError("");
    setFilename("");
  }
  function download() {
    const content = [
      header,
      ...keys.map((ch) =>
        [week, c.name, ch, c.metric, row.counts[ch]].join(","),
      ),
    ].join("\r\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(
      new Blob(["\uFEFF" + content], { type: "text/csv;charset=utf-8" }),
    );
    a.download = c.id + "-" + week + ".csv";
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }
  async function read(file: File) {
    reset();
    const token = request.current;
    try {
      if (file.size > 256 * 1024)
        throw Error("256KB 이하의 시연 CSV를 사용해 주세요.");
      const text = await file.text();
      if (token !== request.current) return;
      setDraft(parse(text, c, week));
      setFilename(file.name);
    } catch (err) {
      if (token === request.current)
        setError(err instanceof Error ? err.message : "파일을 확인해 주세요.");
    }
  }
  function check() {
    const counts: Record<string, number> = {};
    for (const ch of keys) {
      const v = draft[ch] ?? String(row.counts[ch]);
      if (!/^\d{1,12}$/.test(v)) {
        setError(ch + " 실적에 0 이상의 정수를 12자리 이내로 입력해 주세요.");
        return;
      }
      counts[ch] = Number(v);
    }
    if (keys.every((k) => counts[k] === row.counts[k])) {
      setError("변경한 실적이 없어요.");
      return;
    }
    setError("");
    setPreview({ id: c.id, week, counts });
  }
  return (
    <Dialog title="실적 업로드" close={close}>
      <p>
        이 탭에서만 사용하는 시연 데이터예요. 실제 고객 정보는 입력하지 마세요.
      </p>
      <div className="pf-line">
        <select
          aria-label="입력 캠페인"
          value={c.id}
          onChange={(e) => {
            const next = data.find((k) => k.id === e.target.value)!;
            pick(next);
            setWeek(next.slices[0].week);
            reset();
          }}
        >
          {data.map((k) => (
            <option value={k.id} key={k.id}>
              {k.name}
            </option>
          ))}
        </select>
        <select
          aria-label="입력 주차"
          value={week}
          onChange={(e) => {
            setWeek(e.target.value as Week);
            reset();
          }}
        >
          {c.slices.map((s) => (
            <option key={s.week} value={s.week}>
              {dates[s.week]}
            </option>
          ))}
        </select>
      </div>
      <div className="pf-line">
        {["직접 입력", "CSV 업로드"].map((label, i) => (
          <button
            key={label}
            className="pf-outline"
            aria-pressed={csv === !!i}
            onClick={() => {
              setCsv(!!i);
              reset();
            }}
          >
            {label}
          </button>
        ))}
      </div>
      {csv && (
        <>
          <div className="pf-between">
            <button onClick={download}>현재 실적 CSV 양식 다운로드 ↓</button>
            <small>UTF-8 · 256KB 이하</small>
          </div>
          <input
            aria-label="실적 CSV 파일"
            type="file"
            accept=".csv"
            key={c.id + week}
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) void read(file);
            }}
          />
        </>
      )}
      {(!csv || filename) && (
        <>
          <b>
            채널별 {c.metric} · {unit(c)}
          </b>
          {keys.map((ch) => (
            <label key={ch} className="pf-between">
              {ch}
              {preview ? (
                <span>
                  {fmt(row.counts[ch])} → <b>{fmt(preview.counts[ch])}</b>
                </span>
              ) : (
                <input
                  inputMode="numeric"
                  readOnly={csv}
                  value={draft[ch] ?? String(row.counts[ch])}
                  onChange={(e) => {
                    setError("");
                    setDraft({ ...draft, [ch]: e.target.value });
                  }}
                />
              )}
            </label>
          ))}
        </>
      )}
      {error && <p role="alert">{error}</p>}
      {preview && (
        <div className="pf-strip">
          주간 합계 {fmt(sum(Object.values(row.counts)))} →{" "}
          {fmt(sum(Object.values(preview.counts)))}
          {unit(c)}
        </div>
      )}
      <div className="pf-end">
        {preview ? (
          <>
            <Button variant="secondary" onClick={() => setPreview(null)}>
              돌아가기
            </Button>
            <Button onClick={() => save(preview)}>시연 실적 반영</Button>
          </>
        ) : (
          <Button disabled={csv && !filename} onClick={check}>
            변경 내용 미리보기
          </Button>
        )}
      </div>
    </Dialog>
  );
}
