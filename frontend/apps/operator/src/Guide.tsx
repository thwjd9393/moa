import { db, icon, btn, actions, persist, paint } from "./store";
/* 처음 쓰는 운영자를 위한 안내 · 화면마다 접을 수 있다 */
const G: Record<string, [string, string[]]> = {
  "/ops/status": [
    "서비스 상태에서 하는 일",
    [
      "위 요약 카드에서 노란색 · 빨간색 칸이 있는지 봐요",
      "경보를 펼쳐 영향 받는 곳과 다음 처리를 확인해요",
      "자세한 기록은 관측 도구 버튼으로 열어요",
    ],
  ],
  "/ops/tenants": [
    "고객사 · AI 비용에서 하는 일",
    [
      "표에서 고객사 행을 눌러요",
      "아래에서 기능별 원가와 고객사 정보를 확인해요",
      "새 고객사는 오른쪽 위 ‘고객사 개설’로 만들어요",
    ],
  ],
  "/ops/metrics": [
    "운영 지표에서 하는 일",
    [
      "탭에서 볼 묶음(에이전트 · 규칙 · 관제 · 비즈니스)을 골라요",
      "빨간색 · 노란색 테두리 카드부터 봐요",
      "카드를 누르면 위에 추세 · 산식 · 경보 기준이 나와요",
    ],
  ],
  "/ops/channel-rules": [
    "채널 콘텐츠 규정표에서 하는 일",
    [
      "채널 탭을 골라요",
      "‘확인 필요’ 항목의 원문 링크와 기준일을 채워요",
      "저장하면 새 버전이 되고 다음 검수부터 적용돼요",
    ],
  ],
};
const hidden = (p: string) => (db.opsGuide || {})[p];
const box = (p: string) => {
  const [t, st] = (G as Record<string, [string, string[]]>)[p];
  return (
    <div className="ops-guide">
      {icon("life-buoy", 18)}
      <div>
        <b>{t}</b>
        <ol>
          {st.map((x, index) => (
            <li key={index}>{x}</li>
          ))}
        </ol>
      </div>
      {btn(
        "opsGuide",
        hidden(p) ? "안내 보기" : "안내 접기",
        p,
        "secondary ops-sm",
        hidden(p) ? "chevron-down" : "x",
      )}
    </div>
  );
};
export function guideFor(p: string) {
  if (!G[p]) return "";
  return hidden(p) ? (
    <div className="ops-guide-mini">
      {btn(
        "opsGuide",
        "처음 사용 안내 보기",
        p,
        "textlink ops-gl",
        "circle-help",
      )}
    </div>
  ) : (
    box(p)
  );
}
