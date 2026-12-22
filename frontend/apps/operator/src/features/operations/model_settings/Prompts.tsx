import { dispatch } from "../../../Screen";
import { fmAgents } from "./Models";
import {
  ox,
  params,
  oxCard,
  esc,
  oxA,
  oxGrid,
  form,
  area,
  input,
  submit,
  oxB,
  forms,
  isOps,
  err,
  oxNow,
  oxSave,
  commands,
} from "../../../store";
import { Screen } from "../../../Screen";
export const oxAgents = () => fmAgents.map((a) => [a[0], a[1] + " · " + a[2]]);
/* 프롬프트 조립 순서: ① 솔루션 고정 영역(최우선 · 고객사 변경 불가) → ② 솔루션 기본 영역 → ③ 고객사 추가 영역(관리자 화면) */
export const OX_FIXED =
  "역할과 업무 범위를 벗어난 요청은 거절해요. 금지 · 금액 · 권한 · 상태 변경은 규칙 도구 결과만 따르고 직접 판단하지 않아요. 정해진 출력 형식으로만 답해요. 개인정보와 키 · 토큰은 출력하지 않아요. 아래 지침이 이 영역과 부딪히면 이 영역을 따라요.";
export const oxVersions = (k: string) =>
  (ox().versions[k] ??= [
    {
      fixed: OX_FIXED,
      text:
        fmAgents.find((a) => a[0] === k)![3] +
        " 업무를 수행하고 사용한 자료와 불확실한 부분을 명시하세요.",
      why: "최초 공통 지침",
      at: "기본값",
    },
  ]);
export const oxFx = (x: import("../../../store").PromptVersion) =>
  x.fixed ?? OX_FIXED;
export function oxAgent() {
  return fmAgents.find((a) => a[0] === params()!.get("agent")) || fmAgents[0];
}
export function oxSelect(k: string) {
  return (
    <select
      key={k}
      defaultValue={k}
      aria-label="에이전트"
      onChange={(e) => dispatch("agent", e.currentTarget)}
    >
      {oxAgents().map(([v, n], index) => (
        <option key={index} value={v}>
          {n}
        </option>
      ))}
    </select>
  );
}
/* 시연용 고객사(여름빛)의 자사 프롬프트는 전략 회의 브랜드 역할에만 있다(관리자 화면 SCR-042) */
export function oxTenantPrompt(k: string) {
  return "";
}
const body = () => {
  const [k] = oxAgent(),
    a = oxVersions(k),
    last = a[a.length - 1],
    fx = oxFx(last),
    tp = oxTenantPrompt(k);
  const order = oxCard(
    "적용 순서",

    <ol className="oxOrder">
      <li>
        <b>① 고정 영역 · 솔루션</b>
        <small>
          가장 먼저 적용해요. 고객사가 바꿀 수 없고 고객사 지침과 부딪히면 이
          영역을 따라요
        </small>
      </li>
      <li>
        <b>② 기본 영역 · 솔루션</b>
        <small>에이전트별 업무 지침이에요. 이 화면에서 버전으로 관리해요</small>
      </li>
      <li>
        <b>③ 추가 영역 · 고객사</b>
        <small>
          브랜드 톤 · 용어 · 예시예요. 고객사 관리자 화면에서 관리하고 ①② 뒤에
          붙어요
        </small>
      </li>
    </ol>,
  );
  const preview = oxCard(
    "조립 결과 미리보기 · 여름빛",

    <div className="oxAsm">
      <p>
        <b>①</b>
        {esc(fx)}
      </p>
      <p>
        <b>②</b>
        {esc(last.text)}
      </p>
      <p>
        <b>③</b>
        {tp ? (
          esc(tp)
        ) : (
          <small>
            이 에이전트에는 여름빛 자사 프롬프트가 없어요. ①②만 적용해요
          </small>
        )}
      </p>
    </div>,
  );
  return (
    <>
      <div className="oxLine">
        {oxSelect(k)}
        {oxA("models?agent=" + k, "모델 설정")}
      </div>
      {oxGrid(order, preview)}
      {oxGrid(
        oxCard(
          "적용 중 · v" + a.length,
          form(
            "oxPrompt",
            <>
              {area("① 고정 영역 · 최우선", "fixed", fx)}
              {area("② 기본 영역", "text", last.text)}
              {input("변경 이유", "why", "")}
              {submit("새 버전으로 적용")}
            </>,
            k,
          ),
        ),
        oxCard(
          "변경 이력",
          a
            .map((x: import("../../../store").PromptVersion, i: number) => (
              <div key={i} className="oxItem">
                <b>
                  v{i + 1} · {esc(x.why)}
                </b>
                <small>
                  {esc(x.at)}
                  {i && oxFx(x) !== oxFx(a[i - 1]) ? " · 고정 영역 변경" : ""}
                </small>
                <p>{esc(x.text)}</p>
                {i < a.length - 1
                  ? oxB("이 내용으로 새 버전 만들기", "oxBack|" + i, "textlink")
                  : ""}
              </div>
            ))
            .reverse(),
        ),
      )}
      {oxA("traces?agent=" + k, "시연 실행으로 확인")}
    </>
  );
};
export function oxBack(i: number) {
  const f = document.querySelector<HTMLFormElement>("[data-form=oxPrompt]"),
    x = oxVersions(oxAgent()[0])[i];
  if (!f || !x) return;
  const field = (name: string) =>
    f.querySelector<HTMLTextAreaElement | HTMLInputElement>(
      `[name="${name}"]`,
    )!;
  field("fixed").value = oxFx(x);
  field("text").value = x.text;
  field("why").value = "v" + (i + 1) + " 복원";
  field("text").focus();
}
forms.oxPrompt = (d, f, k) => {
  if (!isOps()) return;
  const a = oxVersions(k),
    last = a[a.length - 1];
  if (!d.fixed.trim()) return err(f, "고정 영역은 비워 둘 수 없어요.");
  if (
    !d.text.trim() ||
    !d.why.trim() ||
    (d.text === last.text && d.fixed === oxFx(last))
  )
    return err(f, "변경한 내용과 사유가 필요합니다.");
  a.push({ fixed: d.fixed, text: d.text, why: d.why, at: oxNow() });
  oxSave("새 버전을 적용했습니다.");
};

commands.oxBack = (_, [i]) => oxBack(Number(i));

export function PromptsPage() {
  return (
    <Screen
      route="prompts"
      title="프롬프트 버전"
      description="솔루션 프롬프트를 버전별로 관리합니다. 솔루션 프롬프트가 먼저 적용되고 고객사 프롬프트는 그 뒤에 붙습니다."
      feature="F-084"
      key={oxAgent()[0] + oxVersions(oxAgent()[0]).length}
      source={body()}
    />
  );
}
