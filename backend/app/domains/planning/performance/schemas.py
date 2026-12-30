"""F-074 request types. The server obtains the tenant and actor from authentication."""
from dataclasses import dataclass
from typing import Annotated, Literal

from pydantic import BaseModel, ConfigDict, Field, StrictInt


# Campaign storage can also contain legacy goals outside this performance MVP.
METRICS = {"visit": "방문", "lead": "신청", "purchase": "구매", "interview": "인터뷰 완료"}


# Prefixes are validated by the resource-specific public-ID resolver.
PublicId = Annotated[str, Field(min_length=1, max_length=128, pattern=r"^\S+$")]


class RequestModel(BaseModel):
    model_config = ConfigDict(extra="forbid")


class ChannelValue(RequestModel):
    channel: str
    value: StrictInt | None = None


class Manual(RequestModel):
    kind: Literal["manual"]
    values: list[ChannelValue]


class Csv(RequestModel):
    kind: Literal["csv"]
    file_id: PublicId


class ReflectRequest(RequestModel):
    campaign_id: PublicId
    week: str
    base_revision: str | None = None
    input: Annotated[Manual | Csv, Field(discriminator="kind")]


@dataclass(frozen=True)
class CheckedFile:
    name: str
    content: bytes


class ActualError(Exception):
    def __init__(self, status: int, code: str, reason: str, **details):
        super().__init__(reason)
        self.status = status
        self.code = code
        self.details = {"reason": reason, **details}
