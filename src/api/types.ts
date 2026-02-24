export const RunStatus = {
    PENDING: 'PENDING',
    RUNNING: 'RUNNING',
    COMPLETED: 'COMPLETED',
    FAILED: 'FAILED',
    CANCELLED: 'CANCELLED'
} as const;

export type RunStatus = (typeof RunStatus)[keyof typeof RunStatus];

export const BlockRunStatus = {
    PENDING: 'PENDING',
    RUNNING: 'RUNNING',
    COMPLETED: 'COMPLETED',
    FAILED: 'FAILED'
} as const;

export type BlockRunStatus = (typeof BlockRunStatus)[keyof typeof BlockRunStatus];

export interface FileUploadResponse {
    id: string;
    filename: string;
    row_count: number;
    columns: string[];
    created_at: string;
}

export interface BackendBlockConfig {
    block_type: string;
    config: Record<string, any>;
}

export interface WorkflowCreate {
    name: string;
    blocks: BackendBlockConfig[];
}

export interface WorkflowResponse {
    id: string;
    name: string;
    blocks: any[]; // block response
    created_at: string;
    updated_at: string;
}

export interface RunStartResponse {
    run_id: string;
    status: RunStatus;
}

export interface BlockRunResponse {
    id: string;
    position: number;
    block_type: string;
    status: BlockRunStatus;
    rows_in: number | null;
    rows_out: number | null;
    started_at: string | null;
    completed_at: string | null;
    error: string | null;
}

export interface RunResponse {
    id: string;
    workflow_id: string;
    status: RunStatus;
    started_at: string;
    completed_at: string | null;
    error: string | null;
    block_runs: BlockRunResponse[];
}

export interface RunResultResponse {
    columns: string[];
    rows: Record<string, any>[];
    total_rows: number;
}
