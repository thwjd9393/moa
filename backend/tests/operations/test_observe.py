import asyncio
from unittest.mock import AsyncMock, MagicMock, create_autospec

from app.ai.runtime import AIRuntime, Observer, Reply
from langfuse import Langfuse
from sentry_sdk import Client


def test_private():
    lf = MagicMock()
    lf.start_observation = create_autospec(Langfuse.start_observation.__get__(lf))
    s = MagicMock()
    s.capture_event = create_autospec(Client.capture_event.__get__(s))
    ob = Observer(lf, s)
    lab = AIRuntime(
        fake=AsyncMock(side_effect=[TimeoutError("sensitive"), Reply("private", 2, 3)]),
        approved_usd=1,
        observer=ob,
    )
    asyncio.run(lab.call_ai("mirror.a", "sensitive", tenant="hidden"))
    assert (
        ob.errors == 0
        and s.capture_event.call_count == 1
        and lf.start_observation.call_count == 2
    )
    calls = str(lf.start_observation.call_args_list) + str(s.capture_event.call_args)
    assert not any(x in calls for x in ("sensitive", "private", "hidden"))
    assert (
        lf.start_observation.call_args.kwargs["metadata"]["run_ref"]
        == s.capture_event.call_args.args[0]["tags"]["run_ref"]
    )


def test_isolation():
    fn = AsyncMock(return_value=Reply("ok", 1, 2))
    lf = MagicMock()
    lf.start_observation.side_effect = RuntimeError()
    ob = Observer(lf)
    assert (
        asyncio.run(
            AIRuntime(fake=fn, approved_usd=1, observer=ob).call_ai(
                "a", "ok", tenant="x"
            )
        )
        == "ok"
    )
    assert ob.errors == 1 and fn.await_count == 1
