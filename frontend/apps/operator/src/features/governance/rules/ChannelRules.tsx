import {
  db,
  persist,
  esc,
  icon,
  badge,
  btn,
  ensureCT,
  CT_CH,
  ui,
  pageTitle,
  sourceTag,
  kpis,
  kpi,
  heading,
  link,
  actions,
  dialog,
  form,
  input,
  select,
  submit,
  forms,
  err,
  changed,
  notify,
} from "../../../store";
import { oxScope } from "./Policies";
import { fmt } from "../../operations/service_state/ServiceStatus";
import { Screen, Template } from "../../../Template";
export const crVer = () => {
  if (!db.crVer) {
    db.crVer = [
      {
        v: 3,
        at: "6. 2. 14:20",
        ch: "쿠팡",
        what: '대표 이미지 금지 요소에 "흰 배경 외 배경" 추가',
      },
      {
        v: 2,
        at: "5. 27. 10:05",
        ch: "인스타그램 피드",
        what: "피드 이미지 비율을 4:5로 변경",
      },
      {
        v: 1,
        at: "5. 20. 09:30",
        ch: "전체",
        what: "규정표 처음 등록 · 원문 확인 전이라 모두 확인 필요",
      },
    ];
    persist();
  }
  return db.crVer;
};
export const curV = () => crVer()[0].v;
export const bump = (ch: any, what: any) => {
  crVer().unshift({
    v: curV() + 1,
    at: "6. 3. " + new Date().toTimeString().slice(0, 5),
    ch,
    what,
  });
};
export const ratioBox = (r: any) => {
  const m = /^(\d+):(\d+)$/.exec(r.ratio || "");
  return m ? `${m[1]} / ${m[2]}` : r.ratio ? "1 / 2.2" : "1 / 1";
};
export const miss = (v: any) =>
  v ? esc(v) : '<span class="ops-miss">미입력</span>';
export const setTile = (r: any) =>
  `<figure class="ops-tile"><span class="ops-shape ${/^\d+:\d+$/.test(r.ratio || "") ? "" : "free"}" style="aspect-ratio:${ratioBox(r)}">${r.ban ? `<i title="금지 요소 있음">${icon("circle-x", 13)}</i>` : ""}<b>×${r.need}</b></span><figcaption><b>${esc(r.kind)}</b><small>${esc(r.size)}${r.ratio ? " · " + esc(r.ratio) : ""}</small></figcaption></figure>`;
export const row = (
  ch: any,
  r: any,
) => `<tr><td><b>${esc(r.kind)}</b><small class="ops-sub">${r.need}장</small></td>
  <td data-l="규격"><span class="ops-spec"><span>${esc(r.size)}${r.ratio ? " · " + esc(r.ratio) : ""}</span><span class="ops-sub">용량 ${miss(r.cap)} · 형식 ${miss(r.fmt)}</span></span></td>
  <td data-l="금지 요소">${
    r.ban
      ? `<span class="ops-bans">${r.ban
          .split(" · ")
          .map((b: any) => `<span>${icon("circle-x", 12)}${esc(b)}</span>`)
          .join("")}</span>`
      : '<small class="ops-mut">없음</small>'
  }</td>
  <td data-l="문구 분량">${miss(r.copy)}</td>
  <td data-l="근거"><span class="ops-spec"><span>${r.asOf ? esc(r.asOf) : '<span class="ops-miss">기준일 없음</span>'}</span><span>${r.url ? `<a class="textlink" href="${esc(r.url)}" target="_blank" rel="noopener">원문 ${icon("external-link", 12)}</a>` : '<span class="ops-miss">원문 링크 없음</span>'}</span></span></td>
  <td data-l="확인 상태">${badge(r.state, r.state === "확인됨" ? "ok" : "warn")}<small class="ops-sub">${r.state === "확인됨" ? "판정 · 위반 시 처리대로" : "판정 · 경고만"}</small></td>
  <td><span class="inline ops-rowact">${btn("opsCrEdit", "값 고치기", ch + "|" + r.id, "mini", "pencil")}</span></td></tr>`;

