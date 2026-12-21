import { guideFor } from "./Guide";
import { createElement, Fragment, type ReactNode } from "react";
import { createRoot } from "react-dom/client";
import { flushSync } from "react-dom";
import { actions, forms, commands, opsCurrent, path, icon } from "./store";

function dispatch(code: string, el: HTMLInputElement) {
  const [name, ...args] = code.split("|");
  if (name === "agent") {
    location.hash =
      path() + (el.value ? "?agent=" + encodeURIComponent(el.value) : "");
    return;
  }
  if (Object.hasOwn(commands, name)) commands[name](el, args);
}
const attr: Record<string, string> = {
  class: "className",
  for: "htmlFor",
  tabindex: "tabIndex",
  maxlength: "maxLength",
  readonly: "readOnly",
  autocomplete: "autoComplete",
  colspan: "colSpan",
  rowspan: "rowSpan",
  autofocus: "autoFocus",
  checked: "defaultChecked",
};
const bool = [
  "disabled",
  "checked",
  "required",
  "multiple",
  "readonly",
  "open",
  "autofocus",
  "hidden",
];
const camel = (s: string) => s.replace(/-([a-z])/g, (_, x) => x.toUpperCase());
function node(n: Node, key: number): ReactNode {
  if (n.nodeType === 3) return n.textContent?.trim() ? n.textContent : null;
  if (!(n instanceof Element)) return null;
  const t = n.localName;
  if (["script", "iframe", "object", "embed", "style"].includes(t)) return null;
  const props: Record<string, unknown> = { key };
  const control = n as HTMLInputElement;
  for (const a of Array.from(n.attributes)) {
    const k = a.name;
    if (
      k.startsWith("on") ||
      k === "selected" ||
      k === "style" ||
      k === "data-click" ||
      k === "data-change"
    )
      continue;
    const name =
      k === "value" && t === "input"
        ? "defaultValue"
        : (attr[k] ??
          (n.namespaceURI?.includes("svg") && !k.startsWith("aria-")
            ? camel(k)
            : k));
    props[name] = bool.includes(k) ? true : a.value;
  }
  if (control.style?.length)
    props.style = Object.fromEntries(
      Array.from(control.style).map((k) => [
        k.startsWith("--") ? k : camel(k),
        control.style.getPropertyValue(k),
      ]),
    );
  const { click, change, action, form, v } = control.dataset;
  if (action)
    props.onClick = (e: React.MouseEvent<HTMLInputElement>) => {
      e.preventDefault();
      actions[action]?.(v || "", e.currentTarget, e);
    };
  if (form)
    props.onSubmit = (e: React.SubmitEvent<HTMLFormElement>) => {
      e.preventDefault();
      const f = e.currentTarget;
      if (f.reportValidity())
        forms[form]?.(Object.fromEntries(new FormData(f)), f, v || "");
    };
  if (click)
    props.onClick = (e: React.MouseEvent<HTMLInputElement>) =>
      dispatch(click, e.currentTarget);
  if (change)
    props.onChange = (e: React.ChangeEvent<HTMLInputElement>) =>
      dispatch(change, e.currentTarget);
  if (t === "select") props.defaultValue = (n as HTMLSelectElement).value;
  if (t === "textarea") props.defaultValue = n.textContent;
  return createElement(
    t,
    props,
    ...(t === "textarea" ? [] : Array.from(n.childNodes).map(node)),
  );
}
export function Template({
  source,
  tabs = false,
}: {
  source: string;
  tabs?: boolean;
}) {
  // 원본 시안의 마크업을 React 요소로 변환한다. 문자열 이벤트나 스크립트를 실행하지 않는다.
  const doc = new DOMParser().parseFromString("<body>" + source, "text/html");
  const nodes = Array.from(doc.body.childNodes);
  const i = nodes.findIndex(
    (n) => n instanceof Element && n.classList.contains("page-heading"),
  );
  const c = opsCurrent();
  const agent = new URLSearchParams(location.hash.split("?")[1]).get("agent");
  const nav =
    tabs && c && c.tabs.length > 1 ? (
      <nav className="opsSubnav" aria-label={c.title}>
        {c.tabs.map(([k, t]: string[]) => (
          <a
            key={k}
            href={
              "#/ops/" +
              k +
              (agent && ["models", "prompts"].includes(k)
                ? "?agent=" + encodeURIComponent(agent)
                : "")
            }
            aria-current={k === c.tab[0] ? "page" : undefined}
          >
            {t}
          </a>
        ))}
      </nav>
    ) : null;
  return (
    <>
      {i < 0 && nav}
      {nodes.map((n, j) => (
        <Fragment key={j}>
          {node(n, j)}
          {j === i && nav}
        </Fragment>
      ))}
    </>
  );
}
type ScreenProps = {
  source: string;
  route: string;
  title: string;
  description: string;
  feature?: string;
  action?: string;
};
export function Screen({
  source,
  route,
  title,
  description,
  feature,
  action,
}: ScreenProps) {
  const guide = guideFor("/ops/" + route);
  const pos = source.indexOf('<div class="ib-cards');
  const content =
    pos < 0 ? source : source.slice(0, pos) + guide + source.slice(pos);
  if (!title) return <Template source={content} tabs />;
  return (
    <>
      <div className="page-heading">
        <div>
          <h1>{title}</h1>
          <p>{description}</p>
        </div>
        {feature ? (
          <span className="badge info">
            <Template source={icon("circle-dot", 13)} />
            {feature} · 시연
          </span>
        ) : (
          action && <Template source={action} />
        )}
      </div>
      <Template source="" tabs />
      {feature ? (
        <div className="ox">
          <Template key={content} source={content} />
        </div>
      ) : (
        <Template key={content} source={content} />
      )}
    </>
  );
}
let dialogRoot: ReturnType<typeof createRoot> | undefined;
let serial = 0;
export function renderModal(el: HTMLDialogElement, source: string) {
  dialogRoot ??= createRoot(el);
  flushSync(() =>
    dialogRoot!.render(<Template key={++serial} source={source} />),
  );
}
