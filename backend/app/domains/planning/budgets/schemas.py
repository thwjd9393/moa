"""API-320 to API-322 contracts from the shared API design."""
from datetime import datetime, timedelta, timezone
from typing import Literal
from unicodedata import normalize

from pydantic import BaseModel, ConfigDict, Field, field_validator, model_validator

MAX_KRW = 2**53 - 1
MAX_ROWS = 5000


class Input(BaseModel):
    model_config = ConfigDict(extra="forbid", strict=True)


class Money(Input):
    amount: int = Field(ge=0, le=MAX_KRW)
    currency: Literal["KRW"] = "KRW"


class Period(Input):
    year: int = Field(ge=2020, le=2100)


class Allocation(Input):
    row_id: str | None = None
    kind: Literal["channel", "means"]
    key: str = Field(min_length=1, max_length=60, pattern=r"^[a-z0-9][a-z0-9_-]*$")
    label: str = Field(min_length=1, max_length=60)
    amount: Money
    carryover_allowed: bool = False
    transfer_allowed: bool = False
    is_reserve: bool = False

    @field_validator("label")
    @classmethod
    def clean_label(cls, value: str) -> str:
        value = value.strip()
        if not value or value.startswith(("=", "+", "-", "@")) or not value.isprintable():
            raise ValueError("배분 항목 이름을 확인해 주세요.")
        return normalize("NFKC", value)


class Plan(Input):
    period: Period
    marketing_budget: Money
    rows: list[Allocation] | None = Field(default=None, max_length=MAX_ROWS)

    @model_validator(mode="after")
    def unique_keys(self):
        keys = [(row.kind, row.key) for row in self.rows or []]
        if len(set(keys)) != len(keys):
            raise ValueError("같은 종류의 배분 키가 중복됐어요.")
        if len({row.row_id for row in self.rows or [] if row.row_id}) != len([row for row in self.rows or [] if row.row_id]):
            raise ValueError("배분 행 ID가 중복됐어요.")
        return self


class Budget(BaseModel):
    version: int
    as_of: datetime | None
    period: Period
    marketing_budget: Money | None
    allocated_total: Money
    remaining: Money
    rows: list[Allocation]
    updated_by: str | None = None
    notice_line: str | None = None
    all_allocated: bool


class Preview(Input):
    preview: Budget
    diff: list[dict]
    errors: list[dict]
    rule_check: dict


def now_year() -> int:
    return datetime.now(timezone(timedelta(hours=9))).year
