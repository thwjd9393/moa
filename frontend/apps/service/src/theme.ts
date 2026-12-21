export const presets: [string, string, string, string, number?][] = [
  ["라이트", "f8f8fc", "c18dfd", "c18dfd", 0],
  ["다크", "191820", "c18dfd", "c18dfd", 0],
  ["로즈 누아", "1f1519", "ef87ad", "ff995d"],
  ["코발트", "f5f8ff", "2554ee", "60b8ff"],
  ["글레이셔", "091526", "54e8ff", "547aff"],
  ["말차", "f7f6ed", "21654a", "b4d868"],
  ["시트러스", "151618", "d2fa53", "44d8ab"],
  ["살구", "fff6ec", "ae4727", "ffb458"],
  ["자수정", "181229", "c8a4ff", "fb76be"],
  ["노르딕", "ebf4f6", "006d76", "5bddbd"],
  ["엠버", "191a1f", "ff8055", "ffd366"],
  ["라벤더", "f6f3ff", "6841cb", "ddaaff"],
  ["오로라", "071c20", "56f5be", "9a75ff"],
  ["선셋", "24152c", "ffac70", "e74ccc"],
];
export const fields = ["base", "accent", "glow"] as const;
export const palette = ([
  _name,
  a,
  b,
  c,
  power = 36,
]: (typeof presets)[number]) => ({
  base: "#" + a,
  accent: "#" + b,
  glow: "#" + c,
  power,
  balance: 50,
});

export const nameOf = (p: Theme) =>
  !p || p.off
    ? "기본"
    : presets.find((x) => fields.every((k) => palette(x)[k] === p[k]))?.[0] ||
      "나만의 조합";
export type Theme = ReturnType<typeof palette> & { off?: boolean };
const root = document.documentElement;
const rgb = (h: string) =>
  h
    .slice(1)
    .match(/../g)!
    .map((x) => parseInt(x, 16));
const mix = (a: string, b: string, t: number) => {
  const y = rgb(b);
  return (
    "#" +
    rgb(a)
      .map((v, i) =>
        Math.round(v + (y[i] - v) * t)
          .toString(16)
          .padStart(2, "0"),
      )
      .join("")
  );
};
const lum = (h: string) =>
  rgb(h).reduce((sum, n, i) => {
    const x = n / 255;
    return (
      sum +
      [0.2126, 0.7152, 0.0722][i] *
        (x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4)
    );
  }, 0);
const white = "#ffffff",
  black = "#000000";
const contrast = (a: string, b: string) =>
  (Math.max(lum(a), lum(b)) + 0.05) / (Math.min(lum(a), lum(b)) + 0.05);
/* a를 ink 쪽으로 옮겨 가며 backs의 모든 면에서 target을 넘는 첫 색을 고른다 */
function readable(a: string, backs: string[], ink: string, target = 4.5) {
  for (let i = 0; i <= 100; i += 4) {
    const c = mix(a, ink, i / 100);
    if (backs.every((b) => contrast(c, b) >= target)) return c;
  }
  return ink;
}
/* 면에 포인트 색을 섞되 ink 글자가 4.6을 넘는 만큼만 섞는다 */
function tint(surface: string, color: string, t: number, ink: string) {
  for (; t > 0.01; t -= 0.01) {
    const c = mix(surface, color, t);
    if (contrast(ink, c) >= 4.6) return c;
  }
  return surface;
}
const names = new Set<string>();

export function apply(p: Theme) {
  if (!p || p.off) {
    delete root.dataset.ambient;
    names.forEach((n) => root.style.removeProperty(n));
    root.dataset.theme = "light";
    root.dataset.tone = "base";
    return;
  }
  const { base, accent, glow, power, balance } = p;
  const dark = lum(base) < 0.179,
    ink = dark ? white : black;
  const surface = mix(base, dark ? black : white, 0.15);
  const primary = readable(accent, [surface], ink, 3.1);
  const subtle = tint(surface, accent, 0.075, ink),
    selected = tint(surface, accent, 0.17, ink),
    band = tint(surface, accent, 0.16, ink),
    mint = tint(surface, glow, 0.18, ink),
    backs = [base, surface, subtle, selected, band];
  const vars: Record<string, string | number> = {
    app: base,
    surface,
    subtle,
    selected,
    line: mix(surface, ink, 0.18),
    input: readable(mix(surface, ink, 0.46), [surface], ink, 3.1),
    ink: readable(mix(ink, surface, 0.04), backs, ink),
    text: readable(mix(ink, surface, 0.09), [...backs, mint], ink),
    sub: readable(mix(ink, surface, 0.23), backs, ink),
    muted: readable(mix(ink, surface, 0.39), backs, ink),
    primary,
    hover: mix(primary, ink, 0.09),
    link: readable(accent, backs, ink),
    accent,
    band,
    pink: accent,
    chart: primary,
    blossom: glow,
    mint,
    panel: "0 12px 40px #0002",
    "amb-on": lum(primary) < 0.179 ? white : black,
    "amb-other": glow,
    "amb-left": (power * (100 - balance)) / 200 + "%",
    "amb-right": (power * balance) / 200 + "%",
    "amb-power": power / 100,
  };
  root.dataset.theme = dark ? "dark" : "light";
  root.dataset.tone = "base";
  root.dataset.ambient = "on";
  /* 상태 · 채널 글자는 색조를 두고 밝기만 옮긴다. 모드의 원래 값을 읽어야 하므로 앞서 덮은 값을 먼저 지운다 */
  ["good", "warn", "bad"].forEach((k) => root.style.removeProperty("--" + k));
  const css = getComputedStyle(root),
    val = (k: string) => css.getPropertyValue("--" + k).trim(),
    hex = /^#[0-9a-f]{6}$/i;
  for (const k of ["good", "warn", "bad"]) {
    const c = val(k),
      bg = val(k + "-bg");
    if (hex.test(c))
      vars[k] = readable(c, hex.test(bg) ? [...backs, bg] : backs, ink);
  }
  for (const [k, c] of [
    ["ig", "#b4306a"],
    ["yt", "#c4302b"],
    ["fb", "#1b5fc4"],
  ])
    vars["amb-" + k] = readable(c, backs, ink);
  for (const [key, v] of Object.entries(vars)) {
    names.add("--" + key);
    root.style.setProperty("--" + key, String(v));
  }
}
