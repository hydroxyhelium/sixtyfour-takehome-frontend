from __future__ import annotations

import uuid
from datetime import datetime
from typing import Optional

from pydantic import BaseModel

from app.models.enums import BlockRunStatus, RunStatus


class BlockRunResponse(BaseModel):
    id: uuid.UUID
    position: int
    block_type: str
    status: BlockRunStatus
    rows_in: Optional[int] = None
    rows_out: Optional[int] = None
    started_at: Optional[datetime] = None
    completed_at: Optional[datetime] = None
    error: Optional[str] = None

    model_config = {"from_attributes": True}


class RunResponse(BaseModel):
    id: uuid.UUID
    workflow_id: uuid.UUID
    status: RunStatus
    started_at: datetime
    completed_at: Optional[datetime] = None
    error: Optional[str] = None
    block_runs: list[BlockRunResponse]

    model_config = {"from_attributes": True}


class RunStartResponse(BaseModel):
    run_id: uuid.UUID
    status: RunStatus


class RunResultResponse(BaseModel):
    columns: list[str]
    rows: list[dict]
    total_rows: int
