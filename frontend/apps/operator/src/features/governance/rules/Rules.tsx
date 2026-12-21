import {} from "../../../store";
import { Screen, Template } from "../../../Template";
import { policyBody } from "./Policies";

export function RulesPage() {
  return (
    <Screen
      route="rules"
      title="공통 규칙"
      description="공동 검토용 예시입니다. 문구 검사는 아래 시험란에만 적용됩니다."
      feature="F-029"
      source={policyBody("rules")}
    />
  );
}
