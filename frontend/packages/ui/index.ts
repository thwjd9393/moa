import "./styles.css";

// Each app supplies its own React runtime. No second React instance is loaded.
type ElementFactory = <K extends keyof React.JSX.IntrinsicElements>(
  tag: K,
  props: React.JSX.IntrinsicElements[K] | null,
  ...children: React.ReactNode[]
) => React.ReactElement;

type Tone = "neutral" | "info" | "success" | "warning" | "danger";
export type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary" | "quiet" | "danger";
  loading?: boolean;
  loadingText?: string;
};
export type BadgeProps = React.HTMLAttributes<HTMLSpanElement> & { tone?: Tone };

export type Column<T> = {
  key: string;
  label: string;
  cell: (row: T) => React.ReactNode;
  align?: "left" | "right" | "center";
};
export type DataTableProps<T> = {
  caption: string;
  columns: readonly Column<T>[];
  rows: readonly T[];
  rowKey: (row: T) => React.Key;
  loading?: boolean;
  error?: string;
  emptyText?: string;
  onRetry?: () => void;
};
export type ProgressBarProps = {
  label: string;
  /** Percent value. Use null for missing data. */
  value: number | null;
  missing?: "no-target" | "pending";
};
export type BarChartProps = {
  label: string;
  items: readonly { label: string; value: number | null }[];
  unit?: string;
};
const number = new Intl.NumberFormat("ko-KR", { maximumFractionDigits: 2 });
function valid(value: number | null): value is number {
  return value !== null && Number.isFinite(value) && value >= 0;
}
function classes(...parts: (string | undefined)[]) {
  return parts.filter(Boolean).join(" ");
}

export function createUI(h: ElementFactory) {
  function Button({
    variant = "primary", loading = false, loadingText = "처리 중",
    disabled, type = "button", className, children, ...rest
  }: ButtonProps) {
    return h("button", {
      ...rest, type, disabled: disabled || loading,
      "aria-busy": loading || undefined,
      className: classes("moa-ui", "mui-btn", "mui-btn-" + variant, className),
    }, loading ? loadingText : children);
  }

  function Badge({ tone = "neutral", className, children, ...rest }: BadgeProps) {
    return h("span", {
      ...rest, className: classes("moa-ui", "mui-badge", "mui-" + tone, className),
    }, children);
  }

  function DataTable<T>({
    caption, columns, rows, rowKey, loading, error, onRetry,
    emptyText = "표시할 데이터가 없어요.",
  }: DataTableProps<T>) {
    const message = loading ? "불러오는 중…" : error || (!rows.length ? emptyText : "");
    const body = message
      ? h("tr", null, h("td", { colSpan: columns.length, className: "mui-message" },
          h("span", { role: !loading && error ? "alert" : "status" }, message),
          !loading && error && onRetry
            ? Button({ variant: "secondary", onClick: onRetry, children: "다시 시도" })
            : null))
      : rows.map(row => h("tr", { key: rowKey(row) },
          ...columns.map(col => h("td", { key: col.key, style: { textAlign: col.align } },
            col.cell(row)))));
    return h("div", {
      className: "moa-ui mui-table", tabIndex: 0, role: "region",
      "aria-label": caption, "aria-busy": loading || undefined,
    }, h("table", null,
      h("caption", { className: "mui-sr" }, caption),
      h("thead", null, h("tr", null, ...columns.map(col =>
        h("th", { key: col.key, scope: "col", style: { textAlign: col.align } }, col.label)))),
      h("tbody", null, body)));
  }

  function ProgressBar({ label, value, missing = "pending" }: ProgressBarProps) {
    const known = valid(value);
    const text = known ? number.format(value) + "%" :
      (value !== null ? "수치 확인 필요" : missing === "no-target" ? "목표 미설정" : "집계 전");
    return h("div", { className: "moa-ui mui-progress" },
      h("div", { className: "mui-progress-head" }, h("span", null, label), h("strong", null, text)),
      known ? h("div", {
        role: "progressbar", "aria-label": label, "aria-valuemin": 0,
        "aria-valuemax": 100, "aria-valuenow": Math.min(100, value),
        "aria-valuetext": text, className: "mui-track",
      }, h("span", { style: { width: Math.min(100, value) + "%" } }))
      : h("div", { className: "mui-track mui-unknown", "aria-hidden": true }));
  }

  function BarChart({ label, items, unit = "" }: BarChartProps) {
    const max = items.reduce((n, item) => valid(item.value) ? Math.max(n, item.value) : n, 0);
    return h("figure", { className: "moa-ui mui-bars" },
      h("figcaption", null, label),
      items.length ? h("ul", null, ...items.map(({ label: name, value }, index) => {
        const known = valid(value);
        const width = known && max ? value / max * 100 : 0;
        return h("li", { key: name + index },
          h("span", null, name),
          h("div", { className: "mui-track" + (known ? "" : " mui-unknown"), "aria-hidden": true },
            h("span", { style: { width: width + "%" } })),
          h("strong", null, known ? number.format(value) + unit : value === null ? "집계 전" : "수치 확인 필요"));
      })) : h("p", { role: "status" }, "표시할 데이터가 없어요."));
  }

  return { Button, Badge, DataTable, ProgressBar, BarChart };
}
