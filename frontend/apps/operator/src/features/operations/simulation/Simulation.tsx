import { Fragment } from "react";
import type { Tenant } from "../../../store";
import { useEffect } from "react";
import {
  opsT,
  icon,
  esc,
  isOps,
  ox,
  oxNow,
  oxSave,
  OX_FAULTS,
  persist,
  db,
  path,
  paint,
  demoNow,
  oxCard,
  oxB,
  badge,
  form,
  select,
  oxOpt,
  input,
  submit,
  oxStats,
  oxGrid,
  oxTable,
  forms,
  err,
  commands,
} from "../../../store";
import { Screen } from "../../../Screen";
/* 시연용 고객사 · 시연 환경 기능(합성 데이터 · 시나리오 재생 · 오류 스위치)은 이 고객사에서만 켜진다 */
export const OX_DEMO = "t-1";
export const oxIsDemo = (t: Tenant) => t && t.id === OX_DEMO;
export function oxDemoScope() {
  const T = opsT(),
    d = T.find(oxIsDemo),
    others = T.filter((t) => !oxIsDemo(t)).map((t) => t.n);
  return (
    <section className="paper oxScope oxDemo">
      <div>
        <b>
          {icon("building-2", 15)} 적용 대상 · {esc(d ? d.n : "시연용 고객사")}{" "}
          (시연용 고객사)
        </b>
        <small>
          합성 데이터 · 시나리오 재생 · 데모 사이트 오류 스위치는 시연용
          고객사에서만 켜져요. 이 화면도 시연용 고객사의 설정만 보여 줘요.
        </small>
      </div>
      <div>
        <b>{icon("lock", 15)} 일반 고객사</b>
        <small>
          {others.length ? esc(others.join(" · ")) + "에는" : "일반 고객사에는"}{" "}
          이 기능이 없어요. 실데이터와 섞이지 않아요.
        </small>
      </div>
    </section>
  );
}
/* 데모 사이트 오류 스위치 (F-060) · 메인 소개와 상담 연결 두 쪽 · 결제 없음 */
export function oxFault(t: string) {
  if (!isOps()) return;
  const o = ox();
  o.fault = t;
  o.until = t === "정상" ? 0 : Date.now() + 600000;
  o.events.unshift([oxNow(), t === "정상" ? "수동 복구" : t + " 켬"]);
  oxSave("데모 사이트 상태를 바꿨어요.");
}
export function oxLive() {
  const o = ox();
  if (!OX_FAULTS.includes(o.fault)) o.fault = "정상";
  if (o.until && Date.now() >= o.until) {
    o.fault = "정상";
    o.until = 0;
    o.events.unshift([oxNow(), "10분 경과 · 자동 해제"]);
    persist();
  }
  return o;
}
export const oxDraft = { kind: "일반 방문", n: 100 };
export function useSimulationClock() {
  useEffect(() => {
    function oxLegacyDemo() {
      if (location.hash === "#/ops/demo")
        history.replaceState(
          null,
          "",
          location.pathname + location.search + "#/ops/scenarios",
        );
    }
    oxLegacyDemo();
    window.addEventListener("hashchange", oxLegacyDemo, true);
    const timer = setInterval(() => {
      if (isOps() && db.ox?.until && Date.now() >= db.ox.until) {
        oxLive();
        if (path() === "/ops/scenarios") paint();
      }
    }, 1000);
    return () => {
      clearInterval(timer);

      window.removeEventListener("hashchange", oxLegacyDemo, true);
    };
  }, []);
}
export const OX_STEPS = [
  "방문 · 메인 소개",
  "상담 연결 페이지",
  "신청 버튼 클릭",
  "상담 접수 완료",
  "인스타그램 DM 연결",
];
const body = () => {
  const o = oxLive(),
    x = o.cases[0];
  const until = o.until
    ? new Date(demoNow().getTime() + o.until - Date.now()).toLocaleTimeString(
        "ko-KR",
      )
    : "해당 없음";
  const switches = oxCard(
    "데모 사이트 오류 스위치",
    <>
      <p>
        오류는 한 번에 하나만 선택할 수 있어요. 다음 재생부터 적용되며 10분 뒤
        자동으로 해제돼요.
      </p>
      <div className="inline">
        {OX_FAULTS.map((t, index) => (
          <Fragment key={index}>
            {oxB(t, "oxFault|" + t, o.fault === t ? "primary" : "secondary")}
          </Fragment>
        ))}
      </div>
    </>,
    o.until
      ? oxB("수동 복구", "oxFault|정상", "secondary")
      : badge("정상", "ok"),
  );
  const setup = oxCard(
    "시나리오 재생",

    <div
      id="oxReplaySetup"
      onInput={({ target }) => {
        if (target instanceof HTMLInputElement && target.name === "n")
          oxDraft.n = Number(target.value);
        if (target instanceof HTMLSelectElement && target.name === "kind")
          oxDraft.kind = target.value;
      }}
    >
      {form(
        "oxReplay",
        <>
          {select(
            "방문 유형",
            "kind",
            oxOpt(["일반 방문", "이탈 증가", "상담 집중"]),
            oxDraft.kind,
          )}
          {input("합성 방문자 수", "n", oxDraft.n, {
            type: "number",
            min: 1,
            max: 1000,
          })}
          {submit("시나리오 재생")}
        </>,
      )}
    </div>,
    badge(o.fault, o.until ? "warn" : "ok"),
  );
  const result = oxCard(
    "최근 재생 결과",
    x ? (
      <>
        <small>
          {esc(x.at)} · {esc(x.kind)} · {esc(x.fault)} · 합성 데이터
        </small>
        {OX_STEPS.map((t, i) => (
          <Fragment key={i}>
            <>
              <div className="oxLine">
                <b>{t}</b>
                <span>{x.values[i]}건</span>
              </div>
              <div className="evTrack">
                <i
                  style={
                    {
                      width: `${(100 * x.values[i]) / Math.max(1, x.values[0])}%`,
                    } as React.CSSProperties
                  }
                ></i>
              </div>
            </>
          </Fragment>
        ))}
      </>
    ) : (
      <p>방문 유형을 고르고 재생하면 상담 단계별 결과를 비교할 수 있습니다.</p>
    ),
  );
  return (
    <>
      {oxDemoScope()}
      {oxStats([
        ["데모 사이트", "yeorum.example"],
        ["현재 상태", o.fault],
        ["자동 해제 예정", until],
      ])}
      {switches}
      {oxGrid(setup, result)}
      {oxCard(
        "재생 이력",
        oxTable(
          ["시간", "시나리오", "상태", "방문", "상담 접수", "DM 연결"],
          o.cases.map((x) => [
            esc(x.at),
            esc(x.kind),
            esc(x.fault),
            x.values[0],
            x.values[3],
            x.values[4],
          ]),
        ),
      )}
      {oxCard(
        "상태 변경 이력",
        oxTable(
          ["변경 시각", "결과"],
          o.events.map(([a, b]) => [esc(a), esc(b)]),
        ),
      )}
    </>
  );
};

