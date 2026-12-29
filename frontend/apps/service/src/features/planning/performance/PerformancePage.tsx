import { useEffect, useState, useSyncExternalStore } from "react";
import { Badge, Button } from "../../../ui";
import {
  ArrowRight16,
  ChartNoAxesCombined16,
  ChevronRight18,
  MessagesSquare16,
  Settings14,
  Sparkles16,
  Tag18,
  Users19,
} from "../../../Icons";
import {
  accuracy,
  allChannels,
  applyEdits,
  campaigns,
  channels,
  comparing,
  count,
  dates,
  fmt,
  funnels,
  metrics,
  percent,
  preferences,
  slices,
  unit,
  weeks,
} from "./mock";
import type { Campaign, Edit, Metric, Span, Week } from "./types";
import { Detail, Report } from "./Results";
import { Dialog, Upload } from "./Upload";
import { Meter } from "./Meter";
import { calculatePeriod, type Calculation } from "./api";
import "../../../styles/page.css";
import "./performance.css";

function subscribe(update: () => void) {
  window.addEventListener("hashchange", update);
  return () => window.removeEventListener("hashchange", update);
}

const home = "#/performance";
const icons = [ChartNoAxesCombined16, MessagesSquare16, Tag18, Users19];

function Funnel({ span }: { span: Span }) {
  const values = funnels[span];
  return (
    <article className="service-panel">
      <div className="pf-between">
        <h2>쇼핑몰 구매 흐름</h2>
        <Badge tone="info">전체 쇼핑몰</Badge>
      </div>
      <small>
        {span === "all" ? "최근 30일" : dates[span]} · 단계별 사용자 수 · 캠페인
        필터 제외
      </small>
      <div className="pf-bars">
        {["상품 조회", "결제 시작", "구매 완료"].map((name, i) => (
          <div key={name}>
            <span>{name}</span>
            <Meter value={values[i]} total={values[0]} good={i === 2} />
            <b>{fmt(values[i])}명</b>
          </div>
        ))}
      </div>
      <details>
        <summary>
          조회 후 구매율 {percent(values[2], values[0])}　·　이탈률 보기
        </summary>
        <p>
          상품 조회 → 결제 시작　{percent(values[0] - values[1], values[0])}{" "}
          이탈
          <br />
          결제 시작 → 구매 완료　{percent(
            values[1] - values[2],
            values[1],
          )}{" "}
          이탈
        </p>
        <small>
          바로 구매를 포함해요. 쇼핑몰 전체의 흐름으로 개별 캠페인의 실적 변화
          원인을 판단할 수 없어요.
        </small>
      </details>
    </article>
  );
}

function Trust() {
  const [key, setKey] = useState("회의 구성별");
  return (
    <>
      <a href={home}>← 성과 현황</a>
      <article className="service-panel">
        <div className="pf-between">
          <h2>AI 신뢰도</h2>
          <select
            aria-label="확인 기록 분류"
            value={key}
            onChange={(e) => setKey(e.target.value)}
          >
            {Object.keys(accuracy).map((k) => (
              <option key={k}>{k}</option>
            ))}
          </select>
        </div>
        <p>
          시연용 예측과 이후 확인 기록이 일치한 비율이에요. 확인 기록이 적으면
          참고용으로만 봐 주세요.
        </p>
        {accuracy[key].map(([name, hits, n]) => (
          <div className="pf-record" key={name}>
            <b>{name}</b>
            <Meter value={hits} total={n} />
            <span>
              {hits} / {n}건 · {percent(hits, n)}
            </span>
          </div>
        ))}
      </article>
    </>
  );
}

