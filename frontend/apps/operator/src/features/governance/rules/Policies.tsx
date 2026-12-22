import {
  icon,
  ox,
  notify,
  dialog,
  form,
  input,
  select,
  oxOpt,
  submit,
  forms,
  isOps,
  err,
  oxNow,
  oxSave,
  LOCK,
  heading,
  badge,
  oxCard,
  oxTable,
  esc,
  oxB,
  oxGrid,
  area,
  commands,
} from "../../../store";
/* 공통 정책 관리 수정 범위 · 운영자는 값만 고치고 등록 · 켜기/끄기 · 새 채널은 개발 반영으로만 바꾼다 */
export function oxScope(can: string[], cannot: string[]) {
  return (
    <section className="paper oxScope">
      <div>
        <b>{icon("pencil", 15)} MOA 운영자가 고칠 수 있어요</b>
        <ul>
          {can.map((x, index) => (
            <li key={index}>{x}</li>
          ))}
        </ul>
      </div>
      <div>
        <b>{icon("lock", 15)} 개발 반영으로만 바꿔요</b>
        <ul>
          {cannot.map((x, index) => (
            <li key={index}>{x}</li>
          ))}
        </ul>
        <small>규칙 테스트를 모두 통과해야 배포돼요</small>
      </div>
    </section>
  );
}
/* 법적 규제 정책(F-023)은 출처와 기준일이 있어야 한다. 업무별 검사 규칙(F-029)은 기준일을 받지 않는다
   운영자는 등록된 기준의 값만 고친다. 새 기준 등록 · 켜기/끄기는 개발 반영(규칙 테스트 통과 후 배포)으로만 */
export const oxLegalOk = (x: import("../../../store").Policy) =>
  x.type !== "legal" ||
  (String(x.source || "").trim() && String(x.asof || "").trim());
export function oxPolicy(type: string, i: number) {
  const x = ox().policies[i];
  if (!x) return notify("새 기준 등록은 개발 반영으로만 해요.");
  dialog(
    "검토 기준 값 고치기",
    form(
      "oxPolicy",
      <>
        {input("정책 이름", "name", x.name)}
        {input("검사할 표현", "word", x.word)}
        {input("근거 문서", "source", x.source)}
        {type === "legal"
          ? input("기준일", "asof", x.asof || "", { type: "date" })
          : ""}
        {select(
          "일치 시 처리",
          "mode",
          oxOpt(["차단", "수정 권고", "경고"]),
          x.mode,
        )}
        <small>
          {type === "legal" ? "근거 문서와 기준일은 비울 수 없어요. " : ""}켜기
          · 끄기는 개발 반영으로만 바꿔요. 저장하면 다음 검수부터 적용해요.
        </small>
        {submit("저장")}
      </>,
      type + "|" + i,
    ),
  );
}
forms.oxPolicy = (d, f, v) => {
  if (!isOps()) return;
  const [type, i] = v.split("|"),
    a = ox().policies,
    old = a[Number(i)];
  if (!old) return err(f, "새 기준 등록은 개발 반영으로만 해요.");
  if (!d.word.trim()) return err(f, "표현을 입력하세요.");
  const x = { ...old, ...d, type, on: old.on };
  if (!oxLegalOk(x))
    return err(
      f,
      "근거 문서와 기준일을 입력하세요. 비워 두고 저장할 수 없어요.",
    );
  a[Number(i)] = x;
  ox().log.unshift([oxNow(), x.name, "값 변경 · 다음 검수부터"]);
  oxSave("값을 저장했어요. 다음 검수부터 적용해요.");
};
export function oxToggle() {
  notify("켜기 · 끄기는 개발 반영으로만 바꿔요.");
}
export function policyBody(type: "legal" | "rules") {
  const a = ox().policies,
    legal = type === "legal";
  const lockCard =
    legal || !LOCK ? (
      ""
    ) : (
      <section className="paper stack">
        {heading(
          "공통 운영 정책",

          <small>모든 고객사에 같은 값 · 잠김</small>,
        )}
        <div className="ops-locks">
          {LOCK.map(([n, ic, v, d, s], index) => (
            <div key={index}>
              <span className="tile sky">{icon(ic, 16)}</span>
              <span>
                <b>{n}</b>
                <em>{v}</em>
                <small>{d}</small>
              </span>
              {badge(s, "muted", "lock")}
            </div>
          ))}
        </div>
      </section>
    );
  return (
    <>
      {lockCard}
      {oxScope(
        legal
          ? [
              "검사 표현 · 근거 문서 · 기준일 고치기",
              "일치 시 처리 단계(차단 · 수정 권고 · 경고) 고치기",
              "문구 검사 시험",
            ]
          : [
              "검사 표현 · 근거 문서 고치기",
              "일치 시 처리 단계 고치기",
              "문구 검사 시험 · 적중 통계 보기",
            ],
        legal
          ? ["새 규제 정책 등록", "정책 켜기 · 끄기"]
          : ["새 규칙 등록", "규칙 켜기 · 끄기", "판정 로직 · 입력 항목 변경"],
      )}
      {oxCard(
        legal ? "공통 규제 기준" : "업무별 검사 규칙",
        oxTable(
          [
            "이름",
            "검사 표현",
            "근거",
            ...(legal ? ["기준일"] : []),
            "처리",
            "상태",
            "관리",
          ],
          a
            .map((x, i) =>
              x.type === type
                ? [
                    esc(x.name),
                    esc(x.word),
                    esc(x.source) || <small>없음</small>,
                    ...(legal ? [esc(x.asof) || <small>없음</small>] : []),
                    x.mode,
                    <>
                      {badge(x.on ? "적용" : "중지", x.on ? "ok" : "muted")}
                      <small>개발 반영으로 변경</small>
                    </>,
                    oxB("값 고치기", "oxPolicy|" + type + "|" + i, "textlink"),
                  ]
                : null,
            )
            .filter((row) => row !== null),
        ),

        <small>{icon("lock", 13)} 새 기준 등록 · 켜기/끄기는 개발 반영</small>,
      )}
      {oxGrid(
        oxCard(
          "공통 기준 및 규칙 시험",
          form(
            "oxTrial",
            <>
              {area("예시 문구", "text", "무조건 완치됩니다")}
              {submit("문구 검사")}
            </>,
          ),
        ),
        oxCard(
          "최근 변경",
          oxTable(
            ["시각", "이름", "변경"],
            ox()
              .log.slice(0, 5)
              .map((r) => r.map(esc)),
          ),
        ),
      )}
    </>
  );
}
forms.oxTrial = (d) => {
  const a = ox().policies.filter((x) => x.on && d.text.includes(x.word));
  dialog(
    "문구 검사 결과",
    a.length
      ? a.map((x, index) => (
          <p key={index} className="oxItem">
            {esc(x.name)} · {x.mode}
            <small>
              {esc(x.source)}
              {x.asof ? " · 기준일 " + esc(x.asof) : ""}
            </small>
          </p>
        ))
      : "일치하는 표현이 없습니다.",
  );
};

commands.oxPolicy = (_, [t, i]) => oxPolicy(t, Number(i));
