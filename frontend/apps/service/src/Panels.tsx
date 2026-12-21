import * as I from "./Icons";
import type { User, Action, Submit } from "./demo";
type Props = {
  user: User;
  act: Action;
  submit: Submit;
  read: boolean;
  busy: boolean;
  theme: string;
  basic: boolean;
  answer: string;
};
export function Account({ act, user, submit, theme }: Props) {
  return (
    <>
      <div className="dialog-head">
        <h2 id="dialog-title">내 계정 · 환경설정</h2>
        <button
          className="iconbtn"
          type="button"
          aria-label="닫기"
          title="닫기"
          onClick={() => act("close", "")}
        >
          <I.X18 />
        </button>
      </div>
      <div className="dialog-body">
        <div className="stack">
          <div>
            <div className="fact">
              <span>이름</span>
              <strong>{user.name}</strong>
            </div>
            <div className="fact">
              <span>현재 역할</span>
              <strong>{user.role}</strong>
            </div>
            <div className="fact">
              <span>로그인 이메일</span>
              <strong>{user.mail}</strong>
            </div>
          </div>
          <form onSubmit={submit}>
            <label className="field">
              시연할 역할
              <select name="role" defaultValue={user.role}>
                <option value="마케팅 책임자">마케팅 책임자</option>
                <option value="마케터">마케터</option>
                <option value="고객사 관리자">고객사 관리자</option>
                <option value="MOA 운영자">MOA 운영자</option>
              </select>
            </label>
            <button type="submit" className="primary">
              이 역할로 열기
              <I.ArrowRight16 />
            </button>
            <p className="form-error" aria-live="polite" />
          </form>
          <section className="theme-pick acct-set" aria-label="환경설정">
            <b>
              <I.Settings14 /> 환경설정
            </b>
            <div className="acct-set-row">
              <span>
                <strong>화면 색</strong>
                <small>
                  지금은 {theme} 화면이에요. 기본 · 라이트 · 다크와 컬러
                  프리셋을 고르거나 직접 조합해요.
                </small>
              </span>
              <button
                type="button"
                className="amb-open"
                onClick={() => act("ambient", "")}
              >
                <span>화면 색 바꾸기</span>
              </button>
            </div>
            <div className="acct-set-row">
              <span>
                <strong>내 거울 리포트 구독</strong>
                <small>매주 월 09:00 · 전체 계정 · 사람마다 따로 받아요</small>
              </span>
              <button
                type="button"
                className="amb-open"
                onClick={() => act("mrAuto", "")}
              >
                <span>구독 설정</span>
              </button>
            </div>
            <div className="acct-set-row ma-entry">
              <span>
                <strong>내 AI 설정</strong>
                <small>
                  문구 · 답글 · 보고서 같은 AI 결과에 내 작업 습관을 반영해요.
                  아직 쓰는 기능이 없어요.
                </small>
              </span>
              <button
                type="button"
                className="amb-open ma-open"
                onClick={() => act("myAi", "")}
              >
                <I.Sparkles15 />
                <span>AI 설정 바꾸기</span>
              </button>
            </div>
          </section>
          <button
            type="button"
            className="quiet"
            onClick={() => act("resetDialog", "")}
          >
            <I.RotateCcw16 />
            시연 데이터 초기화
          </button>
          <div className="inline rf-acct">
            <button
              type="button"
              className="quiet mini"
              onClick={() => act("rfTerms", "")}
            >
              <I.FileText16 />
              약관 다시 보기
            </button>
            <button
              type="button"
              className="secondary"
              onClick={() => act("rfLogout", "")}
            >
              <I.LogOut16 />
              로그아웃
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
export function About({ act, basic }: Props) {
  return (
    <>
      <div className="dialog-head">
        <h2 id="dialog-title">프로토타입 시연 정보</h2>
        <button
          className="iconbtn"
          type="button"
          aria-label="닫기"
          title="닫기"
          onClick={() => act("close", "")}
        >
          <I.X18 />
        </button>
      </div>
      <div className="dialog-body">
        <p>
          2026년 6월 3일 오전을 기준으로 한 합성 데이터입니다. 작업 내용은 이
          브라우저에 저장됩니다. 승인·채널 발송·AI 생성은 로컬 시뮬레이션입니다.
        </p>
        <p>
          내 계정에서 고객사 역할을 전환할 수 있습니다. MOA 운영자는 별도 OPS
          앱을 사용합니다.
        </p>
        <button
          type="button"
          className="secondary"
          onClick={() => act("account", "")}
        >
          시연 역할 선택
        </button>
        <div className="lv-actions">
          <button
            type="button"
            className="secondary"
            onClick={() => act("lvToggleAI", "")}
          >
            <I.Sparkles16 />
            {basic ? "AI 연결 복구" : "AI 연결 실패 시연"}
          </button>
        </div>
      </div>
    </>
  );
}
export function Legal({ act }: Props) {
  return (
    <>
      <div className="dialog-head">
        <h2 id="dialog-title">이용 안내</h2>
        <button
          className="iconbtn"
          type="button"
          aria-label="닫기"
          title="닫기"
          onClick={() => act("close", "")}
        >
          <I.X18 />
        </button>
      </div>
      <div className="dialog-body">
        <p>
          이 시안은 가상 브랜드의 교육·검토용 업무 공간입니다. 실제 고객과 인증
          정보를 입력하지 마세요.
        </p>
        <p>AI 해석과 검수 결과는 참고 정보이며 법률 자문이 아닙니다.</p>
      </div>
    </>
  );
}
export function More({ act }: Props) {
  return (
    <>
      <div className="dialog-head">
        <h2 id="dialog-title">전체 메뉴</h2>
        <button
          className="iconbtn"
          type="button"
          aria-label="닫기"
          title="닫기"
          onClick={() => act("close", "")}
        >
          <I.X18 />
        </button>
      </div>
      <div className="dialog-body">
        <nav>
          <div className="nav-group">
            <p className="nav-label">매일 운영</p>
            <a
              href="#/home"
              className="navitem active"
              aria-current="page"
              title="오늘 브리핑"
              aria-label="오늘 브리핑"
            >
              <I.PanelsTopLeft19 />
              <span>오늘 브리핑</span>
            </a>
            <a
              href="#/approvals"
              className="navitem "
              title="승인 대기열"
              aria-label="승인 대기열"
            >
              <I.BadgeCheck19 />
              <span>승인 대기열</span>
              <span className="count">1</span>
            </a>
            <a
              href="#/inbox"
              className="navitem "
              title="통합 인박스"
              aria-label="통합 인박스"
            >
              <I.Inbox19 />
              <span>통합 인박스</span>
              <span
                className="count"
                title="대응할 것 · 처리 대기 글과 확인 필요 외부 언급"
              >
                10
              </span>
            </a>
            <a
              href="#/monitoring"
              className="navitem "
              title="관제센터"
              aria-label="관제센터"
            >
              <I.Activity19 />
              <span>관제센터</span>
            </a>
          </div>
          <div className="nav-group">
            <p className="nav-label">기획 · 제작</p>
            <a
              href="#/campaigns"
              className="navitem "
              title="캠페인"
              aria-label="캠페인"
            >
              <I.Megaphone19 />
              <span>캠페인</span>
            </a>
            <a
              href="#/meetings"
              className="navitem "
              title="전략 회의"
              aria-label="전략 회의"
            >
              <I.MessagesSquare19 />
              <span>전략 회의</span>
            </a>
            <a
              href="#/influencers"
              className="navitem "
              title="인플루언서"
              aria-label="인플루언서"
            >
              <I.Users19 />
              <span>인플루언서</span>
            </a>
            <a
              href="#/content"
              className="navitem "
              title="콘텐츠"
              aria-label="콘텐츠"
            >
              <I.Images19 />
              <span>콘텐츠</span>
            </a>
            <a
              href="#/expo"
              className="navitem "
              title="가상 전시장"
              aria-label="가상 전시장"
            >
              <I.Layers319 />
              <span>가상 전시장</span>
            </a>
          </div>
          <div className="nav-group">
            <p className="nav-label">분석 · 돌아보기</p>
            <a
              href="#/performance"
              className="navitem "
              title="성과"
              aria-label="성과"
            >
              <I.ChartNoAxesCombined19 />
              <span>성과</span>
            </a>
            <a
              href="#/shopper"
              className="navitem "
              title="미스터리 쇼퍼"
              aria-label="미스터리 쇼퍼"
            >
              <I.ScanEye19 />
              <span>미스터리 쇼퍼</span>
            </a>
            <a
              href="#/mirror"
              className="navitem "
              title="브랜드 거울 리포트"
              aria-label="브랜드 거울 리포트"
            >
              <I.BookOpen19 />
              <span>브랜드 거울 리포트</span>
            </a>
          </div>
          <a
            href="#/admin"
            className="navitem "
            title="설정 보기"
            aria-label="설정 보기"
          >
            <I.Settings19 />
            <span>설정 보기</span>
          </a>
        </nav>
      </div>
    </>
  );
}
export function NewCampaign({ act, submit }: Props) {
  return (
    <>
      <div className="dialog-head">
        <h2 id="dialog-title">캠페인 만들기</h2>
        <button
          className="iconbtn"
          type="button"
          aria-label="닫기"
          title="닫기"
          onClick={() => act("close", "")}
        >
          <I.X18 />
        </button>
      </div>
      <div className="dialog-body">
        <form className="d3-prefill" onSubmit={submit}>
          <div className="d3-prefill-note">
            <span
              className="badge o4 o4-draft"
              data-o4="1"
              title="AI가 만든 글 · 이미지 · 안이에요. 사람이 고칠 수 있어요"
            >
              <I.Sparkles13 />
              AI 초안
            </span>
            <span>
              <b>AI가 채운 초안으로 열었어요.</b> 지난 캠페인 성과 · 거울 리포트
              · 브랜드 기준을 읽고 채웠어요. 바꾼 칸에는 ‘고침’이 붙어요.
            </span>
          </div>
          <div className="d3-prefill-top">
            <button
              type="button"
              className="secondary mini"
              onClick={() => act("d3DlgClear", "")}
            >
              <I.CircleMinus16 />
              초안 없이 쓰기
            </button>
          </div>
          <p className="formhint">
            <em className="req">필수</em> 항목만 채우면 바로 만들 수 있어요.
          </p>
          <label className="field">
            <span className="req-l">
              캠페인 이름<em className="req">필수</em>
            </span>
            <input
              type="text"
              name="name"
              defaultValue="여름 선케어 상담 2차"
              required
              className="d3-ai"
            />
          </label>
          <label className="field">
            <span className="req-l">
              목표<em className="req">필수</em>
            </span>
            <textarea
              name="goal"
              rows={2}
              required
              className="d3-ai"
              defaultValue="선케어 상담 신청 확대"
            />
          </label>
          <div className="fields">
            <label className="field">
              <span className="req-l">
                시작일<em className="req">필수</em>
              </span>
              <input
                type="date"
                name="from"
                defaultValue="2026-06-03"
                required
                className="d3-ai"
              />
            </label>
            <label className="field">
              <span className="req-l">
                종료일<em className="req">필수</em>
              </span>
              <input
                type="date"
                name="to"
                defaultValue="2026-06-17"
                required
                className="d3-ai"
              />
            </label>
          </div>
          <input type="hidden" name="metric" defaultValue="" />
          <input
            type="hidden"
            name="target"
            defaultValue="지난달 상담 후 구매한 고객"
          />
          <input type="hidden" name="budget" defaultValue="2000000" />
          <div className="cn-later">
            <I.ListChecks15 />
            <div>
              <strong>만든 뒤 캠페인 상세에서 설정해요</strong>
              <small>
                목표 지표 · 목표 수치 · 총예산 · 예상 제작비 · 연결 수단 · 타깃
                페르소나
              </small>
            </div>
          </div>
          <button type="submit" className="primary">
            캠페인 만들기
            <I.ArrowRight16 />
          </button>
          <p className="form-error" aria-live="polite" />
        </form>
      </div>
    </>
  );
}
export function Chat({ act, user, submit, answer }: Props) {
  return (
    <>
      <div className="dialog-head">
        <h2 id="dialog-title">업무 어시스턴트</h2>
        <button
          className="iconbtn"
          type="button"
          aria-label="닫기"
          title="닫기"
          onClick={() => act("close", "")}
        >
          <I.X18 />
        </button>
      </div>
      <div className="dialog-body">
        <div className="as">
          <div className="as-top">
            <div className="as-who">
              <span className="as-org">
                <I.Sun14 />
                여름빛
              </span>
              <span className="as-role">{user.role}</span>
              <span className="as-here">
                <I.Eye13 />
                지금 화면 · 오늘 브리핑
              </span>
            </div>
            <p className="as-notice">
              <I.Sparkles13 />
              MOA는 AI를 사용하는 서비스예요. 외부 조치는 조치별 승인 방식을
              따라요.
            </p>
          </div>
          <ul className="as-can" aria-label="어시스턴트가 하는 일">
            <li>
              <I.ChartColumn13 />
              조회
            </li>
            <li>
              <I.BookOpen13 />
              근거 찾기
            </li>
            <li>
              <I.Send13 />
              조치 요청
            </li>
            <li>
              <I.CircleUserRound13 />
              사람에게 넘김
            </li>
            <li className="lock">
              <I.Lock13 />
              직접 실행 안 함
            </li>
          </ul>
          <div className="as-log" aria-live="polite">
            <div className="as-empty">
              <span className="as-orb">
                <I.Sparkles22 />
              </span>
              <h3>무엇을 도와드릴까요?</h3>
              <p>지금 보는 화면과 우리 고객사 데이터로 답해요.</p>
              <div className="as-ex">
                <button onClick={() => act("ask", "오늘 승인할 건이 있어?")}>
                  <span>
                    <I.BadgeCheck16 />
                  </span>
                  <small>승인</small>
                  <b>오늘 승인할 건이 있어?</b>
                </button>
                <button onClick={() => act("ask", "답장 급한 DM 있어?")}>
                  <span>
                    <I.MessagesSquare16 />
                  </span>
                  <small>고객 반응</small>
                  <b>답장 급한 DM 있어?</b>
                </button>
                <button
                  onClick={() => act("ask", "상담 접수 오류는 복구됐어?")}
                >
                  <span>
                    <I.Activity16 />
                  </span>
                  <small>이상 신호</small>
                  <b>상담 접수 오류는 복구됐어?</b>
                </button>
                <button onClick={() => act("ask", "할인 문구 써도 돼?")}>
                  <span>
                    <I.BookOpen16 />
                  </span>
                  <small>근거</small>
                  <b>할인 문구 써도 돼?</b>
                </button>
              </div>
            </div>
          </div>
          {answer && (
            <p role="status" className="as-foot">
              {answer}
            </p>
          )}
          <form className="as-form" onSubmit={submit}>
            <label className="sr-only" htmlFor="as-q">
              질문
            </label>
            <input
              id="as-q"
              name="question"
              maxLength={300}
              required
              autoComplete="off"
              placeholder="물어보거나 맡겨 보세요 · 예: 피드 B 발행 승인 요청 올려줘"
            />
            <button type="submit" className="as-send" aria-label="보내기">
              <I.ArrowUp17 />
            </button>
          </form>
          <p className="as-foot">
            시연 데이터로 답해요 · 로컬 미리보기 · Ctrl+K
          </p>
        </div>
      </div>
    </>
  );
}
export function LvHelp({ act }: Props) {
  return (
    <>
      <div className="dialog-head">
        <h2 id="dialog-title">MOA 사용 가이드</h2>
        <button
          className="iconbtn"
          type="button"
          aria-label="닫기"
          title="닫기"
          onClick={() => act("close", "")}
        >
          <I.X18 />
        </button>
      </div>
      <div className="dialog-body">
        <div className="lv-pop">
          <div className="lv-lessons">
            <details>
              <summary>
                <I.Megaphone18 />첫 캠페인 만들기
                <I.ChevronDown15 />
              </summary>
              <ol>
                <li>캠페인 이름과 목표를 적고 집행 기간을 정해요.</li>
                <li>
                  캠페인 상세에서 목표 지표와 수치, 총예산, 마케팅 수단을
                  확인해요.
                </li>
                <li>시작일이 되면 홈에서 목표 달성률을 확인할 수 있어요.</li>
              </ol>
              <a className="lv-text" href="#/campaigns">
                캠페인 열기
                <I.ArrowUpRight16 />
              </a>
            </details>
            <details>
              <summary>
                <I.Images18 />
                콘텐츠 제작과 승인
                <I.ChevronDown15 />
              </summary>
              <ol>
                <li>캠페인을 선택하고 콘텐츠 제작 요청서를 확인해요.</li>
                <li>초안의 검수 결과와 정책 근거를 확인해요.</li>
                <li>
                  수정을 마치면 승인을 요청하고 승인 대기열에서 진행 상태를
                  확인해요.
                </li>
              </ol>
              <a className="lv-text" href="#/content">
                콘텐츠 열기
                <I.ArrowUpRight16 />
              </a>
            </details>
            <details>
              <summary>
                <I.Inbox18 />
                고객 문의 처리하기
                <I.ChevronDown15 />
              </summary>
              <ol>
                <li>통합 인박스에서 답장이 필요한 대화를 열어요.</li>
                <li>DM의 남은 시간과 문의 내용을 살펴보세요.</li>
                <li>
                  답장 초안을 검토하고 승인 방식에 따라 요청하거나 전송해요.
                </li>
              </ol>
              <a className="lv-text" href="#/inbox">
                통합 인박스 열기
                <I.ArrowUpRight16 />
              </a>
            </details>
            <details>
              <summary>
                <I.ChartNoAxesCombined18 />
                다음 전략 준비하기
                <I.ChevronDown15 />
              </summary>
              <ol>
                <li>캠페인 카드에서 목표 대비 실적을 확인해요.</li>
                <li>브랜드 거울 리포트에서 고객 반응과 근거를 읽어 보세요.</li>
                <li>
                  전략 회의에서 다음 안건을 선택하고 역할별 의견을 검토해요.
                </li>
              </ol>
              <a className="lv-text" href="#/meetings">
                전략 회의 열기
                <I.ArrowUpRight16 />
              </a>
            </details>
            <details className="o4-guide">
              <summary>
                <I.Tag18 />
                AI 표시는 어떻게 읽나요?
                <I.ChevronDown15 />
              </summary>
              <div className="stack o4-leg">
                <div className="o4-legrow">
                  <span className="badge o4 o4-draft" data-o4="1">
                    <I.Sparkles13 />
                    AI 초안
                  </span>
                  <p>AI가 만든 글 · 이미지 · 안이에요. 사람이 고칠 수 있어요</p>
                </div>
                <div className="o4-legrow">
                  <span className="badge o4 o4-ana" data-o4="1">
                    <I.ScanEye13 />
                    AI 분석
                  </span>
                  <p>AI가 읽고 묶고 설명한 것이에요. 결정이 아니에요</p>
                </div>
                <div className="o4-legrow">
                  <span className="badge o4 o4-rule" data-o4="1">
                    <I.ListChecks13 />
                    규칙 판정
                  </span>
                  <p>
                    규칙 · 계산이 정한 값이에요. 같은 입력이면 같은 결과예요
                  </p>
                </div>
                <div className="o4-legrow">
                  <span className="badge o4 o4-human" data-o4="1">
                    <I.CircleUserRound13 />
                    사람 결정
                  </span>
                  <p>사람이 고르거나 승인한 것이에요</p>
                </div>
                <div className="o4-legrow">
                  <span className="o4-ref" data-o4="1">
                    참고용
                  </span>
                  <p>
                    출처가 아니라 신뢰 상태예요. 표본이 5건 미만이거나 적중률이
                    50% 미만이면 붙고 자동 실행 근거에서 빠져요.
                  </p>
                </div>
                <div className="o4-legrow">
                  <span className="o4-hit" data-o4="1">
                    <I.Target12 />
                    적중 86% · 표본 42
                  </span>
                  <p>
                    그 AI가 최근에 낸 결과가 실제와 맞은 비율이에요. 예측-실적
                    원장에서 계산해요. 누르면 성과 &gt; 신뢰도로 가요.
                  </p>
                </div>
                <p className="formhint">
                  AI가 쓴 문장은 ‘~로 보여요’처럼 추정형으로 · 규칙 결과는
                  ‘~입니다 · 기준 OO’처럼 단정형으로 써요.
                </p>
              </div>
            </details>
          </div>
          <a className="lv-back" href="#/welcome">
            첫 이용 안내 다시 보기
            <I.BookOpen16 />
          </a>
        </div>
      </div>
    </>
  );
}
export function HcRules({ act }: Props) {
  return (
    <>
      <div className="dialog-head">
        <h2 id="dialog-title">오늘 할 일 선정 기준</h2>
        <button
          className="iconbtn"
          type="button"
          aria-label="닫기"
          title="닫기"
          onClick={() => act("close", "")}
        >
          <I.X18 />
        </button>
      </div>
      <div className="dialog-body">
        <div className="lv-pop">
          <p>
            DM 답장 기한 · 승인 대기 · 관제 이슈 · 캠페인 일정을 규칙이 함께
            보고 골라요. 같은 건은 묶고 우선순위 → 마감 → 등록 순으로 최대 3건을
            보여 줘요.
          </p>
          <div>
            <div className="fact">
              <span>긴급</span>
              <strong>즉시 조치가 필요하거나 마감까지 60분 이하</strong>
            </div>
            <div className="fact">
              <span>높음</span>
              <strong>오늘 마감까지 60분 초과</strong>
            </div>
            <div className="fact">
              <span>보통</span>
              <strong>기한이 없거나 내일 이후가 마감인 업무</strong>
            </div>
          </div>
          <p>
            할 일은 사람이 직접 더하지 않아요. DM · 승인 · 관제 이슈는 연결된
            화면에서 처리하면 목록에서 빠져요.
          </p>
          <p>
            우선순위 표시를 눌러 근거를 볼 수 있어요. 업무는 규칙으로 정하고
            AI는 선정 이유를 설명해요. 이 시안에서는 예시 문장을 사용해요.
          </p>
          <details>
            <summary>모듈별 상태 보기</summary>
            <table className="data-table">
              <thead>
                <tr>
                  <th>업무</th>
                  <th>상태</th>
                  <th>바로가기</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>캠페인</td>
                  <td>
                    <span className="badge ok" data-o4="1">
                      <I.Check13 />
                      정상
                    </span>
                  </td>
                  <td>
                    <a className="textlink" href="#/campaigns">
                      열기
                    </a>
                  </td>
                </tr>
                <tr>
                  <td>전략 회의</td>
                  <td>
                    <span className="badge ok" data-o4="1">
                      <I.Check13 />
                      정상
                    </span>
                  </td>
                  <td>
                    <a className="textlink" href="#/meetings">
                      열기
                    </a>
                  </td>
                </tr>
                <tr>
                  <td>콘텐츠</td>
                  <td>
                    <span className="badge ok" data-o4="1">
                      <I.Check13 />
                      정상
                    </span>
                  </td>
                  <td>
                    <a className="textlink" href="#/content">
                      열기
                    </a>
                  </td>
                </tr>
                <tr>
                  <td>검수</td>
                  <td>
                    <span className="badge ok" data-o4="1">
                      <I.Check13 />
                      정상
                    </span>
                  </td>
                  <td>
                    <a className="textlink" href="#/content/feed-a/review">
                      열기
                    </a>
                  </td>
                </tr>
                <tr>
                  <td>승인 대기열</td>
                  <td>
                    <span className="badge ok" data-o4="1">
                      <I.Check13 />
                      정상
                    </span>
                  </td>
                  <td>
                    <a className="textlink" href="#/approvals">
                      열기
                    </a>
                  </td>
                </tr>
                <tr>
                  <td>인박스</td>
                  <td>
                    <span className="badge ok" data-o4="1">
                      <I.Check13 />
                      정상
                    </span>
                  </td>
                  <td>
                    <a className="textlink" href="#/inbox">
                      열기
                    </a>
                  </td>
                </tr>
                <tr>
                  <td>관제센터</td>
                  <td>
                    <span className="badge warn" data-o4="1">
                      <I.Clock313 />
                      확인 필요
                    </span>
                  </td>
                  <td>
                    <a className="textlink" href="#/monitoring">
                      열기
                    </a>
                  </td>
                </tr>
                <tr>
                  <td>성과</td>
                  <td>
                    <span className="badge ok" data-o4="1">
                      <I.Check13 />
                      정상
                    </span>
                  </td>
                  <td>
                    <a className="textlink" href="#/performance">
                      열기
                    </a>
                  </td>
                </tr>
                <tr>
                  <td>브랜드 거울</td>
                  <td>
                    <span className="badge ok" data-o4="1">
                      <I.Check13 />
                      정상
                    </span>
                  </td>
                  <td>
                    <a className="textlink" href="#/mirror">
                      열기
                    </a>
                  </td>
                </tr>
                <tr>
                  <td>인플루언서</td>
                  <td>
                    <span className="badge ok" data-o4="1">
                      <I.Check13 />
                      정상
                    </span>
                  </td>
                  <td>
                    <a className="textlink" href="#/influencers">
                      열기
                    </a>
                  </td>
                </tr>
                <tr>
                  <td>가상 전시장</td>
                  <td>
                    <span className="badge ok" data-o4="1">
                      <I.Check13 />
                      정상
                    </span>
                  </td>
                  <td>
                    <a className="textlink" href="#/expo">
                      열기
                    </a>
                  </td>
                </tr>
                <tr>
                  <td>미스터리 쇼퍼</td>
                  <td>
                    <span className="badge ok" data-o4="1">
                      <I.Check13 />
                      정상
                    </span>
                  </td>
                  <td>
                    <a className="textlink" href="#/shopper">
                      열기
                    </a>
                  </td>
                </tr>
                <tr>
                  <td>협업 제안</td>
                  <td>
                    <span className="badge ok" data-o4="1">
                      <I.Check13 />
                      정상
                    </span>
                  </td>
                  <td>
                    <a className="textlink" href="#/influencers/proposals">
                      열기
                    </a>
                  </td>
                </tr>
                <tr>
                  <td>유튜브 콘텐츠</td>
                  <td>
                    <span className="badge ok" data-o4="1">
                      <I.Check13 />
                      정상
                    </span>
                  </td>
                  <td>
                    <a className="textlink" href="#/inbox/youtube">
                      열기
                    </a>
                  </td>
                </tr>
              </tbody>
            </table>
          </details>
        </div>
      </div>
    </>
  );
}
export function Forgot({ act, submit }: Props) {
  return (
    <>
      <div className="dialog-head">
        <h2 id="dialog-title">비밀번호 재설정</h2>
        <button
          className="iconbtn"
          type="button"
          aria-label="닫기"
          title="닫기"
          onClick={() => act("close", "")}
        >
          <I.X18 />
        </button>
      </div>
      <div className="dialog-body">
        <p>
          가입한 이메일로 재설정 링크를 보내요. 계정이 있는지는 화면에 알려
          드리지 않아요.
        </p>
        <form onSubmit={submit}>
          <label className="field">
            이메일
            <input type="email" name="mail" defaultValue="" required />
          </label>
          <button type="submit" className="primary">
            재설정 링크 보내기
            <I.ArrowRight16 />
          </button>
          <p className="form-error" aria-live="polite" />
        </form>
      </div>
    </>
  );
}
export function Jobs({ act, busy }: Props) {
  return (
    <div className="notice-pop jobs-pop" role="dialog" aria-label="AI 작업">
      <div className="notice-head">
        <strong>AI 작업</strong>
        <small>진행 중 {busy ? 1 : 0}개</small>
      </div>
      <div className="notice-list">
        {busy ? (
          <div className="job-item">
            <div>
              <b>검수 · 선케어 상담 · 피드 A</b>
              <small>검수 2/4 · 플랫폼 정책 확인 중 · 시작 08:58</small>
            </div>
            <div className="job-acts">
              <button
                type="button"
                className="mini"
                onClick={() => act("cancelJob", "job-feed-a")}
              >
                취소
              </button>
              <a className="job-link textlink" href="#/content/feed-a/review">
                결과 화면
              </a>
            </div>
          </div>
        ) : (
          <p>진행 중인 작업이 없어요.</p>
        )}
      </div>
      <p className="formhint jobs-foot">
        여름빛 고객사의 작업만 표시합니다. 끝난 작업은 10분 동안 남습니다.
      </p>
    </div>
  );
}
export function Notices({ act, read }: Props) {
  return (
    <div className="notice-pop" role="dialog" aria-label="알림">
      <div className="notice-head">
        <strong>
          알림 <small>안 읽음 {read ? 0 : 8}</small>
        </strong>
        <button
          type="button"
          className="read-all"
          onClick={() => act("hcReadAll", "")}
        >
          <I.CheckCheck16 />
          모두 읽음 처리
        </button>
      </div>
      <div className="notice-list">
        <a
          href="#/approvals/ap-094"
          className={read ? "notice-item" : "notice-item not-read"}
        >
          <I.BadgeCheck16 />
          <span>
            <b>
              고객 218 · 답글 · 반려됐어요 · 사유: 교환 기준을 먼저 확인한 뒤
              답해 주세요.
            </b>
            <small>승인 · 08:58</small>
          </span>
        </a>
        <a
          href="#/mirror/june"
          className={read ? "notice-item" : "notice-item not-read"}
        >
          <I.ChartNoAxesCombined16 />
          <span>
            <b>
              구매 전 상담 문의가 지난주 12건에서 이번 주 18건으로 늘었어요.
            </b>
            <small>분석 · 09:00</small>
          </span>
        </a>
        <a
          href="#/monitoring/incidents/lead"
          className={read ? "notice-item" : "notice-item not-read"}
        >
          <I.Activity16 />
          <span>
            <b>상담 접수 복구 여부를 확인해 주세요.</b>
            <small>관제 · 08:54</small>
          </span>
        </a>
        <a
          href="#/approvals/ap-104"
          className={read ? "notice-item" : "notice-item not-read"}
        >
          <I.BadgeCheck16 />
          <span>
            <b>선케어 피드 B 발행 · 승인을 요청했어요</b>
            <small>승인 · 08:52</small>
          </span>
        </a>
        <a
          href="#/monitoring/incidents/lead"
          className={read ? "notice-item" : "notice-item not-read"}
        >
          <I.Activity16 />
          <span>
            <b>상담 접수 지연이 감지됐습니다.</b>
            <small>관제 · 08:42</small>
          </span>
        </a>
        <a
          href="#/inbox/mentions"
          className={read ? "notice-item" : "notice-item not-read"}
        >
          <I.ChartNoAxesCombined16 />
          <span>
            <b>위험 높은 언급 1건 · 네이버 블로그</b>
            <small>분석 · 08:31</small>
          </span>
        </a>
        <a
          href="#/shopper"
          className={read ? "notice-item" : "notice-item not-read"}
        >
          <I.ChartNoAxesCombined16 />
          <span>
            <b>미스터리 쇼퍼가 상담 접수 실패를 찾았습니다.</b>
            <small>분석 · 08:21</small>
          </span>
        </a>
        <a
          href="#/approvals/ap-092"
          className={read ? "notice-item" : "notice-item not-read"}
        >
          <I.BadgeCheck16 />
          <span>
            <b>
              선케어 상담 · 피드 A · 반려됐어요 · 사유: 할인 근거 자료가
              연결되지 않았습니다.
            </b>
            <small>승인 · 6.1 03:00</small>
          </span>
        </a>
      </div>
    </div>
  );
}
export function Desc({}: Props) {
  return (
    <aside className="dsc-panel" aria-label="화면 디스크립션">
      <div className="dsc-top">
        <span>디스크립션</span>
        <label className="dsc-common">
          <input type="checkbox" data-dsc-common="" /> 공통 영역 번호
        </label>
        <button
          type="button"
          className="dsc-x"
          data-dsc-off=""
          aria-label="디스크립션 닫기"
          title="닫기 (Shift+D)"
        >
          ×
        </button>
      </div>
      <div className="dsc-body">
        <div className="dsc-id">
          <span className="dsc-scr">SCR-001</span>
          <h2>홈 · 오늘 브리핑</h2>
          <code>/home</code>
        </div>
        <dl className="dsc-meta">
          <div>
            <dt>관련 기능</dt>
            <dd>
              <span className="dsc-chip">F-013</span>
              <span className="dsc-chip">F-091</span>
            </dd>
          </div>
          <div>
            <dt>쓰는 사람</dt>
            <dd>관리자 · 책임자 · 마케터</dd>
          </div>
        </dl>
        <ul className="dsc-bul dsc-sum">
          <li>로그인하면 처음 보는 화면</li>
          <li>
            이번 주 마케팅 캘린더 · 오늘 처리할 일 3건 · 진행 중인 캠페인을 한
            화면에 모음
          </li>
          <li>각 업무 화면(승인 · 인박스 · 관제 · 캠페인)으로 보냄</li>
          <li>
            할 일 선정과 순서 · 긴급도 · 달성률 · D-day는 규칙 · AI는 선정 이유
            문장만 씀
          </li>
          <li>오늘 할 일은 역할마다 다름</li>
          <li>
            마케터는 승인 건 대신 반려된 내 요청 · 관리자는 설정 할 일이 더해짐
          </li>
        </ul>
        <h3 className="dsc-h">
          화면 요소 <small>14/15 표시 중</small>
        </h3>
        <ol className="dsc-list">
          <li className="dsc-item off" data-dsc="0">
            <button type="button" className="dsc-head" data-dsc-go="0">
              <span className="dsc-no ">1</span>
              <strong>공지 띠</strong>
              <em>지금 상태에선 안 보임</em>
            </button>
            <ul className="dsc-bul ">
              <li>
                MOA 운영자가 게시한 공지 중 이 고객사 대상 공지를 한 줄로
                표시(F-091)
              </li>
              <li>게시 중인 공지가 없으면 나오지 않음</li>
            </ul>
            <div className="dsc-row">
              <b>흐름</b>
              <span>누르기 → 공지사항 창</span>
            </div>
            <div className="dsc-row">
              <b>영향</b>
              <span>운영자 공지 관리(/ops)의 게시 상태가 띠를 정한다</span>
            </div>
          </li>
          <li className="dsc-item " data-dsc="1">
            <button type="button" className="dsc-head" data-dsc-go="1">
              <span className="dsc-no ">2</span>
              <strong>화면 제목 · 기준 시각</strong>
            </button>
            <ul className="dsc-bul ">
              <li>
                "오늘 브리핑"과 오늘 날짜 · 기준 시각 · 시연 데이터 꼬리표
              </li>
              <li>기준 시각은 화면을 열어 둔 동안 분 단위로 다시 씀</li>
            </ul>
            <div className="dsc-row">
              <b>흐름</b>
              <span>
                접속 → 날짜 · 기준 시각 표시 → 시간이 지나면 기준 시각과 오늘 할
                일 다시 계산
              </span>
            </div>
            <div className="dsc-row">
              <b>영향</b>
              <span>없음(표시만)</span>
            </div>
          </li>
          <li className="dsc-item " data-dsc="2">
            <button type="button" className="dsc-head" data-dsc-go="2">
              <span className="dsc-no ">3</span>
              <strong>새 캠페인</strong>
            </button>
            <ul className="dsc-bul ">
              <li>주 버튼</li>
              <li>누르면 캠페인 만들기 창이 열림</li>
              <li>필수 항목: 이름 · 목표 · 시작일 · 종료일</li>
              <li>
                목표 지표 · 예산 · 수단은 만든 뒤 캠페인 상세에서 정함(F-030)
              </li>
            </ul>
            <div className="dsc-row">
              <b>흐름</b>
              <span>
                누르기 → 캠페인 만들기 창 → 필수 항목 입력 → 캠페인 만들기 →
                캠페인 상세(SCR-005)로 이동 · 닫으면 저장 안 함
              </span>
            </div>
            <div className="dsc-row">
              <b>영향</b>
              <span>
                캠페인 목록(SCR-004) · 이 화면의 캘린더 막대 · 진행 중인 캠페인
                카드
              </span>
            </div>
          </li>
          <li className="dsc-item " data-dsc="3">
            <button type="button" className="dsc-head" data-dsc-go="3">
              <span className="dsc-no ">4</span>
              <strong>마케팅 캘린더</strong>
            </button>
            <ul className="dsc-bul ">
              <li>이번 주 7일 칸 위에 캠페인 기간 막대를 최대 4개 그림</li>
              <li>대상은 진행 예정 · 진행 중 캠페인</li>
              <li>오늘 칸 강조</li>
              <li>넘치면 "+n개 더보기" 표시</li>
            </ul>
            <div className="dsc-row">
              <b>흐름</b>
              <span>
                날짜 누르기 → 월간 캘린더 창에서 그날 진행하는 캠페인 목록 ·
                막대 누르기 → 캠페인 일정 창(기간 · 목표 지표 · 총예산 · 마케팅
                수단) → 캠페인 상세(SCR-005) 또는 상세 성과(SCR-019)
              </span>
            </div>
            <div className="dsc-row">
              <b>영향</b>
              <span>
                캠페인 기간 · 상태를 바꾸면(SCR-005) 막대가 함께 바뀐다
              </span>
            </div>
          </li>
          <li className="dsc-item " data-dsc="4">
            <button type="button" className="dsc-head" data-dsc-go="4">
              <span className="dsc-no ">5</span>
              <strong>월간 보기</strong>
            </button>
            <ul className="dsc-bul ">
              <li>한 달 달력 창(캠페인 캘린더) 열기</li>
              <li>진행 예정 · 진행 중 캠페인만 막대로 보임</li>
              <li>이전 · 다음 · 이번 달로 이동</li>
            </ul>
            <div className="dsc-row">
              <b>흐름</b>
              <span>
                누르기 → 캠페인 캘린더 창 → 날짜 누르기 → 그날 캠페인 목록 →
                캠페인 누르기 → 캠페인 일정 창
              </span>
            </div>
            <div className="dsc-row">
              <b>영향</b>
              <span>없음(보기 전환)</span>
            </div>
          </li>
          <li className="dsc-item " data-dsc="5">
            <button type="button" className="dsc-head" data-dsc-go="5">
              <span className="dsc-no ">6</span>
              <strong>주 이동</strong>
            </button>
            <ul className="dsc-bul ">
              <li>이번 주 범위 표시</li>
              <li>"오늘" · 이전 주 · 다음 주 버튼</li>
            </ul>
            <div className="dsc-row">
              <b>흐름</b>
              <span>누르기 → 주 범위 갱신 → 막대 다시 그림</span>
            </div>
            <div className="dsc-row">
              <b>영향</b>
              <span>없음(보기 전환)</span>
            </div>
          </li>
          <li className="dsc-item " data-dsc="6">
            <button type="button" className="dsc-head" data-dsc-go="6">
              <span className="dsc-no ">7</span>
              <strong>오늘 할 일</strong>
            </button>
            <ul className="dsc-bul ">
              <li>
                규칙이 DM 답장 기한 · 승인 대기 · 관제 이슈 · 사람 확인 대화 ·
                캠페인 일정을 모음
              </li>
              <li>같은 건은 묶고 우선순위 → 마감 → 등록 순으로 3건 선정</li>
              <li>마케터: 승인 건이 빠지고 "반려된 요청 고치기"가 더해짐</li>
              <li>
                관리자: 답변 틀 승인 · 정책 충돌 정리 · 지식베이스 문서 검토 ·
                초대 수락 확인 추가
              </li>
              <li>할 일이 없으면 "오늘은 없음" 표시</li>
            </ul>
            <div className="dsc-row">
              <b>흐름</b>
              <span>
                규칙 선정 → 3건 표시 → 처리 버튼으로 해당 화면 이동 → 원래
                화면에서 처리하면 목록에서 빠지고 다음 건이 올라옴
              </span>
            </div>
            <div className="dsc-row">
              <b>영향</b>
              <span>
                승인 대기열(SCR-002) · 통합 인박스 DM 기한(SCR-013) · 관제
                이슈(SCR-018) · 관리자 설정 화면의 상태가 바뀌면 목록이 다시
                정해진다
              </span>
            </div>
          </li>
          <li className="dsc-item " data-dsc="7">
            <button type="button" className="dsc-head" data-dsc-go="7">
              <span className="dsc-no ">8</span>
              <strong>긴급도 배지</strong>
            </button>
            <ul className="dsc-bul ">
              <li>긴급: 즉시 조치 · 마감 60분 이하</li>
              <li>높음: 오늘 마감 · 60분 넘게 남음</li>
              <li>보통: 기한 없음 · 내일 이후</li>
              <li>단계는 규칙이 정함</li>
              <li>누르면 그 줄 아래에 근거가 펼쳐짐</li>
            </ul>
            <div className="dsc-row">
              <b>흐름</b>
              <span>
                누르기 → 줄 아래 펼침(선정 이유 · AI 설명 · 규칙 근거 · 출처와
                상태) → 다시 누르면 접힘
              </span>
            </div>
            <div className="dsc-row">
              <b>영향</b>
              <span>없음(설명만)</span>
            </div>
          </li>
          <li className="dsc-item " data-dsc="8">
            <button type="button" className="dsc-head" data-dsc-go="8">
              <span className="dsc-no ">9</span>
              <strong>기한</strong>
            </button>
            <ul className="dsc-bul ">
              <li>DM 답장 기한 · 승인 마감 같은 시한</li>
              <li>60분 이하로 남으면 "n분 남음"과 시계 표시로 강조</li>
              <li>지나면 "기한 지남"</li>
              <li>관제 이슈는 "즉시"</li>
            </ul>
            <div className="dsc-row">
              <b>흐름</b>
              <span>시간 경과 → 남은 분 다시 계산 → 긴급도 · 순서 갱신</span>
            </div>
            <div className="dsc-row">
              <b>영향</b>
              <span>DM 답장 기한 규칙(F-053) · 통합 인박스(SCR-013)</span>
            </div>
          </li>
          <li className="dsc-item " data-dsc="9">
            <button type="button" className="dsc-head" data-dsc-go="9">
              <span className="dsc-no ">10</span>
              <strong>처리 버튼</strong>
            </button>
            <ul className="dsc-bul ">
              <li>할 일 종류에 맞는 화면으로 바로 이동</li>
              <li>
                관제 열기 · 답장하기 · 검토하기 · 고치러 가기 · 대화 보기 등
              </li>
            </ul>
            <div className="dsc-row">
              <b>흐름</b>
              <span>
                누르기 → 관제 이슈(SCR-018) · 고객 대화(SCR-014) · 승인 건
                상세(SCR-003) · 반려된 요청의 원래 작업 화면 · 관리자 설정 화면
              </span>
            </div>
            <div className="dsc-row">
              <b>영향</b>
              <span>처리 결과가 오늘 할 일 · 알림(SCR-024)에 반영된다</span>
            </div>
          </li>
          <li className="dsc-item " data-dsc="10">
            <button type="button" className="dsc-head" data-dsc-go="10">
              <span className="dsc-no ">11</span>
              <strong>선정 이유 · AI 설명</strong>
            </button>
            <ul className="dsc-bul ">
              <li>맨 위 할 일 한 건의 선정 이유 문장은 AI가 씀</li>
              <li>
                아래 한 줄로 "고른 것은 규칙 · 기한 · 위험 · 대기 시간 기준"임을
                밝힘
              </li>
              <li>이유 생성이 실패하면 규칙 기본 문장으로 대신 보임</li>
              <li>실패 상황은 시연 정보 창에서 시연 가능</li>
            </ul>
            <div className="dsc-row">
              <b>흐름</b>
              <span>
                규칙 선정 결과 → AI 설명 생성 → 표시 · 실패하면 규칙 문장
              </span>
            </div>
            <div className="dsc-row">
              <b>영향</b>
              <span>AI 사용량(SCR-048)</span>
            </div>
          </li>
          <li className="dsc-item " data-dsc="11">
            <button type="button" className="dsc-head" data-dsc-go="11">
              <span className="dsc-no ">12</span>
              <strong>선정 기준</strong>
            </button>
            <ul className="dsc-bul ">
              <li>오늘 할 일 선정 기준을 창으로 보임</li>
              <li>모으는 대상 · 묶기 · 순서와 긴급 · 높음 · 보통 기준</li>
              <li>모듈별 상태 표는 접어 둠</li>
              <li>
                업무 추가는 없앴으므로(12-16 결정) 규칙이 고른 업무만 나옴
              </li>
            </ul>
            <div className="dsc-row">
              <b>흐름</b>
              <span>누르기 → 오늘 할 일 선정 기준 창</span>
            </div>
            <div className="dsc-row">
              <b>영향</b>
              <span>없음(설명만)</span>
            </div>
          </li>
          <li className="dsc-item " data-dsc="12">
            <button type="button" className="dsc-head" data-dsc-go="12">
              <span className="dsc-no ">13</span>
              <strong>할 일 더 보기</strong>
            </button>
            <ul className="dsc-bul ">
              <li>3건 밖의 남은 할 일 펼치기</li>
              <li>남은 할 일 중 긴급 건 수도 함께 표시</li>
            </ul>
            <div className="dsc-row">
              <b>흐름</b>
              <span>누르기 → 남은 할 일 펼침 → 접기</span>
            </div>
            <div className="dsc-row">
              <b>영향</b>
              <span>없음(보기 전환)</span>
            </div>
          </li>
          <li className="dsc-item " data-dsc="13">
            <button type="button" className="dsc-head" data-dsc-go="13">
              <span className="dsc-no ">14</span>
              <strong>진행 중인 캠페인</strong>
            </button>
            <ul className="dsc-bul ">
              <li>진행 중인 캠페인 카드 3개(마감 가까운 순)</li>
              <li>남은 날(D-day)은 규칙 계산</li>
              <li>달성률 = 실적 ÷ 목표 × 100(규칙 계산)</li>
              <li>실적이 없으면 "집계 전"</li>
            </ul>
            <div className="dsc-row">
              <b>흐름</b>
              <span>
                카드 누르기 → 캠페인 상세 성과(SCR-019 /performance/brief/:id)
              </span>
            </div>
            <div className="dsc-row">
              <b>영향</b>
              <span>
                실적 업로드(SCR-022) · 캠페인 목표 수정(SCR-005)이 달성률을
                바꾼다
              </span>
            </div>
          </li>
          <li className="dsc-item " data-dsc="14">
            <button type="button" className="dsc-head" data-dsc-go="14">
              <span className="dsc-no ">15</span>
              <strong>전체 보기</strong>
            </button>
            <ul className="dsc-bul ">
              <li>진행 중 캠페인이 3개 이하면 캠페인 목록으로 이동</li>
              <li>3개를 넘으면 이 자리에서 카드를 모두 펼침</li>
            </ul>
            <div className="dsc-row">
              <b>흐름</b>
              <span>누르기 → 캠페인 목록(SCR-004) 또는 카드 펼침</span>
            </div>
            <div className="dsc-row">
              <b>영향</b>
              <span>없음(이동)</span>
            </div>
          </li>
        </ol>
        <h3 className="dsc-h">이어지는 화면</h3>
        <ul className="dsc-links">
          <li>
            <a href="#/approvals">승인 대기열</a> <small>SCR-002</small>
          </li>
          <li>
            <a href="#/inbox">통합 인박스</a> <small>SCR-013</small>
          </li>
          <li>
            <a href="#/monitoring">관제센터</a> <small>SCR-017</small>
          </li>
          <li>
            <a href="#/campaigns">캠페인</a> <small>SCR-004</small>
          </li>
          <li>
            <a href="#/performance/brief/sun">캠페인 상세 성과</a>{" "}
            <small>SCR-019</small>
          </li>
        </ul>

        <p className="dsc-foot">
          번호는 화면 요소 왼쪽 위에 붙어요. 항목을 누르면 그 요소로 이동해요.
          회색 항목은 다른 상태 · 역할 · 탭에서 보여요.
        </p>
      </div>
    </aside>
  );
}

export function FirstHeader({ act, desc }: { act: Action; desc: boolean }) {
  return (
    <header className="topbar">
      <div className="crumb">
        <img
          src="assets/moa.svg"
          className="mobile-only mobilelogo"
          alt="MOA"
        />
        <span className="crumb-label">
          <I.Layers15 />  시작하기
        </span>
        <I.ChevronRight13 />
        <strong>첫 이용 안내</strong>
      </div>
      <div className="toolbar">
        <div className="dsc-switch" role="group" aria-label="보기 방식">
          <button
            type="button"
            aria-pressed={!desc}
            onClick={() => act("desc", "0")}
          >
            화면
          </button>
          <button
            type="button"
            title="Shift+D"
            aria-pressed={desc}
            onClick={() => act("desc", "1")}
          >
            디스크립션
          </button>
        </div>
        <span className="org">
          <span className="orgmark">
            <I.Sun15 />
          </span>
          여름빛 브랜드
        </span>
        <span className="divider" />
        <button
          className="quiet assist-trigger"
          onClick={() => act("chat", "")}
        >
          <I.Sparkles16 />
          <span className="assistant-label">어시스턴트</span>
        </button>
        <button
          aria-label="알림"
          title="알림"
          className="iconbtn bell-dot "
          aria-haspopup="dialog"
          aria-expanded="false"
          onClick={() => act("notices", "")}
        >
          <I.Bell19 />
        </button>
        <button
          className="iconbtn"
          type="button"
          aria-label="사용 가이드"
          title="사용 가이드"
          onClick={() => act("lvHelp", "")}
        >
          <I.CircleHelp18 />
        </button>
        <button
          className="mobile-only iconbtn"
          aria-label="내 계정"
          onClick={() => act("account", "")}
        >
          <I.CircleUserRound18 />
        </button>
      </div>
    </header>
  );
}
export function First({ user, act }: { user: User; act: Action }) {
  return user.role === "고객사 관리자" ? (
    <div className="lv lv-welcome rf-welcome">
      <div className="lv-title">
        <div>
          <h1>{user.name.slice(1)}님, 반가워요!</h1>
          <p>여름빛 고객사의 첫 설정을 시작해요.</p>
        </div>
        <button
          type="button"
          className="textlink"
          onClick={() => act("lvSkip", "")}
        >
          건너뛰기
        </button>
      </div>
      <div className="rf-wgrid">
        <section className="paper rf-setup ">
          <div className="rf-setup-h">
            <div>
              <small>
                <I.ListChecks14 /> MOA 시작하기
              </small>
              <h2>첫 설정 0 / 3</h2>
              <p>
                필수 3개를 마치면 팀이 모든 메뉴를 쓸 수 있어요. 순서대로 하나씩
                열어 드려요.
              </p>
            </div>
            <span
              className="rf-ring"
              style={{
                ["--p" as string]: "0",
              }}
            >
              <b>0/3</b>
            </span>
          </div>
          <ol className="rf-steps">
            <li className="rf-step ">
              <span className="rf-dot">1</span>
              <div className="rf-step-t">
                <span className="inline">
                  <strong>회사 정보</strong>
                  <span className="badge warn" data-o4="1">
                    <I.Clock313 />
                    필수
                  </span>
                </span>
                <small>헤더와 알림에 보일 이름과 업종이에요.</small>
              </div>
              <span className="rf-step-a">
                <button
                  type="button"
                  className="primary mini"
                  onClick={() => act("setupGo", "0")}
                >
                  <I.ArrowRight16 />
                  설정하기
                </button>
              </span>
            </li>
            <li className="rf-step ">
              <span className="rf-dot">2</span>
              <div className="rf-step-t">
                <span className="inline">
                  <strong>채널 연결</strong>
                  <span className="badge warn" data-o4="1">
                    <I.Clock313 />
                    필수
                  </span>
                </span>
                <small>
                  인박스 수집과 발행에 쓸 SNS 계정이에요. 연결해야 인박스 · 관제
                  · 발행이 열려요.
                </small>
              </div>
              <span className="rf-step-a">
                <button
                  type="button"
                  className="primary mini"
                  onClick={() => act("setupGo", "1")}
                >
                  <I.ArrowRight16 />
                  설정하기
                </button>
              </span>
            </li>
            <li className="rf-step ">
              <span className="rf-dot">3</span>
              <div className="rf-step-t">
                <span className="inline">
                  <strong>브랜드 기준</strong>
                  <span className="badge warn" data-o4="1">
                    <I.Clock313 />
                    필수
                  </span>
                </span>
                <small>
                  검수와 답글 초안이 따를 주 정책이에요. 브랜드 가이드를
                  올리거나 업종 기본 틀로 시작해요.
                </small>
              </div>
              <span className="rf-step-a">
                <button
                  type="button"
                  className="primary mini"
                  onClick={() => act("setupGo", "2")}
                >
                  <I.ArrowRight16 />
                  설정하기
                </button>
              </span>
            </li>
            <li className="rf-step ">
              <span className="rf-dot">4</span>
              <div className="rf-step-t">
                <span className="inline">
                  <strong>멤버 초대</strong>
                  <span className="badge muted" data-o4="1">
                    선택
                  </span>
                </span>
                <small>
                  함께 일할 사람이에요. 승인할 사람이 2명 이상이면 좋아요.
                  나중에 해도 돼요.
                </small>
              </div>
              <span className="rf-step-a">
                <button
                  type="button"
                  className="primary mini"
                  onClick={() => act("setupGo", "3")}
                >
                  <I.ArrowRight16 />
                  설정하기
                </button>
                <button
                  type="button"
                  className="quiet mini"
                  onClick={() => act("setupLater", "3")}
                >
                  나중에 하기
                </button>
              </span>
            </li>
            <li className="rf-step ">
              <span className="rf-dot">5</span>
              <div className="rf-step-t">
                <span className="inline">
                  <strong>마케팅 예산</strong>
                  <span className="badge muted" data-o4="1">
                    선택
                  </span>
                </span>
                <small>전략 회의의 재무 역할이 써요. 나중에 해도 돼요.</small>
              </div>
              <span className="rf-step-a">
                <button
                  type="button"
                  className="primary mini"
                  onClick={() => act("setupGo", "4")}
                >
                  <I.ArrowRight16 />
                  설정하기
                </button>
                <button
                  type="button"
                  className="quiet mini"
                  onClick={() => act("setupLater", "4")}
                >
                  나중에 하기
                </button>
              </span>
            </li>
          </ol>
          <p className="ax-sc">
            <button
              type="button"
              className="secondary mini"
              onClick={() => act("axSetup", "")}
            >
              <I.MessageCircle16 />
              어시스턴트와 대화로 설정하기
            </button>
          </p>
        </section>
        <section className="paper">
          <div className="section-heading">
            <h2>MOA 사용 가이드</h2>
          </div>
          <div className="lv-lessons">
            <details>
              <summary>
                <I.Megaphone18 />첫 캠페인 만들기
                <I.ChevronDown15 />
              </summary>
              <ol>
                <li>캠페인 이름과 목표를 적고 집행 기간을 정해요.</li>
                <li>
                  캠페인 상세에서 목표 지표와 수치, 총예산, 마케팅 수단을
                  확인해요.
                </li>
                <li>시작일이 되면 홈에서 목표 달성률을 확인할 수 있어요.</li>
              </ol>
              <a className="lv-text" href="#/campaigns">
                캠페인 열기
                <I.ArrowUpRight16 />
              </a>
            </details>
            <details>
              <summary>
                <I.Images18 />
                콘텐츠 제작과 승인
                <I.ChevronDown15 />
              </summary>
              <ol>
                <li>캠페인을 선택하고 콘텐츠 제작 요청서를 확인해요.</li>
                <li>초안의 검수 결과와 정책 근거를 확인해요.</li>
                <li>
                  수정을 마치면 승인을 요청하고 승인 대기열에서 진행 상태를
                  확인해요.
                </li>
              </ol>
              <a className="lv-text" href="#/content">
                콘텐츠 열기
                <I.ArrowUpRight16 />
              </a>
            </details>
            <details>
              <summary>
                <I.Inbox18 />
                고객 문의 처리하기
                <I.ChevronDown15 />
              </summary>
              <ol>
                <li>통합 인박스에서 답장이 필요한 대화를 열어요.</li>
                <li>DM의 남은 시간과 문의 내용을 살펴보세요.</li>
                <li>
                  답장 초안을 검토하고 승인 방식에 따라 요청하거나 전송해요.
                </li>
              </ol>
              <a className="lv-text" href="#/inbox">
                통합 인박스 열기
                <I.ArrowUpRight16 />
              </a>
            </details>
            <details>
              <summary>
                <I.ChartNoAxesCombined18 />
                다음 전략 준비하기
                <I.ChevronDown15 />
              </summary>
              <ol>
                <li>캠페인 카드에서 목표 대비 실적을 확인해요.</li>
                <li>브랜드 거울 리포트에서 고객 반응과 근거를 읽어 보세요.</li>
                <li>
                  전략 회의에서 다음 안건을 선택하고 역할별 의견을 검토해요.
                </li>
              </ol>
              <a className="lv-text" href="#/meetings">
                전략 회의 열기
                <I.ArrowUpRight16 />
              </a>
            </details>
            <details className="o4-guide">
              <summary>
                <I.Tag18 />
                AI 표시는 어떻게 읽나요?
                <I.ChevronDown15 />
              </summary>
              <div className="stack o4-leg">
                <div className="o4-legrow">
                  <span className="badge o4 o4-draft" data-o4="1">
                    <I.Sparkles13 />
                    AI 초안
                  </span>
                  <p>AI가 만든 글 · 이미지 · 안이에요. 사람이 고칠 수 있어요</p>
                </div>
                <div className="o4-legrow">
                  <span className="badge o4 o4-ana" data-o4="1">
                    <I.ScanEye13 />
                    AI 분석
                  </span>
                  <p>AI가 읽고 묶고 설명한 것이에요. 결정이 아니에요</p>
                </div>
                <div className="o4-legrow">
                  <span className="badge o4 o4-rule" data-o4="1">
                    <I.ListChecks13 />
                    규칙 판정
                  </span>
                  <p>
                    규칙 · 계산이 정한 값이에요. 같은 입력이면 같은 결과예요
                  </p>
                </div>
                <div className="o4-legrow">
                  <span className="badge o4 o4-human" data-o4="1">
                    <I.CircleUserRound13 />
                    사람 결정
                  </span>
                  <p>사람이 고르거나 승인한 것이에요</p>
                </div>
                <div className="o4-legrow">
                  <span className="o4-ref" data-o4="1">
                    참고용
                  </span>
                  <p>
                    출처가 아니라 신뢰 상태예요. 표본이 5건 미만이거나 적중률이
                    50% 미만이면 붙고 자동 실행 근거에서 빠져요.
                  </p>
                </div>
                <div className="o4-legrow">
                  <span className="o4-hit" data-o4="1">
                    <I.Target12 />
                    적중 86% · 표본 42
                  </span>
                  <p>
                    그 AI가 최근에 낸 결과가 실제와 맞은 비율이에요. 예측-실적
                    원장에서 계산해요. 누르면 성과 &gt; 신뢰도로 가요.
                  </p>
                </div>
                <p className="formhint">
                  AI가 쓴 문장은 ‘~로 보여요’처럼 추정형으로 · 규칙 결과는
                  ‘~입니다 · 기준 OO’처럼 단정형으로 써요.
                </p>
              </div>
            </details>
          </div>
        </section>
      </div>
    </div>
  ) : (
    <div className="lv lv-welcome rf-welcome">
      <div className="lv-title">
        <div>
          <h1>{user.name.slice(1)}님, 반가워요!</h1>
          <p>
            관리자가 첫 설정을 마치면 모든 메뉴가 열려요. 그동안 MOA를
            둘러보세요.
          </p>
        </div>
        <button
          type="button"
          className="textlink"
          onClick={() => act("lvSkip", "")}
        >
          건너뛰기
        </button>
      </div>
      <div className="rf-wgrid">
        <section className="paper rf-setup ">
          <div className="rf-setup-h">
            <div>
              <small>
                <I.ListChecks14 /> MOA 시작하기
              </small>
              <h2>첫 설정 0 / 3</h2>
              <p>
                고객사 관리자(한서윤)가 첫 설정을 하는 중이에요. 끝나면 알림으로
                알려 드려요.
              </p>
            </div>
            <span
              className="rf-ring"
              style={{
                ["--p" as string]: "0",
              }}
            >
              <b>0/3</b>
            </span>
          </div>
          <ol className="rf-steps">
            <li className="rf-step ">
              <span className="rf-dot">1</span>
              <div className="rf-step-t">
                <span className="inline">
                  <strong>회사 정보</strong>
                  <span className="badge warn" data-o4="1">
                    <I.Clock313 />
                    필수
                  </span>
                </span>
                <small>헤더와 알림에 보일 이름과 업종이에요.</small>
              </div>
            </li>
            <li className="rf-step ">
              <span className="rf-dot">2</span>
              <div className="rf-step-t">
                <span className="inline">
                  <strong>채널 연결</strong>
                  <span className="badge warn" data-o4="1">
                    <I.Clock313 />
                    필수
                  </span>
                </span>
                <small>
                  인박스 수집과 발행에 쓸 SNS 계정이에요. 연결해야 인박스 · 관제
                  · 발행이 열려요.
                </small>
              </div>
            </li>
            <li className="rf-step ">
              <span className="rf-dot">3</span>
              <div className="rf-step-t">
                <span className="inline">
                  <strong>브랜드 기준</strong>
                  <span className="badge warn" data-o4="1">
                    <I.Clock313 />
                    필수
                  </span>
                </span>
                <small>
                  검수와 답글 초안이 따를 주 정책이에요. 브랜드 가이드를
                  올리거나 업종 기본 틀로 시작해요.
                </small>
              </div>
            </li>
            <li className="rf-step ">
              <span className="rf-dot">4</span>
              <div className="rf-step-t">
                <span className="inline">
                  <strong>멤버 초대</strong>
                  <span className="badge muted" data-o4="1">
                    선택
                  </span>
                </span>
                <small>
                  함께 일할 사람이에요. 승인할 사람이 2명 이상이면 좋아요.
                  나중에 해도 돼요.
                </small>
              </div>
            </li>
            <li className="rf-step ">
              <span className="rf-dot">5</span>
              <div className="rf-step-t">
                <span className="inline">
                  <strong>마케팅 예산</strong>
                  <span className="badge muted" data-o4="1">
                    선택
                  </span>
                </span>
                <small>전략 회의의 재무 역할이 써요. 나중에 해도 돼요.</small>
              </div>
            </li>
          </ol>
          <p className="rf-note">
            <I.Lock13 /> 설정은 고객사 관리자만 바꿀 수 있어요. 지금은 사용
            가이드를 보며 둘러보세요.
          </p>
        </section>
        <section className="paper">
          <div className="section-heading">
            <h2>MOA 사용 가이드</h2>
          </div>
          <div className="lv-lessons">
            <details>
              <summary>
                <I.Megaphone18 />첫 캠페인 만들기
                <I.ChevronDown15 />
              </summary>
              <ol>
                <li>캠페인 이름과 목표를 적고 집행 기간을 정해요.</li>
                <li>
                  캠페인 상세에서 목표 지표와 수치, 총예산, 마케팅 수단을
                  확인해요.
                </li>
                <li>시작일이 되면 홈에서 목표 달성률을 확인할 수 있어요.</li>
              </ol>
              <a className="lv-text" href="#/campaigns">
                캠페인 열기
                <I.ArrowUpRight16 />
              </a>
            </details>
            <details>
              <summary>
                <I.Images18 />
                콘텐츠 제작과 승인
                <I.ChevronDown15 />
              </summary>
              <ol>
                <li>캠페인을 선택하고 콘텐츠 제작 요청서를 확인해요.</li>
                <li>초안의 검수 결과와 정책 근거를 확인해요.</li>
                <li>
                  수정을 마치면 승인을 요청하고 승인 대기열에서 진행 상태를
                  확인해요.
                </li>
              </ol>
              <a className="lv-text" href="#/content">
                콘텐츠 열기
                <I.ArrowUpRight16 />
              </a>
            </details>
            <details>
              <summary>
                <I.Inbox18 />
                고객 문의 처리하기
                <I.ChevronDown15 />
              </summary>
              <ol>
                <li>통합 인박스에서 답장이 필요한 대화를 열어요.</li>
                <li>DM의 남은 시간과 문의 내용을 살펴보세요.</li>
                <li>
                  답장 초안을 검토하고 승인 방식에 따라 요청하거나 전송해요.
                </li>
              </ol>
              <a className="lv-text" href="#/inbox">
                통합 인박스 열기
                <I.ArrowUpRight16 />
              </a>
            </details>
            <details>
              <summary>
                <I.ChartNoAxesCombined18 />
                다음 전략 준비하기
                <I.ChevronDown15 />
              </summary>
              <ol>
                <li>캠페인 카드에서 목표 대비 실적을 확인해요.</li>
                <li>브랜드 거울 리포트에서 고객 반응과 근거를 읽어 보세요.</li>
                <li>
                  전략 회의에서 다음 안건을 선택하고 역할별 의견을 검토해요.
                </li>
              </ol>
              <a className="lv-text" href="#/meetings">
                전략 회의 열기
                <I.ArrowUpRight16 />
              </a>
            </details>
            <details className="o4-guide">
              <summary>
                <I.Tag18 />
                AI 표시는 어떻게 읽나요?
                <I.ChevronDown15 />
              </summary>
              <div className="stack o4-leg">
                <div className="o4-legrow">
                  <span className="badge o4 o4-draft" data-o4="1">
                    <I.Sparkles13 />
                    AI 초안
                  </span>
                  <p>AI가 만든 글 · 이미지 · 안이에요. 사람이 고칠 수 있어요</p>
                </div>
                <div className="o4-legrow">
                  <span className="badge o4 o4-ana" data-o4="1">
                    <I.ScanEye13 />
                    AI 분석
                  </span>
                  <p>AI가 읽고 묶고 설명한 것이에요. 결정이 아니에요</p>
                </div>
                <div className="o4-legrow">
                  <span className="badge o4 o4-rule" data-o4="1">
                    <I.ListChecks13 />
                    규칙 판정
                  </span>
                  <p>
                    규칙 · 계산이 정한 값이에요. 같은 입력이면 같은 결과예요
                  </p>
                </div>
                <div className="o4-legrow">
                  <span className="badge o4 o4-human" data-o4="1">
                    <I.CircleUserRound13 />
                    사람 결정
                  </span>
                  <p>사람이 고르거나 승인한 것이에요</p>
                </div>
                <div className="o4-legrow">
                  <span className="o4-ref" data-o4="1">
                    참고용
                  </span>
                  <p>
                    출처가 아니라 신뢰 상태예요. 표본이 5건 미만이거나 적중률이
                    50% 미만이면 붙고 자동 실행 근거에서 빠져요.
                  </p>
                </div>
                <div className="o4-legrow">
                  <span className="o4-hit" data-o4="1">
                    <I.Target12 />
                    적중 86% · 표본 42
                  </span>
                  <p>
                    그 AI가 최근에 낸 결과가 실제와 맞은 비율이에요. 예측-실적
                    원장에서 계산해요. 누르면 성과 &gt; 신뢰도로 가요.
                  </p>
                </div>
                <p className="formhint">
                  AI가 쓴 문장은 ‘~로 보여요’처럼 추정형으로 · 규칙 결과는
                  ‘~입니다 · 기준 OO’처럼 단정형으로 써요.
                </p>
              </div>
            </details>
          </div>
        </section>
      </div>
    </div>
  );
}
export function LoginDesc({}: Props) {
  return (
    <aside className="dsc-panel" aria-label="화면 디스크립션">
      <div className="dsc-top">
        <span>디스크립션</span>
        <label className="dsc-common">
          <input type="checkbox" data-dsc-common="" /> 공통 영역 번호
        </label>
        <button
          type="button"
          className="dsc-x"
          data-dsc-off=""
          aria-label="디스크립션 닫기"
          title="닫기 (Shift+D)"
        >
          ×
        </button>
      </div>
      <div className="dsc-body">
        <div className="dsc-id">
          <span className="dsc-scr">SCR-080</span>
          <h2>로그인</h2>
          <code>/login</code>
        </div>
        <dl className="dsc-meta">
          <div>
            <dt>관련 기능</dt>
            <dd>
              <span className="dsc-chip">F-001</span>
            </dd>
          </div>
          <div>
            <dt>쓰는 사람</dt>
            <dd>전체</dd>
          </div>
        </dl>
        <ul className="dsc-bul dsc-sum">
          <li>회사 이메일과 비밀번호로 로그인</li>
          <li>계정은 고객사 관리자의 초대로 만듦</li>
          <li>로그인 뒤 약관 동의가 필요하면 약관 동의로 이동</li>
          <li>아니면 원래 가려던 화면이나 역할에 맞는 첫 화면으로 이동</li>
          <li>2단계 인증과 한 계정으로 여러 고객사 쓰기는 추후 진행</li>
        </ul>
        <h3 className="dsc-h">
          화면 요소 <small>9/9 표시 중</small>
        </h3>
        <ol className="dsc-list">
          <li className="dsc-item " data-dsc="0">
            <button type="button" className="dsc-head" data-dsc-go="0">
              <span className="dsc-no ">1</span>
              <strong>화면 제목</strong>
            </button>
            <ul className="dsc-bul ">
              <li>
                "로그인"과 "계정은 고객사 관리자의 초대로 만들어요" 안내 한 줄
              </li>
            </ul>
            <div className="dsc-row">
              <b>흐름</b>
              <span>세션이 없거나 로그아웃하면 이 화면 표시</span>
            </div>
            <div className="dsc-row">
              <b>영향</b>
              <span>없음(표시만)</span>
            </div>
          </li>
          <li className="dsc-item " data-dsc="1">
            <button type="button" className="dsc-head" data-dsc-go="1">
              <span className="dsc-no ">2</span>
              <strong>이메일</strong>
            </button>
            <ul className="dsc-bul ">
              <li>회사 이메일 입력 칸</li>
            </ul>
            <div className="dsc-row">
              <b>흐름</b>
              <span>입력 → 로그인</span>
            </div>
            <div className="dsc-row">
              <b>영향</b>
              <span>없음(입력)</span>
            </div>
          </li>
          <li className="dsc-item " data-dsc="2">
            <button type="button" className="dsc-head" data-dsc-go="2">
              <span className="dsc-no ">3</span>
              <strong>비밀번호</strong>
            </button>
            <ul className="dsc-bul ">
              <li>비밀번호 입력 칸</li>
            </ul>
            <div className="dsc-row">
              <b>흐름</b>
              <span>입력 → 로그인</span>
            </div>
            <div className="dsc-row">
              <b>영향</b>
              <span>없음(입력)</span>
            </div>
          </li>
          <li className="dsc-item " data-dsc="3">
            <button type="button" className="dsc-head" data-dsc-go="3">
              <span className="dsc-no ">4</span>
              <strong>로그인</strong>
            </button>
            <ul className="dsc-bul ">
              <li>틀리면 "이메일 또는 비밀번호가 맞지 않아요"만 표시</li>
              <li>계정이 있는지는 드러내지 않음</li>
            </ul>
            <div className="dsc-row">
              <b>흐름</b>
              <span>
                누르기 → 인증 → 약관 동의(SCR-025) 필요 시 이동 · 아니면 원래
                가려던 화면 또는 첫 화면(새 고객사 관리자는 MOA
                시작하기(SCR-053) · 새 고객사 다른 역할은 첫 이용 안내 · 그
                밖에는 오늘 브리핑(SCR-001) · 운영자는 운영 상태(SCR-061))
              </span>
            </div>
            <div className="dsc-row">
              <b>영향</b>
              <span>세션 · 역할이 정해져 메뉴와 권한이 바뀐다</span>
            </div>
          </li>
          <li className="dsc-item " data-dsc="4">
            <button type="button" className="dsc-head" data-dsc-go="4">
              <span className="dsc-no ">5</span>
              <strong>비밀번호 재설정</strong>
            </button>
            <ul className="dsc-bul ">
              <li>"비밀번호를 잊으셨나요?" 링크</li>
              <li>이메일로 재설정 링크 발송</li>
              <li>계정이 있는지는 화면에 알리지 않음</li>
            </ul>
            <div className="dsc-row">
              <b>흐름</b>
              <span>
                누르기 → 비밀번호 재설정 창 → 이메일 입력 → 재설정 링크 보내기 →
                안내 메일 발송(계정이 있는 경우)
              </span>
            </div>
            <div className="dsc-row">
              <b>영향</b>
              <span>없음(계정 비밀번호)</span>
            </div>
          </li>
          <li className="dsc-item " data-dsc="5">
            <button type="button" className="dsc-head" data-dsc-go="5">
              <span className="dsc-no ">6</span>
              <strong>초대 메일 안내</strong>
            </button>
            <ul className="dsc-bul ">
              <li>"초대 메일을 받으셨나요?" 링크</li>
              <li>초대받은 사람이 가입하는 화면으로 이동</li>
            </ul>
            <div className="dsc-row">
              <b>흐름</b>
              <span>누르기 → 초대 수락(SCR-083) → 가입하고 시작하기</span>
            </div>
            <div className="dsc-row">
              <b>영향</b>
              <span>없음(이동)</span>
            </div>
          </li>
          <li className="dsc-item " data-dsc="6">
            <button type="button" className="dsc-head" data-dsc-go="6">
              <span className="dsc-no ">7</span>
              <strong>시연 계정</strong>
            </button>
            <ul className="dsc-bul ">
              <li>시연 전용 · 실서비스에는 두지 않음</li>
              <li>고객사 관리자 · 마케팅 책임자 · 마케터 · MOA 운영자 계정</li>
              <li>누르면 이메일과 비밀번호가 채워짐</li>
            </ul>
            <div className="dsc-row">
              <b>흐름</b>
              <span>계정 누르기 → 입력 칸 채움 → 로그인</span>
            </div>
            <div className="dsc-row">
              <b>영향</b>
              <span>고른 역할로 화면 · 권한이 바뀐다</span>
            </div>
          </li>
          <li className="dsc-item " data-dsc="7">
            <button type="button" className="dsc-head" data-dsc-go="7">
              <span className="dsc-no ">8</span>
              <strong>추후 진행 안내</strong>
            </button>
            <ul className="dsc-bul ">
              <li>
                2단계 인증과 한 계정으로 여러 고객사 쓰기는 다음 단계라고 알림
              </li>
            </ul>
            <div className="dsc-row">
              <b>흐름</b>
              <span>읽기</span>
            </div>
            <div className="dsc-row">
              <b>영향</b>
              <span>없음(설명만)</span>
            </div>
          </li>
          <li className="dsc-item " data-dsc="8">
            <button type="button" className="dsc-head" data-dsc-go="8">
              <span className="dsc-no ">9</span>
              <strong>시연 화면 고지</strong>
            </button>
            <ul className="dsc-bul ">
              <li>시연용 화면이니 실제 계정 정보를 넣지 말라는 안내</li>
            </ul>
            <div className="dsc-row">
              <b>흐름</b>
              <span>읽기</span>
            </div>
            <div className="dsc-row">
              <b>영향</b>
              <span>없음(설명만)</span>
            </div>
          </li>
        </ol>
        <h3 className="dsc-h">이어지는 화면</h3>
        <ul className="dsc-links">
          <li>
            <a href="#@consent">약관 동의</a> <small>SCR-025</small>
          </li>
          <li>
            <a href="#/home">오늘 브리핑</a> <small>SCR-001</small>
          </li>
        </ul>

        <p className="dsc-foot">
          번호는 화면 요소 왼쪽 위에 붙어요. 항목을 누르면 그 요소로 이동해요.
          회색 항목은 다른 상태 · 역할 · 탭에서 보여요.
        </p>
      </div>
    </aside>
  );
}
