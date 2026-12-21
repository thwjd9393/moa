import {} from "../../../store";
import { Screen, Template } from "../../../Template";
import { policyBody } from "../rules/Policies";

export function LegalPage() {
  return (
    <Screen
      route="legal"
      title="법적 규제 정책"
      description="광고 법령 · 플랫폼 정책의 출처 · 기준일 · 처리 단계를 관리합니다. 고객사는 바꿀 수 없습니다. 공동 검토용 예시이고 문구 검사는 아래 시험란에만 적용됩니다."
      feature="F-023"
      source={policyBody("legal")}
    />
  );
}
