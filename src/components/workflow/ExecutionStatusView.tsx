import React from 'react';
import { type RunResponse, type RunResultResponse, RunStatus, BlockRunStatus } from '../../api/types';
import { type WorkflowBlock } from '../../types/workflow';
import { Card } from '../ui/Card';
import { Spinner } from '../ui/Spinner';
import * as Icons from 'lucide-react';
import './ExecutionStatusView.css';

interface ExecutionStatusViewProps {
    runParams: RunResponse | null;
    blocks: WorkflowBlock[];
    results: RunResultResponse | null;
    onDismiss: () => void;
}

export const ExecutionStatusView: React.FC<ExecutionStatusViewProps> = ({
    runParams,
    blocks,
    results,
    onDismiss
}) => {

    if (!runParams) return null;

    const isRunning = runParams.status === RunStatus.RUNNING || runParams.status === RunStatus.PENDING;
    const isFailed = runParams.status === RunStatus.FAILED;
    const isSuccess = runParams.status === RunStatus.COMPLETED;

    return (
        <div className="execution-view">
            <div className="execution-view__header">
                <div className="execution-view__title">
                    {isRunning && <Spinner size="md" color="primary" />}
                    {isSuccess && <Icons.CheckCircle className="text-success" size={24} />}
                    {isFailed && <Icons.AlertCircle className="text-danger" size={24} />}
                    <h2>Workflow Execution Status</h2>
                </div>
                {!isRunning && (
                    <button className="icon-btn" onClick={onDismiss} title="Dismiss">
                        <Icons.X size={20} />
                    </button>
                )}
            </div>

            <div className="execution-view__blocks">
                {blocks.map((block, index) => {
                    // Find the corresponding block run if it exists
                    // For now, assume sequential matching by position/index
                    // Wait, backend response blockTypes and position
                    const blockRun = runParams.block_runs?.find(br => br.position === index);

                    let statusIcon = <Icons.Circle size={16} className="text-muted" />;
                    let statusText = "Waiting";

                    if (blockRun) {
                        switch (blockRun.status) {
                            case BlockRunStatus.RUNNING:
                                statusIcon = <Spinner size="sm" color="amber" />;
                                statusText = "Running";
                                break;
                            case BlockRunStatus.COMPLETED:
                                statusIcon = <Icons.Check size={16} className="text-success" />;
                                statusText = `Completed (${blockRun.rows_out || 0} rows)`;
                                break;
                            case BlockRunStatus.FAILED:
                                statusIcon = <Icons.X size={16} className="text-danger" />;
                                statusText = "Failed";
                                break;
                            default:
                                break;
                        }
                    } else if (isFailed) {
                        statusText = "Aborted";
                    }

                    return (
                        <Card key={`exec-${block.id}`} className="exec-block-card">
                            <div className="exec-block-info">
                                <span className="exec-block-index">{index + 1}</span>
                                <span className="exec-block-name">{block.definition.label}</span>
                            </div>
                            <div className="exec-block-status">
                                {statusText}
                                {statusIcon}
                            </div>
                        </Card>
                    );
                })}
            </div>

            {isFailed && runParams.error && (
                <div className="execution-view__error">
                    <Icons.AlertTriangle size={16} />
                    <p>{runParams.error}</p>
                </div>
            )}

            {results && results.rows.length > 0 && (
                <div className="execution-view__results animate-fade-in">
                    <h3>Results Preview (Total Rows: {results.total_rows})</h3>
                    <div className="results-table-container">
                        <table className="results-table">
                            <thead>
                                <tr>
                                    {results.columns.map(col => (
                                        <th key={col}>{col}</th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody>
                                {results.rows.slice(0, 10).map((row, i) => (
                                    <tr key={`row-${i}`}>
                                        {results.columns.map(col => (
                                            <td key={`${i}-${col}`}>{row[col] !== null ? String(row[col]) : ''}</td>
                                        ))}
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                        {results.rows.length > 10 && (
                            <p className="results-truncation-note">Showing first 10 rows only.</p>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
};
