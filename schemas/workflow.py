from __future__ import annotations

import uuid
from datetime import datetime
from typing import List, Optional

from pydantic import BaseModel

from app.models.enums import BlockType


class BlockConfig(BaseModel):
    block_type: BlockType
    config: dict = {}


class WorkflowCreate(BaseModel):
    name: str
    blocks: List[BlockConfig]


class WorkflowUpdate(BaseModel):
    name: Optional[str] = None
    blocks: Optional[List[BlockConfig]] = None


class BlockResponse(BaseModel):
    id: uuid.UUID
    position: int
    block_type: BlockType
    config: dict

    model_config = {"from_attributes": True}


class WorkflowResponse(BaseModel):
    id: uuid.UUID
    name: str
    blocks: list[BlockResponse]
    created_at: datetime
    updated_at: datetime

    model_config = {"from_attributes": True}


class WorkflowListItem(BaseModel):
    id: uuid.UUID
    name: str
    block_count: int
    created_at: datetime
