from __future__ import annotations

import uuid
from datetime import datetime

from pydantic import BaseModel


class FileUploadResponse(BaseModel):
    id: uuid.UUID
    filename: str
    row_count: int
    columns: list[str]
    created_at: datetime

    model_config = {"from_attributes": True}


class FileListItem(BaseModel):
    id: uuid.UUID
    filename: str
    row_count: int
    created_at: datetime

    model_config = {"from_attributes": True}


class FilePreviewResponse(BaseModel):
    columns: list[str]
    rows: list[dict]
    total_rows: int