forms.oxReplay = (d, f) => {
  if (!isOps()) return;
  const o = oxLive(),
    n = +d.n;
  if (!Number.isInteger(n) || n < 1 || n > 1000)
    return err(f, "1~1000 사이 정수를 입력하세요.");
  const rates =
    d.kind === "일반 방문"
      ? [1, 0.46, 0.24, 0.2, 0.12]
      : d.kind === "이탈 증가"
        ? [1, 0.2, 0.07, 0.05, 0.04]
        : [1, 0.72, 0.48, 0.42, 0.22];
  const v = rates.map((r) => Math.round(r * n));
  if (o.fault === "신청 버튼 비활성") {
    v[2] = 0;
    v[3] = 0;
  }
  if (o.fault === "접수 실패") v[3] = 0;
  if (o.fault === "접수 지연") v[3] = Math.round(v[3] * 0.35);
  if (o.fault === "DM 링크 깨짐") v[4] = 0;
  o.cases.unshift({ at: oxNow(), kind: d.kind, fault: o.fault, values: v });
  oxSave("합성 시나리오를 재생했어요.");
};

commands.oxFault = (_, [t]) => oxFault(t);

export function SimulationPage() {
  return (
    <Screen
      route="scenarios"
      title="시연 환경 관리"
      description="상담 흐름을 정상 상태와 오류 상태에서 비교해요. 합성 데이터는 이 브라우저에만 저장되며 배포 사이트와 GA4로 전송되지 않아요."
      feature="F-015 · F-060"
      source={body()}
    />
  );
}
