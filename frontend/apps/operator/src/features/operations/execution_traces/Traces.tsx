import { fmState, fmDesc, fmAgents } from "../model_settings/Models";
import { oxVersions, oxAgent, oxSelect } from "../model_settings/Prompts";
import {
  ox,
  uid,
  oxNow,
  persist,
  go,
  params,
  esc,
  badge,
  oxB,
  oxStats,
  oxGrid,
  oxCard,
  oxA,
  commands,
} from "../../../store";
import { Screen } from "../../../Screen";
export function oxRun(k: string, fail = false) {
  const c = fmState().saved[k],
    a = oxVersions(k),
    bad = fail;
  ox().runs.unshift({
    id: uid("trace"),
    k,
    at: oxNow(),
    model: fmDesc(c),
    provider: c.p,
    v: a.length,
    bad,
    why: fail ? "응답 시간 초과" : "",
    tokens: bad ? 0 : 740 + fmAgents.findIndex((a) => a[0] === k) * 83,
  });
  persist();
  go("/ops/traces?agent=" + k + "&run=" + ox().runs[0].id);
}
const body = () => {
  const [k, g, n] = oxAgent(),
    ls = ox().runs.filter((x) => x.k === k),
    r = ls.find((x) => x.id === params().get("run")) || ls[0];
  const timeline = r ? (
    <>
      <small>
        {esc(r.id)} · {esc(r.at)}
      </small>
      <h2>
        {esc(r.model)} · v{r.v}
      </h2>
      <p>
        {r.tokens} 토큰 · {r.bad ? "실패 · " + r.why : "정상 완료"}
      </p>
      {[
        "요청 접수",
        "개인정보 가리기",
        "입력 검사",
        "모델 호출",
        "출력 형식 검사",
        "결과 저장",
      ]
        .slice(0, r.bad ? 4 : 6)
        .map((x, i) => (
          <div key={i} className="oxItem oxLine">
            <b>
              0{i + 1}　{x}
            </b>
            {badge(
              r.bad && i === 3 ? "실패" : "완료",
              r.bad && i === 3 ? "warn" : "ok",
            )}
          </div>
        ))}
    </>
  ) : (
    <p>시연 호출을 실행하면 이곳에서 단계별 결과를 볼 수 있어요.</p>
  );
  return (
    <>
      <div className="oxLine">
        {oxSelect(k)}
        <div className="inline">
          {oxB("시간 초과 시연", "oxRun|" + k + "|true")}
          {oxB("시연 호출", "oxRun|" + k, "primary")}
        </div>
      </div>
      {oxStats([
        ["저장 모델", fmDesc(fmState().saved[k])],
        ["공통 지침", "v" + oxVersions(k).length],
        ["시연 호출", ls.length + "건"],
        ["실패", ls.filter((x) => x.bad).length + "건"],
      ])}
      {oxGrid(
        oxCard(
          "실행 기록",
          ls.length ? (
            ls.map((x, index) => (
              <a
                key={index}
                className="oxItem"
                href={`#/ops/traces?agent=${k}&run=${x.id}`}
              >
                <b>
                  {esc(x.at)} · {x.bad ? "실패" : "성공"}
                </b>
                <small>{esc(x.id)}</small>
              </a>
            ))
          ) : (
            <small>아직 실행 기록이 없어요.</small>
          ),
        ),
        oxCard(g + " · " + n, timeline),
      )}
      <div className="inline">
        {oxA("models?agent=" + k, "모델 변경")}
        {oxA("prompts?agent=" + k, "프롬프트 확인")}
        {oxA("evaluation?agent=" + k, "별도 평가 표본 보기")}
      </div>
    </>
  );
};

commands.oxRun = (_, [k, fail]) => oxRun(k, fail === "true");

export function TracesPage() {
  return (
    <Screen
      route="traces"
      title="AI 실행 타임라인"
      description="에이전트별 시연 호출의 단계와 실패 지점을 확인합니다. 실제 모델 호출과 비용은 발생하지 않습니다."
      feature="F-079"
      source={body()}
    />
  );
}
