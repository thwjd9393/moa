import { guideFor } from "./Guide";
import { Fragment, type ReactNode } from "react";
import { createRoot } from "react-dom/client";
import { flushSync } from "react-dom";
import { commands, opsCurrent, path, icon } from "./store";

export function dispatch(
  code: string,
  el: HTMLButtonElement | HTMLSelectElement,
) {
  const [name, ...args] = code.split("|");
  if (name === "agent") {
    location.hash =
      path() + (el.value ? "?agent=" + encodeURIComponent(el.value) : "");
    return;
  }
  if (Object.hasOwn(commands, name)) commands[name](el, args);
}
function Tabs() {
  const c = opsCurrent();
  const agent = new URLSearchParams(location.hash.split("?")[1]).get("agent");
  const nav =
    c && c.tabs.length > 1 ? (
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
  return nav;
}
type ScreenProps = {
  source: ReactNode;
  route: string;
  title: string;
  description: string;
  feature?: string;
  action?: ReactNode;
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
  const content = (
    <>
      {guide}
      {source}
    </>
  );
  return (
    <>
      <div className="page-heading">
        <div>
          <h1>{title}</h1>
          <p>{description}</p>
        </div>
        {feature ? (
          <span className="badge info">
            {icon("circle-dot", 13)}
            {feature} · 시연
          </span>
        ) : (
          action
        )}
      </div>
      <Tabs />
      {feature ? <div className="ox">{content}</div> : content}
    </>
  );
}
let dialogRoot: ReturnType<typeof createRoot> | undefined;
let serial = 0;
export function renderModal(el: HTMLDialogElement, source: ReactNode) {
  dialogRoot ??= createRoot(el);
  flushSync(() =>
    dialogRoot!.render(<Fragment key={++serial}>{source}</Fragment>),
  );
}
