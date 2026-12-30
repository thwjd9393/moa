# AI 공통 호출 사용법

WBS 4.02 · 6.01 초기 구현. 각 메뉴에서는 서버가 확인한 고객사 ID와 기능 이름을 공통 runtime에 전달한다. 현재 버전은 로컬 개발 및 합성 자료 검증용이다.

## 키 없이 실행하기

저장소 루트에서 Python 3.13 가상환경을 기준으로 실행한다.

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\python -m pip install -r requirements-ai-dev.txt
.\.venv\Scripts\python -m pytest -q tests/operations/test_ai_runtime.py tests/operations/test_observe.py
```

아래 예제는 backend에서 실행한다. 실제 요청을 보내지 않으며 메모리 안에서 가상 예산 1달러를 사용한다.

```python
import asyncio
from app.ai.runtime import AIRuntime, Reply


async def sample(model, prompt):
    return Reply("대용량 관련 문의", inputs=10, outputs=5)


async def main():
    runtime = AIRuntime(fake=sample, approved_usd=1)
    try:
        print(await runtime.call_ai("mirror.review", "100ml도 있나요?", tenant="demo"))
    finally:
        runtime.close()


asyncio.run(main())
```

## 팀원 연동 기준

- Service에서 런타임을 주입받아 `await runtime.call_ai(feature, prompt, tenant=tenant_id, trace=trace_id)`를 호출하면 문자열을 받는다. tenant와 trace에는 서버가 검증한 식별자만 넣는다. 한 실행에서 이어지는 호출은 trace를 공유한다.
- 모델은 features의 전체 기능 키 → menus의 첫 구간 → gpt-6-luna 순으로 고른다. 예를 들어 `features={"mirror.check": "gpt-6.1-terra"}`를 넘긴다. OPS 저장값 연동과 실제 기능 키 목록은 후속 합의가 필요하다.
- 서버의 환경변수나 저장소 루트 .env에 OPENAI_API_KEY, GEMINI_API_KEY, ANTHROPIC_API_KEY 중 사용하는 값만 설정한다. 키만으로는 유료 호출이 시작되지 않는다. 실측할 때만 fake를 빼고 enabled_providers에 한 제공사(openai, gemini, claude)를 지정한다. approved_usd와 저장소 외부의 영구 SQLite 파일 경로 db가 필요하다.
- 같은 예산을 쓰는 실행은 같은 파일과 한도 설정을 공유한다. 월별 추정 비용을 먼저 예약하고 성공 시 실제 토큰으로 정산한다. 80%부터 warning을 기록한다. 통신 실패는 사용량 미상으로 두고 예약을 유지한다. 동시 호출이나 재시도도 매번 예약한다.
- 잘못된 입력, 미연결, 한도 초과, 응답 차단은 ValueError의 코드로 구분한다. 일시적 통신 오류는 같은 모델로 한 번 더 시도한다. 최종 실패는 RuntimeError("provider_error")다.
- 관측은 기본 꺼짐이다. 필요 시 서버에서 초기화한 클라이언트를 Observer(langfuse=lf, sentry=sc)에 넣어 observer로 전달한다. Langfuse trace ID와 Sentry run_ref가 같다. 외부 수집 SDK의 원문 자동 전송 설정은 별도로 점검한다.

## 적용 범위와 검증

- 로컬 SQLite는 개발용 집계다. 운영 DB의 ai_runs, 사용자 인증, OPS, 전체 팀의 외부 지출, 그래프 순회 제한은 아직 연결하지 않았다. 정규식은 일부 개인정보와 명백한 키 및 지시문만 걸러낸다. 실제 고객 원문은 사용하지 않는다.
- WBS 3.13에서 합성 리뷰 100건 중 8건에 해당하는 가설을 기준으로 정상 문장 4개와 오류 6개를 비교했다. 코드 검사는 비율과 근거 ID 오류 2개를 잡았다. 지표 정의를 포함한 추가 검토에서 Luna는 10건, Terra는 9건을 기대대로 처리했다. 같은 소규모 사례를 반복한 결과다.
- 이식 전 실습 환경에서 OpenAI 실제 호출과 로컬 타임아웃 후 재시도, Langfuse·Sentry 기록 연결을 확인했다. Gemini·Claude는 SDK 로딩과 모의 라우팅만 확인했다. 비용은 providers/llm.py에 있는 단문 텍스트 단가 기반 추정치다.
