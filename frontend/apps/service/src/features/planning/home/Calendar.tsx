import { useState } from "react";
import { WeekControls } from "./WeekControls";
import type { Campaign } from "./campaigns";
import type { Action } from "../../../demo";
const today = "2026-06-03";
const date = (s: string) => new Date(s + "T00:00:00Z");
const id = (d: Date) => d.toISOString().slice(0, 10);
const add = (s: string, n: number) => id(new Date(+date(s) + 86400000 * n));
const days = (s: string) => Array.from({ length: 7 }, (_, i) => add(s, i));
const fmt = (s: string) => s.slice(5).replace("-", ".");
const pretty = (s: string) =>
  Number(s.slice(5, 7)) + "월 " + Number(s.slice(8)) + "일";
const week = "월화수목금토일";
type Props = { list: Campaign[]; act: Action };
const between = (list: Campaign[], a: string, z: string) =>
  list
    .filter((c) => c.start <= z && c.end >= a)
    .sort((a, b) => a.end.localeCompare(b.end));
function bars(events: Campaign[], dates: string[], act: Action, month = "") {
  return events.map((c, i) => {
    const valid = (s: string) =>
      s >= c.start && s <= c.end && s.startsWith(month);
    const x = dates.findIndex(valid),
      y = dates.findLastIndex(valid);
    if (x < 0) return null;
    const continuation = month
      ? (c.start < dates[x] ? " continued" : "") +
        (c.end > dates[y] ? " continues" : "")
      : "";
    return (
      <button
        key={c.id}
        className={
          (month ? "range" : "lv-event") + " fill" + c.color + continuation
        }
        style={{
          gridColumn: x + 1 + "/" + (y + 2),
          gridRow: i + (month ? 2 : 1),
        }}
        title={c.name + " · " + fmt(c.start) + " – " + fmt(c.end)}
        onClick={() => act(month ? "fromMonth" : "peek", c.id)}
      >
        {month ? c.name : <span>{c.name}</span>}
      </button>
    );
  });
}
export function Calendar({ list, act }: Props) {
  const [offset, set] = useState(0);
  const dates = days(add("2026-06-01", offset * 7)),
    a = dates[0],
    z = dates[6],
    events = between(list, a, z);
  const stamp =
    (a.slice(0, 4) === "2026" ? "" : a.slice(0, 4) + "년 ") +
    pretty(a) +
    " – " +
    (a.slice(0, 7) === z.slice(0, 7) ? Number(z.slice(8)) + "일" : pretty(z));
  return (
    <section className="lv-panel lv-week">
      <WeekControls
        stamp={stamp}
        act={(key, v) =>
          key === "lvWeek"
            ? set(v === "0" ? 0 : offset + Number(v))
            : act("month", dates[2])
        }
      />
      <div className="lv-weekbody">
        <div className="lv-dates">
          {dates.map((s, i) => (
            <button
              key={s}
              className={
                "lv-day " +
                (s === today ? "lv-now " : "") +
                (i > 4 ? "lv-weekend" : "")
              }
              onClick={() => act("day", s)}
              aria-current={s === today ? "date" : undefined}
              aria-label={
                s.slice(0, 4) +
                "년 " +
                pretty(s) +
                " " +
                week[i] +
                "요일 일정 보기"
              }
            >
              <span>{week[i]}</span>
              <b>{Number(s.slice(8))}</b>
            </button>
          ))}
        </div>
        <div className="lv-tracks">
          {dates.map((s, i) => (
            <i
              key={s}
              style={{ gridColumn: i + 1, gridRow: "1/5" }}
              className={s === today ? "lv-today-bg" : ""}
            />
          ))}
          {bars(events.slice(0, 4), dates, act)}
          {!events.length && (
            <p className="lv-empty">이번 주에 예정된 캠페인이 없어요.</p>
          )}
        </div>
      </div>
      {events.length > 4 && (
        <button className="lv-text" onClick={() => act("month", dates[2])}>
          +{events.length - 4}개 더보기
        </button>
      )}
    </section>
  );
}
export function Month({
  list,
  act,
  month,
  day,
}: Props & { month: string; day: string }) {
  const a = month + "-01",
    year = +month.slice(0, 4),
    m = +month.slice(5);
  const z = id(new Date(Date.UTC(year, m, 0))),
    start = add(a, -((date(a).getUTCDay() + 6) % 7));
  const events = between(list, a, z),
    selected = day ? between(events, day, day) : events;
  const move = (n: number) =>
    act("month", n ? id(new Date(Date.UTC(year, m + n - 1, 1))) : today);
  const rows = [];
  for (let s = start; s <= z; s = add(s, 7)) {
    const dates = days(s);
    rows.push(
      <div key={s} className="cal-week">
        {dates.map((d, j) =>
          d.startsWith(month) ? (
            <button
              key={d}
              className={
                "date-pick" +
                (d === today ? " is-today" : "") +
                (day === d ? " is-pick" : "")
              }
              style={{ gridColumn: j + 1, gridRow: 1 }}
              aria-pressed={day === d}
              aria-label={pretty(d) + " 일정"}
              onClick={() => act(day === d ? "month" : "day", d)}
            >
              <span>{Number(d.slice(8))}</span>
            </button>
          ) : (
            <span className="no-day" key={d} />
          ),
        )}
        {bars(between(events, s, dates[6]), dates, act, month)}
      </div>,
    );
  }
  return (
    <div className="cal-wrap">
      <div className="cal-nav">
        <div>
          <button className="ch-quiet" onClick={() => move(-1)}>
            ‹ 이전
          </button>
          <strong>
            {year}년 {m}월
          </strong>
          <button className="ch-quiet" onClick={() => move(1)}>
            다음 ›
          </button>
        </div>
        <button className="ch-quiet" onClick={() => move(0)}>
          이번 달
        </button>
      </div>
      <div className="cal-grid">
        <div className="cal-dow">
          {[...week].map((d) => (
            <span key={d}>{d}</span>
          ))}
        </div>
        {rows}
      </div>
      <div className="cal-caption">
        <b>
          {day ? fmt(day) + "에 진행하는" : m + "월"} 캠페인 {selected.length}개
        </b>
        {day ? (
          <button className="ch-quiet" onClick={() => act("month", a)}>
            월 전체 보기
          </button>
        ) : (
          <small>날짜를 누르면 그날의 일정을 볼 수 있어요.</small>
        )}
      </div>
      {selected.map((c) => (
        <button
          key={c.id}
          className="cal-item"
          onClick={() => act("fromMonth", c.id)}
        >
          <i className={"fill" + c.color} />
          <b>{c.name}</b>
          <small>
            {fmt(c.start)} – {fmt(c.end)}
          </small>
          <span>{c.start > today ? "진행 예정" : "진행 중"}</span>›
        </button>
      ))}
      {!selected.length && (
        <p className="cal-empty">
          이 기간에 진행 예정이거나 진행 중인 캠페인이 없어요.
        </p>
      )}
    </div>
  );
}
export function Peek({ c, back }: { c: Campaign; back?: () => void }) {
  const planned = c.start > today;
  return (
    <div className="lv-pop">
      <div className="lv-inline">
        <span className={"lv-status fill" + c.color}>
          {planned ? "진행 예정" : "진행 중"}
        </span>
        <span className="lv-faint">
          {planned ? "시작 " : ""}D-
          {(+date(planned ? c.start : c.end) - +date(today)) / 86400000}
        </span>
      </div>
      <h3>{c.name}</h3>
      <p>{c.goal}</p>
      {Object.entries({
        "캠페인 기간": (c.start + " – " + c.end).replaceAll("-", "."),
        "목표 지표": c.metric,
        총예산: c.cost,
        "마케팅 수단": c.channel,
      }).map(([k, v]) => (
        <div key={k} className="fact">
          <span>{k}</span>
          <strong>{v}</strong>
        </div>
      ))}
      <div className="lv-actions">
        {back && (
          <button className="lv-text" onClick={back}>
            ← 월간 보기
          </button>
        )}
        <a className="secondary" href={"#/campaigns/" + c.id}>
          캠페인 상세
        </a>
        {!planned && (
          <a className="primary" href={"#/performance/brief/" + c.id}>
            상세 성과 →
          </a>
        )}
      </div>
    </div>
  );
}
