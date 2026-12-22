import * as I from "../../../Icons";
import type { Action } from "../../../demo";
export function WeekControls({ act, stamp }: { act: Action; stamp: string }) {
  return (
    <>
      <div className="lv-head">
        <div className="lv-heading">
          <I.CalendarDays21 />
          <h2>마케팅 캘린더</h2>
        </div>
        <button
          type="button"
          className="lv-text lv-month"
          onClick={() => act("hcCalendar", "")}
        >
          <I.CalendarDays16 />
          월간 보기
        </button>
      </div>
      <div className="lv-weekbar">
        <b>{stamp}</b>
        <div className="lv-inline">
          <button
            type="button"
            className="lv-today"
            onClick={() => act("lvWeek", "0")}
          >
            오늘
          </button>
          <button
            className="iconbtn"
            type="button"
            aria-label="이전 주"
            title="이전 주"
            onClick={() => act("lvWeek", "-1")}
          >
            <I.ChevronLeft18 />
          </button>
          <button
            className="iconbtn"
            type="button"
            aria-label="다음 주"
            title="다음 주"
            onClick={() => act("lvWeek", "1")}
          >
            <I.ChevronRight18 />
          </button>
        </div>
      </div>
    </>
  );
}