function body() {
  ensureCT();
  const ch = CT_CH.includes(ui.filter.crch) ? ui.filter.crch : CT_CH[0],
    rows = db.chRules[ch] || [],
    all = CT_CH.flatMap((c) => db.chRules[c] || []),
    ok = all.filter((r) => r.state === "확인됨").length,
    V = crVer();
  return (
    "" +
    (typeof oxScope === "function"
      ? oxScope(
          [
            "규격 · 용량 · 형식 · 장수 고치기",
            "금지 요소 · 문구 분량 고치기",
            "기준일 · 원문 링크 · 확인 상태 고치기",
          ],
          ["새 채널 등록", "이미지 항목 추가 · 삭제", "판정 방식 변경"],
        )
      : "") +
    kpis([
      kpi(
        "ink",
        "채널",
        CT_CH.filter((c) => (db.chRules[c] || []).length).length + "개",
        CT_CH.filter((c) => (db.chRules[c] || []).length).join(" · ") ||
          "규정이 있는 채널 없음",
      ),
      kpi(
        "ink",
        "규정 항목",
        all.length + "개",
        "이미지 " +
          all.reduce((a, r) => a + Number(r.need || 0), 0) +
          "장 기준",
      ),
      kpi(
        ok ? "ok" : "warn",
        "확인됨",
        ok + "개",
        "원문과 기준일을 확인한 항목",
      ),
      kpi(
        all.length - ok ? "warn" : "ok",
        "확인 필요",
        all.length - ok + "개",
        "판정에서 차단 대신 경고로만 써요",
      ),
    ]) +
    `<div class="ops-tabs" role="tablist">${CT_CH.map((c) => {
      const L = db.chRules[c] || [],
        w = L.filter((r: any) => r.state !== "확인됨").length;
      return `<button role="tab" aria-selected="${c === ch}" class="${c === ch ? "on" : ""}" data-action="filter" data-v="crch|${c}">${c}<em>${L.length}</em>${w ? '<i class="dot warn"></i>' : ""}</button>`;
    }).join("")}</div>` +
    (rows.length
      ? `<div class="split ops-mid ops-mtop ops-crtop"><section class="paper stack">${heading(ch + " 이미지 세트", "<small>상품 1개 등록에 필요한 이미지</small>")}<div class="ops-tiles">${rows.map(setTile).join("")}</div><small class="ops-note">${icon("circle-x", 13)}표시는 금지 요소가 있는 이미지예요. 숫자는 필요한 장수예요.</small></section>
  <section class="paper stack">${heading("판정에 쓰는 방식", "<small>RULE-043 · DEC-097</small>")}<div class="ops-judge"><div class="ok"><span class="tile leaf">${icon("badge-check", 16)}</span><span><b>확인됨</b><small>원문과 기준일을 확인한 값. 위반하면 위반 시 처리(등록 차단 · 수정 권고 · 경고)대로 판정해요</small></span></div><div class="warn"><span class="tile gold">${icon("triangle-alert", 16)}</span><span><b>확인 필요</b><small>원문 링크나 기준일이 없는 값. 판정에서 차단하지 않고 경고로만 보여요</small></span></div><div><span class="tile sky">${icon("history", 16)}</span><span><b>바꾸면 새 버전</b><small>저장하면 규정표 v${curV() + 1}이 되고 다음 검수부터 적용해요. 지난 검수 결과는 바뀌지 않아요</small></span></div></div>${link("/content/new", "고객사 화면에서 보기 · 제작 요청서", "textlink", "arrow-right")}</section></div>
  <section class="paper">${heading(ch + " 규정 항목 " + rows.length + "개", "<small>값을 고치면 새 버전이 돼요</small>")}<div class="tablewrap"><table class="data-table ops-crt"><thead><tr><th>이미지</th><th>규격</th><th>금지 요소</th><th>문구 분량</th><th>근거</th><th>확인 상태</th><th></th></tr></thead><tbody>${rows.map((r: any) => row(ch, r)).join("")}</tbody></table></div></section>`
      : `<section class="paper"><div class="ops-empty">${icon("list-checks", 22)}<b>${esc(ch)} 규정이 없어요</b><small>규정이 없는 채널은 고객사 콘텐츠 제작 화면의 채널 목록에서 숨겨져요.</small></div></section>`) +
    `<section class="paper stack ops-mid">${heading("변경 이력", "<small>최근 " + Math.min(V.length, 6) + "건</small>")}<ol class="ops-ver">${V.slice(
      0,
      6,
    )
      .map(
        (x: any, i: any) =>
          `<li class="${i ? "" : "now"}"><span class="ops-vn">v${x.v}</span><span><b>${esc(x.what)}</b><small>${esc(x.ch)} · ${x.at} · MOA 운영자</small></span>${i ? "" : badge("현재", "ok")}</li>`,
      )
      .join("")}</ol></section>`
  );
}

