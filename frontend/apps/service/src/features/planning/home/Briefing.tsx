import * as I from "../../../Icons";
import type { Action } from "../../../demo";
export function Title({ act }: { act: Action }) {
  return (
    <div className="lv-title">
      <div>
        <h1>오늘 브리핑</h1>
        <p>
          2026년 6월 3일 수요일
          <i />
          <span>09:00 기준</span>
          <span className="lv-sample">시연 데이터</span>
        </p>
      </div>
      <button
        type="button"
        className="lv-btn lv-new"
        onClick={() => act("newCampaign", "")}
      >
        <I.Plus16 />새 캠페인
      </button>
    </div>
  );
}
export function Campaigns({}: { act: Action }) {
  return (
    <section className="lv-camps">
      <div className="lv-head">
        <div className="lv-heading">
          <I.Megaphone21 />
          <h2>진행 중인 캠페인</h2>
          <span className="lv-n">3</span>
        </div>
        <a className="lv-text" href="#/campaigns">
          전체 보기
          <I.ArrowRight16 />
        </a>
      </div>
      <div className="lv-cards">
        <a
          className="lv-card lv-panel"
          href="#/performance/brief/sun?via=home"
          aria-label="여름 선케어 상담 상세 성과"
        >
          <div className="lv-c-top">
            <span className="lv-art fill0">
              <I.Glyph66 />
            </span>
            <div className="lv-c-name">
              <span className="lv-due">D-11</span>
              <h3>여름 선케어 상담</h3>
            </div>
            <I.ChevronRight18 />
          </div>
          <div className="lv-measure">
            <div className="lv-metric">
              <span>상담 접수</span> <b>74</b>
              <small>/ 80건</small>
            </div>
            <strong>92.5%</strong>
          </div>
          <div className="lv-track " aria-label="목표 달성률 92.5%">
            <i
              style={{
                width: "92.5%",
              }}
            />
          </div>
        </a>
        <a
          className="lv-card lv-panel"
          href="#/performance/brief/launch?via=home"
          aria-label="여름 선케어 신제품 출시 상세 성과"
        >
          <div className="lv-c-top">
            <span className="lv-art fill1">
              <I.Glyph68 />
            </span>
            <div className="lv-c-name">
              <span className="lv-due">D-14</span>
              <h3>여름 선케어 신제품 출시</h3>
            </div>
            <I.ChevronRight18 />
          </div>
          <div className="lv-measure">
            <div className="lv-metric">
              <span>상세페이지 방문</span> <b>620</b>
              <small>/ 1,000세션</small>
            </div>
            <strong>62%</strong>
          </div>
          <div className="lv-track " aria-label="목표 달성률 62%">
            <i
              style={{
                width: "62%",
              }}
            />
          </div>
        </a>
        <a
          className="lv-card lv-panel"
          href="#/performance/brief/voice?via=home"
          aria-label="여름빛 고객 인터뷰 상세 성과"
        >
          <div className="lv-c-top">
            <span className="lv-art fill2">
              <I.Glyph69 />
            </span>
            <div className="lv-c-name">
              <span className="lv-due">D-15</span>
              <h3>여름빛 고객 인터뷰</h3>
            </div>
            <I.ChevronRight18 />
          </div>
          <div className="lv-measure">
            <div className="lv-metric">
              <span>인터뷰 완료</span> <b>8</b>
              <small>/ 20건</small>
            </div>
            <strong>40%</strong>
          </div>
          <div className="lv-track " aria-label="목표 달성률 40%">
            <i
              style={{
                width: "40%",
              }}
            />
          </div>
        </a>
      </div>
    </section>
  );
}
export function Tasks({
  role,
  act,
  basic,
}: {
  role: number;
  act: Action;
  basic: boolean;
}) {
  const [more, setMore] = useState(false);
  const [detail, setDetail] = useState("");
  const rows = tasks[role];
  return (
    <section className="lv-panel lv-tasks">
      <div className="lv-head">
        <div className="lv-heading">
          <I.ListChecks21 />
          <h2>오늘 할 일</h2>
          <span className="lv-n">3</span>
        </div>
      </div>
      <div className="lv-tasklist">{rows.slice(0, 3).map(render)}</div>
      <div className="lv-taskfoot">
        <div className="lv-inline">
          <button
            type="button"
            className="lv-soft"
            onClick={() => act("hcRules", "")}
          >
            <I.CircleHelp16 />
            선정 기준
          </button>
        </div>
        <button
          className="lv-soft"
          aria-expanded={more}
          onClick={() => setMore(!more)}
        >
          {more ? "접기" : "할 일 " + (rows.length - 3) + "건 더 보기"}{" "}
          {more ? "⌃" : "⌄"}
        </button>
      </div>
      {more && <div className="lv-extra">{rows.slice(3).map(render)}</div>}
    </section>
  );
  function render(id: keyof typeof items) {
    const v = items[id];
    return (
      <article className="lv-task" key={id}>
        <div className="lv-taskrow">
          <button
            className={"lv-badge " + v.level}
            aria-expanded={detail === id}
            aria-label={v.title + " 우선순위 근거 보기"}
            onClick={() => setDetail(detail === id ? "" : id)}
          >
            {v.priority}
          </button>
          <div className="lv-info">
            <div>
              <strong>{v.title}</strong>
            </div>
            <small>{v.note}</small>
          </div>
          {v.time}
          {v.link}
        </div>
        {!basic && v.ai}
        {(detail === id || (basic && v.ai)) && v.reason}
      </article>
    );
  }
}
import { useState } from "react";
const items = {
  lead: {
    level: "lv-level0",
    priority: "긴급",
    title: "상담 접수 지연 확인",
    note: "선케어 상담 · 접수 성공률 62% (기준 95%)",
    time: (
      <time className="lv-rush" title="즉시">
        즉시
      </time>
    ),
    link: (
      <a className="lv-cta" href="#/monitoring/incidents/lead">
        관제 열기
        <I.ArrowUpRight16 />
      </a>
    ),
    ai: (
      <div className="lv-ai">
        <span
          className="badge o4 o4-ana"
          data-o4="1"
          title="AI가 읽고 묶고 설명한 것이에요. 결정이 아니에요"
        >
          <I.ScanEye13 />
          AI 분석
        </span>
        <b>선정 이유 · AI 설명</b>
        <span>상담 접수 지연이 감지되어 추가 유입 전에 확인이 필요해요.</span>
        <small className="o4-who">
          <I.ListChecks12 />
          고른 것은 규칙 · 기한 · 위험 · 대기 시간 기준
        </small>
      </div>
    ),
    reason: (
      <div className="lv-why">
        <p>관제센터에서 즉시 조치가 필요한 문제로 확인됐어요.</p>
        <small>관제센터 · 조치 대기</small>
      </div>
    ),
  },
  "dmdm-1": {
    level: "lv-level0",
    priority: "긴급",
    title: "고객 DM 답장",
    note: "상담 문의 · 구매 전에 상담할 수 있나요?",
    time: (
      <time className="lv-rush" title="09:42">
        <I.Clock314 />
        42분 남음
      </time>
    ),
    link: (
      <a className="lv-cta" href="#/inbox/dm-1">
        답장하기
        <I.ArrowUpRight16 />
      </a>
    ),
    ai: null,
    reason: (
      <div className="lv-why">
        <div>
          <span
            className="badge o4 o4-ana"
            data-o4="1"
            title="AI가 읽고 묶고 설명한 것이에요. 결정이 아니에요"
          >
            <I.ScanEye13 />
            AI 분석
          </span>{" "}
          <b>선정 이유 · AI 설명</b>　오늘 09:42에 답장 기한이 끝나요. 한 시간
          안에 처리해야 해요.
        </div>
        <p>
          마감까지 42분 남았어요. 남은 시간이 60분 이하면 긴급으로 표시해요.
        </p>
        <small>통합 인박스 · 답장 필요 · 마감 09:42</small>
      </div>
    ),
  },
  "rjap-094": {
    level: "lv-level1",
    priority: "높음",
    title: "반려된 요청 고치기",
    note: "고객 218 · 답글 · 사유: 교환 기준을 먼저 확인한 뒤 답해 주세요.",
    time: (
      <time className="" title="미지정">
        기한 없음
      </time>
    ),
    link: (
      <a className="lv-cta" href="#/inbox/comment-6">
        고치러 가기
        <I.ArrowUpRight16 />
      </a>
    ),
    ai: null,
    reason: (
      <div className="lv-why">
        <div>
          <span
            className="badge o4 o4-ana"
            data-o4="1"
            title="AI가 읽고 묶고 설명한 것이에요. 결정이 아니에요"
          >
            <I.ScanEye13 />
            AI 분석
          </span>{" "}
          <b>선정 이유 · AI 설명</b>　자동으로 처리하기 어려운 문의라 담당자의
          확인이 필요해요.
        </div>
        <p>반려된 내 요청이에요. 사유대로 고쳐 다시 요청해야 진행돼요.</p>
        <small>통합 인박스 · 반려</small>
      </div>
    ),
  },
  "rjap-092": {
    level: "lv-level1",
    priority: "높음",
    title: "반려된 요청 고치기",
    note: "선케어 상담 · 피드 A · 사유: 할인 근거 자료가 연결되지 않았습니다.",
    time: (
      <time className="" title="미지정">
        기한 없음
      </time>
    ),
    link: (
      <a className="lv-cta" href="#/content/feed-a/review">
        고치러 가기
        <I.ArrowUpRight16 />
      </a>
    ),
    ai: null,
    reason: (
      <div className="lv-why">
        <div>
          <span
            className="badge o4 o4-ana"
            data-o4="1"
            title="AI가 읽고 묶고 설명한 것이에요. 결정이 아니에요"
          >
            <I.ScanEye13 />
            AI 분석
          </span>{" "}
          <b>선정 이유 · AI 설명</b>　자동으로 처리하기 어려운 문의라 담당자의
          확인이 필요해요.
        </div>
        <p>반려된 내 요청이에요. 사유대로 고쳐 다시 요청해야 진행돼요.</p>
        <small>통합 인박스 · 반려</small>
      </div>
    ),
  },
  "humancomment-2": {
    level: "lv-level2",
    priority: "보통",
    title: "제품 문의 댓글 확인",
    note: "고객 071 · AI가 판단을 보류했어요",
    time: (
      <time className="" title="미지정">
        기한 없음
      </time>
    ),
    link: (
      <a className="lv-cta" href="#/inbox/comment-2">
        대화 보기
        <I.ArrowUpRight16 />
      </a>
    ),
    ai: null,
    reason: (
      <div className="lv-why">
        <div>
          <span
            className="badge o4 o4-ana"
            data-o4="1"
            title="AI가 읽고 묶고 설명한 것이에요. 결정이 아니에요"
          >
            <I.ScanEye13 />
            AI 분석
          </span>{" "}
          <b>선정 이유 · AI 설명</b>　자동으로 처리하기 어려운 문의라 담당자의
          확인이 필요해요.
        </div>
        <p>사람의 확인이 필요하지만 정해진 마감 시각이 없어요.</p>
        <small>통합 인박스 · 확인 필요</small>
      </div>
    ),
  },
  "humancomment-7": {
    level: "lv-level2",
    priority: "보통",
    title: "불만 댓글 확인",
    note: "고객 158 · AI가 판단을 보류했어요",
    time: (
      <time className="" title="미지정">
        기한 없음
      </time>
    ),
    link: (
      <a className="lv-cta" href="#/inbox/comment-7">
        대화 보기
        <I.ArrowUpRight16 />
      </a>
    ),
    ai: null,
    reason: (
      <div className="lv-why">
        <div>
          <span
            className="badge o4 o4-ana"
            data-o4="1"
            title="AI가 읽고 묶고 설명한 것이에요. 결정이 아니에요"
          >
            <I.ScanEye13 />
            AI 분석
          </span>{" "}
          <b>선정 이유 · AI 설명</b>　자동으로 처리하기 어려운 문의라 담당자의
          확인이 필요해요.
        </div>
        <p>사람의 확인이 필요하지만 정해진 마감 시각이 없어요.</p>
        <small>통합 인박스 · 확인 필요</small>
      </div>
    ),
  },
  planroutine: {
    level: "lv-level2",
    priority: "보통",
    title: "캠페인 시작 전 확인",
    note: "저녁 루틴 에디션",
    time: (
      <time className="" title="내일 시작">
        내일 시작
      </time>
    ),
    link: (
      <a className="lv-cta" href="#/campaigns/routine">
        상세보기
        <I.ArrowUpRight16 />
      </a>
    ),
    ai: null,
    reason: (
      <div className="lv-why">
        <div>
          <span
            className="badge o4 o4-ana"
            data-o4="1"
            title="AI가 읽고 묶고 설명한 것이에요. 결정이 아니에요"
          >
            <I.ScanEye13 />
            AI 분석
          </span>{" "}
          <b>선정 이유 · AI 설명</b>　내일 시작하는 캠페인의 준비 상태를 확인해
          주세요.
        </div>
        <p>시작일이 내일인 캠페인이에요.</p>
        <small>캠페인 일정 · 내일 시작</small>
      </div>
    ),
  },
  "apap-104": {
    level: "lv-level1",
    priority: "높음",
    title: "콘텐츠 발행 승인",
    note: "여름 선케어 상담 · 피드 B",
    time: (
      <time className="" title="14:00">
        오늘 14:00
      </time>
    ),
    link: (
      <a className="lv-cta" href="#/approvals/ap-104">
        검토하기
        <I.ArrowUpRight16 />
      </a>
    ),
    ai: null,
    reason: (
      <div className="lv-why">
        <div>
          <span
            className="badge o4 o4-ana"
            data-o4="1"
            title="AI가 읽고 묶고 설명한 것이에요. 결정이 아니에요"
          >
            <I.ScanEye13 />
            AI 분석
          </span>{" "}
          <b>선정 이유 · AI 설명</b>　오늘 14:00까지 검토가 필요한 승인
          요청이에요.
        </div>
        <p>오늘 14:00까지 처리해야 해요. 마감까지 60분 넘게 남아 있어요.</p>
        <small>승인 대기열 · 승인 대기 · 마감 14:00</small>
      </div>
    ),
  },
  "adm-t": {
    level: "lv-level1",
    priority: "높음",
    title: "답변 틀 승인",
    note: "책임자가 요청한 답변 틀 1건",
    time: (
      <time className="" title="미지정">
        기한 없음
      </time>
    ),
    link: (
      <a className="lv-cta" href="#/admin/automation/templates">
        검토하기
        <I.ArrowUpRight16 />
      </a>
    ),
    ai: null,
    reason: (
      <div className="lv-why">
        <div>
          <span
            className="badge o4 o4-ana"
            data-o4="1"
            title="AI가 읽고 묶고 설명한 것이에요. 결정이 아니에요"
          >
            <I.ScanEye13 />
            AI 분석
          </span>{" "}
          <b>선정 이유 · AI 설명</b>　자동으로 처리하기 어려운 문의라 담당자의
          확인이 필요해요.
        </div>
        <p>
          책임자가 요청한 답변 틀이에요. 승인해야 자동 발송 후보로 쓸 수 있어요.
        </p>
        <small>통합 인박스 · 승인 대기</small>
      </div>
    ),
  },
  "adm-c": {
    level: "lv-level2",
    priority: "보통",
    title: "정책 충돌 정리",
    note: "열린 충돌 2건 · 예외 승인 또는 정책 수정",
    time: (
      <time className="" title="미지정">
        기한 없음
      </time>
    ),
    link: (
      <a className="lv-cta" href="#/admin/policies/conflicts">
        충돌 보기
        <I.ArrowUpRight16 />
      </a>
    ),
    ai: null,
    reason: (
      <div className="lv-why">
        <div>
          <span
            className="badge o4 o4-ana"
            data-o4="1"
            title="AI가 읽고 묶고 설명한 것이에요. 결정이 아니에요"
          >
            <I.ScanEye13 />
            AI 분석
          </span>{" "}
          <b>선정 이유 · AI 설명</b>　자동으로 처리하기 어려운 문의라 담당자의
          확인이 필요해요.
        </div>
        <p>사람의 확인이 필요하지만 정해진 마감 시각이 없어요.</p>
        <small>통합 인박스 · 확인 필요</small>
      </div>
    ),
  },
  "adm-k": {
    level: "lv-level2",
    priority: "보통",
    title: "지식베이스 문서 검토",
    note: "검토가 필요한 문서 2개 · 지시문 의심",
    time: (
      <time className="" title="미지정">
        기한 없음
      </time>
    ),
    link: (
      <a className="lv-cta" href="#/admin/knowledge">
        검토하기
        <I.ArrowUpRight16 />
      </a>
    ),
    ai: null,
    reason: (
      <div className="lv-why">
        <div>
          <span
            className="badge o4 o4-ana"
            data-o4="1"
            title="AI가 읽고 묶고 설명한 것이에요. 결정이 아니에요"
          >
            <I.ScanEye13 />
            AI 분석
          </span>{" "}
          <b>선정 이유 · AI 설명</b>　자동으로 처리하기 어려운 문의라 담당자의
          확인이 필요해요.
        </div>
        <p>사람의 확인이 필요하지만 정해진 마감 시각이 없어요.</p>
        <small>통합 인박스 · 확인 필요</small>
      </div>
    ),
  },
  "adm-m": {
    level: "lv-level2",
    priority: "보통",
    title: "초대 수락 확인",
    note: "수락 전 멤버 1명 · 7일이 지나면 만료돼요",
    time: (
      <time className="" title="미지정">
        기한 없음
      </time>
    ),
    link: (
      <a className="lv-cta" href="#/admin/members">
        멤버 보기
        <I.ArrowUpRight16 />
      </a>
    ),
    ai: null,
    reason: (
      <div className="lv-why">
        <div>
          <span
            className="badge o4 o4-ana"
            data-o4="1"
            title="AI가 읽고 묶고 설명한 것이에요. 결정이 아니에요"
          >
            <I.ScanEye13 />
            AI 분석
          </span>{" "}
          <b>선정 이유 · AI 설명</b>　자동으로 처리하기 어려운 문의라 담당자의
          확인이 필요해요.
        </div>
        <p>사람의 확인이 필요하지만 정해진 마감 시각이 없어요.</p>
        <small>통합 인박스 · 대기</small>
      </div>
    ),
  },
};
const tasks: (keyof typeof items)[][] = [
  [
    "lead",
    "dmdm-1",
    "rjap-094",
    "rjap-092",
    "humancomment-2",
    "humancomment-7",
    "planroutine",
  ],
  [
    "lead",
    "dmdm-1",
    "apap-104",
    "humancomment-2",
    "humancomment-7",
    "planroutine",
  ],
  [
    "lead",
    "dmdm-1",
    "apap-104",
    "adm-t",
    "humancomment-2",
    "humancomment-7",
    "adm-c",
    "adm-k",
    "adm-m",
    "planroutine",
  ],
];
