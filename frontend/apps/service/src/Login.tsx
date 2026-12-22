import * as I from "./Icons";
import type { User, Action, Submit } from "./demo";
import { useState } from "react";
export function Login({
  act,
  submit,
  mail,
  password,
  setMail,
  setPassword,
  error,
}: {
  act: Action;
  submit: Submit;
  mail: string;
  password: string;
  setMail: (s: string) => void;
  setPassword: (s: string) => void;
  error: string;
}) {
  return (
    <>
      <div className="rf-auth" id="main" tabIndex={-1}>
        <div className="rf-auth-in">
          <div className="rf-card">
            <span className="rf-logo" role="img" aria-label="MOA">
              <I.Logo />
            </span>
            <h1>로그인</h1>
            <p className="rf-lead">
              회사 이메일로 로그인하세요. 계정은 고객사 관리자의 초대로
              만들어요.
            </p>
            <form onSubmit={submit}>
              <label className="field">
                이메일
                <input
                  type="email"
                  name="mail"
                  autoFocus
                  value={mail}
                  onChange={(e) => setMail(e.target.value)}
                  autoComplete="username"
                  required
                />
              </label>
              <label className="field">
                비밀번호
                <input
                  type="password"
                  name="pw"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="current-password"
                  required
                />
              </label>
              <button type="submit" className="primary">
                로그인
                <I.ArrowRight16 />
              </button>
              <p className="form-error" role="alert">
                {error}
              </p>
            </form>
            <div className="rf-links">
              <button
                type="button"
                className="textlink"
                onClick={() => act("rfForgot", "")}
              >
                비밀번호를 잊으셨나요?
              </button>
              <a className="textlink" href="#/invite">
                초대 메일을 받으셨나요?
              </a>
            </div>
          </div>
          <aside className="rf-demo">
            <b>
              <I.CircleDot15 /> 시연 계정
            </b>
            <small>누르면 이메일과 비밀번호(moa1234)가 채워져요.</small>
            <button
              type="button"
              className="rf-acc"
              onClick={() => act("rfPick", "owner@yeorum.example")}
            >
              <span className="avatar">서</span>
              <span>
                <strong>한서윤</strong>
                <small>고객사 관리자 · owner@yeorum.example</small>
              </span>
            </button>
            <button
              type="button"
              className="rf-acc"
              onClick={() => act("rfPick", "lead@yeorum.example")}
            >
              <span className="avatar">다</span>
              <span>
                <strong>정다온</strong>
                <small>마케팅 책임자 · lead@yeorum.example</small>
              </span>
            </button>
            <button
              type="button"
              className="rf-acc"
              onClick={() => act("rfPick", "mkt@yeorum.example")}
            >
              <span className="avatar">하</span>
              <span>
                <strong>윤하린</strong>
                <small>마케터 · mkt@yeorum.example</small>
              </span>
            </button>
            <button
              type="button"
              className="rf-acc"
              onClick={() => act("rfPick", "ops@moa.example")}
            >
              <span className="avatar">운</span>
              <span>
                <strong>MOA 운영자</strong>
                <small>MOA 운영자 · ops@moa.example</small>
              </span>
            </button>
            <p className="rf-note">
              2단계 인증과 한 계정으로 여러 고객사 쓰기는 다음 단계에서 붙여요.
            </p>
          </aside>
        </div>
        <p className="rf-auth-foot">
          MOA · 마케팅 스튜디오 · 시연용 화면이에요. 실제 계정 정보를 넣지
          마세요.
        </p>
      </div>
    </>
  );
}
export function Consent({
  user,
  act,
  agree,
}: {
  user: User;
  act: Action;
  agree: (news: boolean) => void;
}) {
  const [checks, set] = useState([false, false, false, false]);
  const [error, warn] = useState("");
  function toggle(i: number) {
    set(
      checks.map((v, j) => (i < 0 ? !checks.every(Boolean) : i === j ? !v : v)),
    );
    warn("");
  }
  const submit: Submit = (e) => {
    e.preventDefault();
    if (checks.slice(0, 3).every(Boolean)) agree(checks[3]);
    else warn("필수 항목에 동의해 주세요.");
  };
  return (
    <>
      <div className="rf-auth" id="main" tabIndex={-1}>
        <div className="rf-auth-in">
          <div className="rf-card">
            <span className="rf-logo" role="img" aria-label="MOA">
              <I.Logo />
            </span>
            <h1>약관 동의</h1>
            <p className="rf-lead">
              {user.name.slice(1)}님, 처음 들어오셨거나 약관이 바뀌었어요. 필수
              항목에 동의하면 시작할 수 있어요. · 기준 2026-06-01
            </p>
            <form onSubmit={submit}>
              <label className="rf-all">
                <input
                  type="checkbox"
                  checked={checks.every(Boolean)}
                  onChange={() => toggle(-1)}
                />{" "}
                <strong>모두 동의</strong>
              </label>
              <div className="rf-terms">
                <div className="rf-term">
                  <label>
                    <input
                      type="checkbox"
                      name="tos"
                      checked={checks[0]}
                      onChange={() => toggle(0)}
                    />{" "}
                    <em>필수</em> 서비스 이용약관
                  </label>
                  <details>
                    <summary>내용 보기</summary>
                    <p>
                      MOA 사용 범위 · 계정 책임 · 서비스 중단 기준을 담고
                      있어요.
                    </p>
                  </details>
                </div>
                <div className="rf-term">
                  <label>
                    <input
                      type="checkbox"
                      name="privacy"
                      checked={checks[1]}
                      onChange={() => toggle(1)}
                    />{" "}
                    <em>필수</em> 개인정보 처리방침
                  </label>
                  <details>
                    <summary>내용 보기</summary>
                    <p>
                      댓글 · DM의 개인정보는 가린 뒤 AI에 보내고 보관 기간이
                      지나면 지워요.
                    </p>
                  </details>
                </div>
                <div className="rf-term">
                  <label>
                    <input
                      type="checkbox"
                      name="ai"
                      checked={checks[2]}
                      onChange={() => toggle(2)}
                    />{" "}
                    <em>필수</em> AI 이용 고지
                  </label>
                  <details>
                    <summary>내용 보기</summary>
                    <p>
                      AI가 만든 분류 · 초안 · 검수는 참고 정보예요. 밖으로
                      나가는 조치는 사람이 승인해요. 법률 자문이 아니에요.
                    </p>
                  </details>
                </div>
                <div className="rf-term">
                  <label>
                    <input
                      type="checkbox"
                      name="news"
                      checked={checks[3]}
                      onChange={() => toggle(3)}
                    />{" "}
                    <em className="opt">선택</em> 새 기능 소식 받기
                  </label>
                  <details>
                    <summary>내용 보기</summary>
                    <p>
                      업데이트 소식을 이메일로 받아요. 동의하지 않아도 쓸 수
                      있어요.
                    </p>
                  </details>
                </div>
              </div>
              <button type="submit" className="primary">
                동의하고 시작하기
                <I.ArrowRight16 />
              </button>
              <p className="form-error" role="alert">
                {error}
              </p>
            </form>
            <div className="rf-links">
              <button
                type="button"
                className="textlink"
                onClick={() => act("rfDecline", "")}
              >
                동의하지 않고 나가기
              </button>
            </div>
          </div>
        </div>
        <p className="rf-auth-foot">
          MOA · 마케팅 스튜디오 · 시연용 화면이에요. 실제 계정 정보를 넣지
          마세요.
        </p>
      </div>
    </>
  );
}