actions.opsCrEdit = (v: any) => {
  const [ch, id] = v.split("|"),
    r = (db.chRules[ch] || []).find((x: any) => x.id === id);
  if (!r) return;
  dialog(
    `${ch} · ${r.kind}`,
    form(
      "opsCrEdit",
      `<div class="fields">${input("크기", "size", r.size)}${input("비율", "ratio", r.ratio || "", { required: false })}</div><div class="fields">${input("용량", "cap", r.cap || "", { required: false })}${input("형식", "fmt", r.fmt || "", { required: false })}</div><div class="fields">${input("장수", "need", r.need, { type: "number", min: 1, max: 10 })}${input("문구 분량", "copy", r.copy || "", { required: false })}</div>` +
        input("금지 요소( · 로 구분)", "ban", r.ban || "", {
          required: false,
        }) +
        `<div class="fields">${input("기준일", "asOf", r.asOf || "", { type: "date", required: false })}${input("원문 링크", "url", r.url || "", { type: "url", required: false })}</div>` +
        select(
          "확인 상태",
          "state",
          [
            ["확인 필요", "확인 필요"],
            ["확인됨", "확인됨"],
          ],
          r.state,
        ) +
        `<p class="formhint">원문 링크와 기준일이 없으면 ‘확인 필요’로 저장해요. 저장하면 규정표 v${curV() + 1}이 되고 다음 검수부터 적용해요.</p>` +
        submit("새 버전으로 저장"),
      v,
    ),
  );
};
forms.opsCrEdit = (d: any, f: any, v: any) => {
  const [ch, id] = v.split("|"),
    r = (db.chRules[ch] || []).find((x: any) => x.id === id);
  if (!r) return err(f, "항목을 찾지 못했어요. 입력은 그대로 남아 있어요.");
  const keys = [
      "size",
      "ratio",
      "cap",
      "fmt",
      "copy",
      "ban",
      "asOf",
      "url",
      "state",
    ],
    chg = keys
      .filter((k) => String(r[k] || "") !== String(d[k] || ""))
      .concat(Number(d.need) !== Number(r.need) ? ["need"] : []);
  if (!chg.length) return err(f, "바뀐 값이 없어요.");
  const want = d.state;
  Object.assign(r, d, { need: Number(d.need) });
  if (!d.url || !d.asOf) r.state = "확인 필요";
  const L = {
    size: "크기",
    ratio: "비율",
    cap: "용량",
    fmt: "형식",
    copy: "문구 분량",
    ban: "금지 요소",
    asOf: "기준일",
    url: "원문 링크",
    state: "확인 상태",
    need: "장수",
  };
  bump(
    ch,
    r.kind +
      " · " +
      chg.map((k) => (L as Record<string, any>)[k]).join(" · ") +
      " 변경",
  );
  changed(
    want === "확인됨" && r.state !== "확인됨"
      ? "원문 링크나 기준일이 없어 ‘확인 필요’로 저장했어요 · 규정표 v" + curV()
      : "규정표 v" + curV() + "로 저장했어요. 다음 검수부터 적용해요.",
  );
};
actions.opsCrDel = (v: any) => {
  const [ch, id] = v.split("|"),
    r = (db.chRules[ch] || []).find((x: any) => x.id === id);
  if (!r) return;
  dialog(
    "규정 항목을 지울까요?",
    `<div class="stack"><p><b>${esc(ch)} · ${esc(r.kind)}</b> 항목을 지워요.</p><ul class="ops-imp"><li>${icon("history", 14)}규정표 v${curV() + 1}이 되고 다음 검수부터 이 이미지는 세트에서 빠져요</li><li>${icon("shield-check", 14)}지난 검수 결과와 변경 이력은 그대로 남아요</li>${(db.chRules[ch] || []).length === 1 ? `<li>${icon("triangle-alert", 14)}마지막 항목이라 이 채널은 고객사 채널 목록에서 숨겨져요</li>` : ""}</ul><div class="inline">${btn("close", "취소", "", "secondary")}${btn("opsCrDelOk", "지우기", v, "primary", "x")}</div></div>`,
  );
};
actions.opsCrDelOk = (v: any) => {
  const [ch, id] = v.split("|"),
    r = (db.chRules[ch] || []).find((x: any) => x.id === id);
  if (!r) return;
  db.chRules[ch] = db.chRules[ch].filter((x: any) => x.id !== id);
  bump(ch, r.kind + " 항목 삭제");
  /* 2026-12-16 ops 검토: 항목 추가 · 삭제와 새 채널 등록은 개발 반영으로만 · 아래에서 잠근다 */ changed(
    "규정표 v" +
      curV() +
      " · " +
      r.kind +
      " 항목을 지웠어요. 다음 검수부터 적용해요.",
  );
};
actions.opsCrDel = actions.opsCrDelOk = () =>
  notify("이미지 항목 추가 · 삭제와 새 채널 등록은 개발 반영으로만 해요.");

export function ChannelRulesPage() {
  return (
    <Screen
      route="channel-rules"
      title="채널 콘텐츠 규정표"
      description="채널별 상품 등록 이미지 세트 · 규격 · 금지 요소 · 문구 분량 · 고객사는 조회만 해요"
      action={`<div class="inline">${badge("규정표 v" + curV(), "rule")}${sourceTag()}</div>`}
      source={body()}
    />
  );
}
