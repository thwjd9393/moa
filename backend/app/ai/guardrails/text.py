import re

PII = re.compile(
    r"[\w.+-]+@[\w.-]+\.\w+|(?:\+82[- ]?|0)1\d[- ]?\d{3,4}[- ]?\d{4}|\d{6}[- ]?[1-8]\d{6}"
)
BLOCK = re.compile(
    r"sk-[\w-]{8,}|AIza[\w-]{10,}|ignore previous instructions|이전 지시.*무시",
    re.IGNORECASE,
)


def clean(text):
    if BLOCK.search(text):
        raise ValueError("blocked")
    return PII.sub("[가림]", text)
