import { useLayoutEffect, useState } from "react";
import { fields, presets, palette, nameOf, apply, type Theme } from "./theme";
export const plain: Theme = {
  ...palette(["기본", "1f1519", "e0709a", "ff8db1", 0]),
  off: true,
};
export function Ambient({
  theme,
  close,
  save,
}: {
  theme: Theme;
  close: () => void;
  save: (p: Theme) => void;
}) {
  const [v, set] = useState(theme);
  useLayoutEffect(() => {
    apply(v);
    return () => apply(theme);
  }, [v, theme]);
  function tile(p: (typeof presets)[number]) {
    const [name, a, b, c] = p;
    return (
      <button
        key={name}
        aria-pressed={name === nameOf(v)}
        onClick={() => set(name === "기본" ? plain : palette(p))}
      >
        <i
          style={{
            background:
              "linear-gradient(115deg,#" +
              a +
              " 44%,#" +
              b +
              " 45% 72%,#" +
              c +
              " 73%)",
          }}
        />
        {name}
      </button>
    );
  }
  return (
    <>
      <header>
        <div>
          <small>환경설정　/　화면</small>
          <h2 id="amb-title">앰비언트 컬러</h2>
        </div>
        <button data-do="close" onClick={close} aria-label="닫기">
          ✕
        </button>
      </header>
      <section>
        <div className="amb-preview">
          <strong id="amb-name">{nameOf(v)}</strong>
          <span>MOA Studio</span>
        </div>
        <h3>화면 밝기</h3>
        <div className="amb-grid amb-base">
          {tile(["기본", "1f1519", "e0709a", "ff8db1"])}
          {presets.slice(0, 2).map(tile)}
        </div>
        <h3>컬러 프리셋</h3>
        <div className="amb-grid">{presets.slice(2).map(tile)}</div>
        <h3>직접 조합</h3>
        {fields.map((k, i) => {
          const label = ["베이스", "포인트", "보조 조명"][i];
          return (
            <label className="amb-color" key={k}>
              <input
                type="color"
                value={v[k]}
                onChange={(e) => set({ ...v, off: false, [k]: e.target.value })}
              />
              {label}
              <input
                type="text"
                aria-label={label + " HEX"}
                maxLength={7}
                key={v[k]}
                defaultValue={v[k].toUpperCase()}
                onBlur={(e) => {
                  const hex = e.target.value.replace(/^#/, "");
                  if (/^[a-f0-9]{6}$/i.test(hex))
                    set({ ...v, off: false, [k]: "#" + hex.toLowerCase() });
                  else e.target.value = v[k];
                }}
                onKeyDown={(e) => {
                  if (e.key === "Enter") e.currentTarget.blur();
                }}
              />
            </label>
          );
        })}
        {(["power", "balance"] as const).map((k) => (
          <label key={k} className="amb-range">
            {k === "power" ? "조명 밝기" : "빛의 비율"}
            <output>
              {k === "power"
                ? v.power + "%"
                : 100 - v.balance + " / " + v.balance}
            </output>
            <input
              type="range"
              min="0"
              max="100"
              value={v[k]}
              onChange={(e) =>
                set({ ...v, off: false, [k]: Number(e.target.value) })
              }
            />
          </label>
        ))}
        <div className="amb-ends">
          <span>포인트</span>
          <span>보조 조명</span>
        </div>
        <p>
          변경한 색이 화면에 바로 보입니다. 글자와 버튼 색은 읽기 쉽게 자동
          조정됩니다.
        </p>
      </section>
      <footer>
        <button data-do="reset" onClick={() => save(plain)}>
          기본 화면으로
        </button>
        <button data-do="close" onClick={close}>
          취소
        </button>
        <button data-do="save" onClick={() => save(v)}>
          저장
        </button>
      </footer>
    </>
  );
}
