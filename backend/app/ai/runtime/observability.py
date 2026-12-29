"""Optional injected clients only. Never forward prompts or exception messages."""

from hashlib import sha256


class Observer:
    def __init__(self, langfuse=None, sentry=None):
        self.lf, self.sentry = langfuse, sentry
        self.errors = 0

    def record(self, db, row):
        tenant, trace, model, n, state, i, o, cost = db.execute(
            "select tenant,trace,model,attempt,state,inputs,outputs,cost_micro from attempts where id=?",
            (row,),
        ).fetchone()
        trace_id = sha256((tenant + "|" + trace).encode()).hexdigest()[:32]
        tags = {"run_ref": trace_id, "model": model, "state": state, "attempt": str(n)}
        if self.lf is not None:
            try:
                self.lf.start_observation(
                    name="moa.call",
                    as_type="generation",
                    trace_context={"trace_id": trace_id},
                    metadata=tags,
                    model=model,
                    usage_details=None if i is None else {"input": i, "output": o},
                    cost_details=None if cost is None else {"total": cost / 1e6},
                    level="ERROR" if state == "unknown" else "DEFAULT",
                ).end()
            except Exception:  # noqa: BLE001 - isolate telemetry failures
                self.errors += 1
        if self.sentry is not None and state == "unknown":
            try:
                self.sentry.capture_event(
                    {"message": "moa.provider_error", "level": "error", "tags": tags}
                )
            except Exception:  # noqa: BLE001 - isolate telemetry failures
                self.errors += 1