export default function PerformancePage() {
  const hash = useSyncExternalStore(subscribe, () => location.hash);
  const [path, query] = hash.split("?");
  const [, , view, id] = path.split("/");
  const fromHome = new URLSearchParams(query).get("via") === "home";
  const profile =
    "moa.performance.focus." + sessionStorage.getItem("moa.preview");
  const [focus, setFocus] = useState(
    () => localStorage.getItem(profile) || preferences[0],
  );
  const [choice, setChoice] = useState(focus);
  const [dialog, setDialog] = useState<"upload" | "focus" | null>(null);
  const [edits, setEdits] = useState<Edit[]>(() =>
    JSON.parse(sessionStorage.getItem("moa.performance.demo") || "[]"),
  );
  const [notice, setNotice] = useState("");
  const [span, setSpan] = useState<Span>("all");
  const [channel, setChannel] = useState(allChannels);
  const [status, setStatus] = useState("전체 상태");
  const [metric, setMetric] = useState<Metric | null>(null);
  const data = campaigns.map((c) => applyEdits(c, edits));
  const selected = data.find((c) => c.id === id);
  const report = view === "report";
  const item = selected ?? data.find((c) => c.id === "duo")!;
  const [detailRange, setDetailRange] = useState<Span | null>(null);
  const [response, setResponse] = useState<{
    key: string;
    result: Calculation | null;
    error: boolean;
  } | null>(null);
  const param = (detailRange ?? new URLSearchParams(query).get("week")) as Week;
  const selectedWeek = item.slices.some((s) => s.week === param)
    ? param
    : "all";
  // The cumulative card always shows the latest campaign total. Weekly evidence
  // uses the latest available week unless the user selects a specific week.
  const week = selectedWeek === "all" ? item.slices[0].week : selectedWeek;
  const key = JSON.stringify([item.id, week, edits]);
  const calculation = response?.key === key ? response.result : null;
  const calcError = response?.key === key && response.error;
  useEffect(() => {
    if (!selected || report || selected.metric === "인터뷰 완료") return;
    const controller = new AbortController();
    calculatePeriod(selected, week, controller.signal)
      .then((result) => {
        if (!controller.signal.aborted)
          setResponse({ key, result, error: !result });
      })
      .catch(() => {
        if (!controller.signal.aborted)
          setResponse({ key, result: null, error: true });
      });
    return () => controller.abort();
  }, [key, selected?.id, report]);
  const openFocus = () => {
    setChoice(focus);
    setDialog("focus");
  };
  useEffect(() => {
    setDialog(null);
    setDetailRange(null);
    setNotice("");
  }, [hash]);
  function saveEdits(edit: Edit) {
    const next = edits.filter((e) => e.id !== edit.id || e.week !== edit.week);
    const original = campaigns
      .find((c) => c.id === edit.id)!
      .slices.find((s) => s.week === edit.week)!;
    if (
      Object.keys(original.counts).some(
        (k) => original.counts[k] !== edit.counts[k],
      )
    )
      next.push(edit);
    sessionStorage.setItem("moa.performance.demo", JSON.stringify(next));
    setEdits(next);
    setDialog(null);
    setNotice("시연 실적을 반영했어요. 이 탭에서만 유지돼요.");
  }
  function clearFilters() {
    setSpan("all");
    setStatus("전체 상태");
    setChannel(allChannels);
    setMetric(null);
  }
  const filtered = data.filter(
    (c) =>
      (status === "전체 상태" || c.status === status) &&
      (channel === allChannels || channels(c).includes(channel)) &&
      slices(c, span).length,
  );
  const rows = filtered.filter((c) => !metric || c.metric === metric);
  const closed = rows.filter((c) => c.finalized);
  const duo = rows.find((c) => comparing(c, span, channel));
  const highlight = duo ?? rows[0];
  const reading = (c: Campaign) => count(c, span, channel);
  function link(c: Campaign) {
    const params = new URLSearchParams();
    if (span !== "all") params.set("week", span);
    if (channel !== allChannels) params.set("channel", channel);
    return home + "/brief/" + c.id + (params.size ? "?" + params : "");
  }
  return (
    <section className="service-page pf-page">
      <div className="pf-between pf-tools">
        <h1>성과</h1>
        <div className="pf-line">
          <a href={home + "/reliability"}>◎ AI 신뢰도 ↗</a>
          <Button onClick={() => setDialog("upload")}>
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <path d="M12 16V3m-5 5 5-5 5 5M4 15v5h16v-5" />
            </svg>
            실적 업로드
          </Button>
        </div>
      </div>
      <nav className="pf-tabs" aria-label="성과 메뉴">
        <a
          href={home}
          aria-current={!report && view !== "reliability" ? "page" : undefined}
        >
          성과 현황
        </a>
        <a
          href={
            home +
            "/report/" +
            item.id +
            (selectedWeek !== "all" ? "?week=" + selectedWeek : "")
          }
          aria-current={report ? "page" : undefined}
        >
          성과 보고서
        </a>
        <small>2026. 6. 3. 기준 · 시연 데이터</small>
      </nav>
      {(notice || edits.length > 0) && (
        <div role="status" className="pf-strip">
          {notice || "이 탭에서 수정한 시연 실적을 표시하고 있어요."}
          {!!edits.length && (
            <button
              onClick={() => {
                sessionStorage.removeItem("moa.performance.demo");
                setEdits([]);
                setNotice("기본 시연값으로 돌아왔어요.");
              }}
            >
              시연값 초기화
            </button>
          )}
        </div>
      )}
      {view === "reliability" ? (
        <Trust />
      ) : (id && !selected) || (view === "brief" && !selected) ? (
        <article className="service-panel">
          캠페인을 찾을 수 없어요. <a href={home}>성과 현황으로</a>
        </article>
      ) : report ? (
        <Report key={hash} c={item} campaigns={data} span={selectedWeek} />
      ) : selected ? (
        <Detail
          key={hash}
          c={selected}
          span={selectedWeek}
          setSpan={setDetailRange}
          fromHome={fromHome}
          channelParam={new URLSearchParams(query).get("channel")}
          focus={focus}
          openFocus={openFocus}
          calculation={calculation}
          calcError={calcError}
        />
      ) : (
        <>
          <div className="pf-line pf-filter">
            <select
              aria-label="실적 기간"
              value={span}
              onChange={(e) => {
                setSpan(e.target.value as Span);
                setMetric(null);
              }}
            >
              <option value="all">최근 30일</option>
              {weeks.map((w) => (
                <option key={w} value={w}>
                  {dates[w]}
                  {w === weeks[0] ? " (이번 주)" : ""}
                </option>
              ))}
            </select>
            <select
              aria-label="캠페인 상태"
              value={status}
              onChange={(e) => {
                setStatus(e.target.value);
                setMetric(null);
              }}
            >
              {["전체 상태", "진행 중", "종료"].map((x) => (
                <option key={x}>{x}</option>
              ))}
            </select>
            <select
              aria-label="실적 채널"
              value={channel}
              onChange={(e) => {
                setChannel(e.target.value);
                setMetric(null);
              }}
            >
              {[allChannels, ...new Set(data.flatMap(channels))].map((x) => (
                <option key={x}>{x}</option>
              ))}
            </select>
            {(metric ||
              span !== "all" ||
              status !== "전체 상태" ||
              channel !== allChannels) && (
              <button onClick={clearFilters}>필터 초기화</button>
            )}
          </div>
          {!!filtered.length && (
            <div className="pf-kpis">
              {metrics.map((m, i) => {
                const group = filtered.filter((c) => c.metric === m);
                const Icon = icons[i];
                if (!group.length) return null;
                return (
                  <button
                    key={m}
                    aria-pressed={metric === m}
                    onClick={() => setMetric(metric === m ? null : m)}
                  >
                    <span className="pf-between">
                      <b>{m}</b>
                      <i>
                        <Icon />
                      </i>
                    </span>
                    <span>
                      <strong>
                        {fmt(group.reduce((a, c) => a + reading(c), 0))}
                      </strong>{" "}
                      {unit(group[0])}
                    </span>
                    <span className="pf-between">
                      <small>목표 캠페인 {group.length}개</small>
                      <ArrowRight16 />
                    </span>
                  </button>
                );
              })}
            </div>
          )}
          {!!closed.length && (
            <div className="pf-strip">
              <b>종료 캠페인</b>
              <span>
                집계 확정 {closed.length}개 중{" "}
                <strong>
                  {closed.filter((c) => count(c) >= c.target).length}개 목표
                  달성
                </strong>
              </span>
              <small>전체 채널 누적 기준</small>
            </div>
          )}
          {highlight && (
            <div className="pf-pair">
              <article className="service-panel pf-analysis">
                <div className="pf-between">
                  <h2>
                    <Sparkles16 /> AI 핵심 분석
                  </h2>
                  <button onClick={openFocus}>
                    <Settings14 /> 내 분석 기준
                  </button>
                </div>
                <small>
                  {highlight.name}　·　
                  {duo
                    ? "5.18–24 → 5.25–31"
                    : channel +
                      " · " +
                      (span === "all" ? "최근 30일" : dates[span])}
                </small>
                {duo ? (
                  <>
                    <h3>방문은 두 배로 늘고 구매 전환율은 1.5%p 낮아졌어요</h3>
                    <p>
                      방문은 1,000세션에서 2,000세션으로, 구매가 발생한 세션은
                      50개에서 70개로 늘었어요.
                    </p>
                  </>
                ) : (
                  <>
                    <h3>
                      {highlight.metric} 실적은 {fmt(reading(highlight))}
                      {unit(highlight)}이에요
                    </h3>
                    <p>
                      전체 채널 누적 목표 달성률은{" "}
                      {percent(count(highlight), highlight.target)}예요.{" "}
                      {highlight.next}
                    </p>
                  </>
                )}
                <div className="pf-between">
                  <small>
                    {duo ? "복합 현상 · 구매 전환율 5% → 3.5%" : "목표 기준"} ·{" "}
                    {rows.length}개 중 1개 요약
                  </small>
                  <a href={link(highlight)}>
                    {duo ? "복합 현상 보기" : "상세 분석 보기"} <ArrowRight16 />
                  </a>
                </div>
              </article>
              <Funnel span={span} />
            </div>
          )}
          <article className="service-panel">
            <div className="pf-between">
              <h2>
                캠페인별 성과 <strong>{rows.length}</strong>
              </h2>
              <small>
                {metric ? metric + " 목표 · " : ""}누적은 전체 채널의 최신 집계
                기준이에요.
              </small>
            </div>
            {!rows.length ? (
              <p>
                조건에 맞는 실적이 없어요.{" "}
                <button onClick={clearFilters}>전체 보기</button>
              </p>
            ) : (
              <div className="pf-list">
                <div className="pf-row pf-label">
                  <span>캠페인</span>
                  <span>상태</span>
                  <span>기간 실적</span>
                  <span>누적 / 목표</span>
                  <span>목표 달성률</span>
                </div>
                {rows.map((c) => (
                  <a className="pf-row" href={link(c)} key={c.id}>
                    <span>
                      <b>{c.name}</b>
                      <small>
                        {c.metric}　·　{c.start} – {c.end}
                      </small>
                    </span>
                    <span>
                      <Badge
                        tone={c.status === "진행 중" ? "success" : "neutral"}
                      >
                        {c.status}
                      </Badge>
                    </span>
                    <span>
                      <small>기간 실적 </small>
                      {fmt(reading(c))}
                      {unit(c)}
                    </span>
                    <span>
                      <small>누적 / 목표 </small>
                      {fmt(count(c))} / {fmt(c.target)}
                    </span>
                    <span>
                      {percent(count(c), c.target)}
                      <Meter value={count(c)} total={c.target} />
                    </span>
                    <ChevronRight18 />
                  </a>
                ))}
              </div>
            )}
          </article>
        </>
      )}
      {dialog === "focus" && (
        <Dialog title="내 분석 기준" close={() => setDialog(null)}>
          <p>
            캠페인 목표와 복합 현상은 유지해요. 선택한 지표의 근거가 있을 때
            상세 분석 세 번째 항목에 표시해요.
          </p>
          {preferences.map((x) => (
            <label key={x} className="pf-choice">
              <input
                type="radio"
                name="focus"
                checked={choice === x}
                onChange={() => setChoice(x)}
              />{" "}
              {x}
            </label>
          ))}
          <div className="pf-end">
            <Button
              onClick={() => {
                localStorage.setItem(profile, choice);
                setFocus(choice);
                setDialog(null);
                setNotice("내 분석 기준을 저장했어요. " + choice);
              }}
            >
              저장
            </Button>
          </div>
        </Dialog>
      )}
      {dialog === "upload" && (
        <Upload
          data={data}
          initial={selected ?? (report ? item : (highlight ?? data[0]))}
          span={selected || report ? selectedWeek : span}
          close={() => setDialog(null)}
          save={saveEdits}
        />
      )}
    </section>
  );
}
