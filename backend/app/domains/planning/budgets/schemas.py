"""F-038. The client supplies only the plan, never the tenant, totals or permissions."""
from datetime import datetime
from typing import Literal
from unicodedata import normalize

from pydantic import BaseModel, ConfigDict, Field, field_validator, model_validator

# Exact across the JS and Python boundary.
MAX_KRW = 2**53 - 1
MAX_ROWS = 100
DEFAULT_NAMES = {
    "instagram_ad": "인스타그램 광고",
    "youtube_ad": "유튜브 광고",
    "influencer": "인플루언서 협업",
    "reserve": "예비 예산",
}


def name_key(name: str) -> str:
    return "".join(normalize("NFKC", name).casefold().split())


class Input(BaseModel):
    model_config = ConfigDict(extra="forbid", strict=True)


class Money(Input):
    amount: int = Field(ge=0, le=MAX_KRW)
    currency: Literal["KRW"] = "KRW"


class Allocation(Input):
    code: Literal["instagram_ad", "youtube_ad", "influencer", "reserve", "custom"]
    name: str = Field(min_length=1, max_length=60)
    amount: Money
    carryover_allowed: bool = False
    transfer_allowed: bool = False

    @field_validator("name")
    @classmethod
    def valid_name(cls, value: str) -> str:
        value = value.strip()
        key = name_key(value)
        if not key or key.startswith(("=", "+", "-", "@")) or not value.isprintable():
            raise ValueError("항목 이름을 확인해 주세요.")
        return value

    @model_validator(mode="after")
    def fixed_name(self):
        if self.code != "custom" and DEFAULT_NAMES[self.code] != self.name:
            raise ValueError("기본 항목의 이름은 변경할 수 없어요.")
        return self


class Plan(Input):
    marketing_budget: Money
    rows: list[Allocation] = Field(min_length=4, max_length=MAX_ROWS)

    @model_validator(mode="after")
    def check_rows(self):
        if not DEFAULT_NAMES.keys() <= {r.code for r in self.rows}:
            raise ValueError("기본 배분 항목 4개가 필요해요.")
        if len({name_key(r.name) for r in self.rows}) != len(self.rows):
            raise ValueError("같은 배분 항목이 두 번 들어갔어요.")
        if self.allocated > self.marketing_budget.amount:
            raise ValueError("배분 합계가 마케팅 예산을 초과했어요.")
        return self

    @property
    def allocated(self):
        return sum(row.amount.amount for row in self.rows)


class Snapshot(BaseModel):
    year: int
    configured: bool
    version: int
    as_of: datetime | None
    marketing_budget: Money | None
    allocated: Money | None
    unallocated: Money | None
    rows: list[Allocation]


class Preview(BaseModel):
    version: int
    rows: list[Allocation]
    errors: list[str]
    changes: list[str]
