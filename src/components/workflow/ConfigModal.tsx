import React, { useState, useEffect } from 'react';
import * as Icons from 'lucide-react';
import { Button } from '../ui/Button';
import { type WorkflowBlock, BlockType } from '../../types/workflow';
import { api } from '../../api/client';
import './ConfigModal.css';

interface ConfigModalProps {
    block: WorkflowBlock | null;
    isOpen: boolean;
    onClose: () => void;
    onSave: (id: string, config: any) => void;
}

export const ConfigModal: React.FC<ConfigModalProps> = ({ block, isOpen, onClose, onSave }) => {
    const [localConfig, setLocalConfig] = useState<Record<string, any>>({});

    useEffect(() => {
        if (block) {
            const configCopy = { ...(block.config || {}) };
            if (configCopy.lead_columns && typeof configCopy.lead_columns === 'object') {
                configCopy.lead_columns = JSON.stringify(configCopy.lead_columns, null, 2);
            }
            if (configCopy.struct && typeof configCopy.struct === 'object') {
                configCopy.struct = JSON.stringify(configCopy.struct, null, 2);
            }
            setLocalConfig(configCopy);
        }
    }, [block]);

    if (!isOpen || !block) return null;

    const handleSave = () => {
        const finalConfig = { ...localConfig };

        if (block.definition.type === BlockType.FILTER && !finalConfig.operator) {
            finalConfig.operator = 'equals';
        }
        if (block.definition.type === BlockType.FIND_EMAIL && !finalConfig.mode) {
            finalConfig.mode = 'PROFESSIONAL';
        }

        try {
            if (typeof finalConfig.lead_columns === 'string' && finalConfig.lead_columns.trim()) {
                finalConfig.lead_columns = JSON.parse(finalConfig.lead_columns);
            }
            if (typeof finalConfig.struct === 'string' && finalConfig.struct.trim()) {
                finalConfig.struct = JSON.parse(finalConfig.struct);
            }
        } catch (err) {
            alert("Invalid JSON format. Please check your configuration and try again.\nNote: JSON requires double quotes around keys and values.");
            return;
        }

        onSave(block.id, finalConfig);
        onClose();
    };

    const renderConfigFields = () => {
        switch (block.definition.type) {
            case BlockType.READ_CSV:
                return (
                    <div className="config-form-group">
                        <label>CSV File</label>
                        <p className="config-help">Select the file to load for the workflow.</p>
                        <input
                            type="file"
                            accept=".csv"
                            onChange={async (e) => {
                                const file = e.target.files?.[0];
                                if (file) {
                                    try {
                                        setLocalConfig({ ...localConfig, filename: file.name, isUploading: true });
                                        const res = await api.uploadFile(file);
                                        setLocalConfig({
                                            ...localConfig,
                                            filename: res.filename,
                                            file_id: res.id,
                                            isUploading: false
                                        });
                                    } catch (err) {
                                        console.error("Upload failed", err);
                                        setLocalConfig({ ...localConfig, filename: file.name, isUploading: false, error: "Upload failed" });
                                    }
                                }
                            }}
                        />
                        {localConfig.isUploading && (
                            <p className="config-selected-file" style={{ color: 'var(--color-warning)' }}>Uploading...</p>
                        )}
                        {!localConfig.isUploading && localConfig.filename && (
                            <p className="config-selected-file">Selected: {localConfig.filename}</p>
                        )}
                    </div>
                );
            case BlockType.FILTER:
                return (
                    <>
                        <div className="config-form-group">
                            <label>Column Name</label>
                            <input
                                type="text"
                                placeholder="e.g. company_name"
                                value={localConfig.column || ''}
                                onChange={(e) => setLocalConfig({ ...localConfig, column: e.target.value })}
                                className="config-input"
                            />
                        </div>
                        <div className="config-form-group">
                            <label>Operator</label>
                            <select
                                value={localConfig.operator || 'equals'}
                                onChange={(e) => setLocalConfig({ ...localConfig, operator: e.target.value })}
                                className="config-input"
                            >
                                <option value="equals">Equals</option>
                                <option value="not_equals">Not Equals</option>
                                <option value="contains">Contains</option>
                                <option value="greater_than">Greater Than</option>
                                <option value="less_than">Less Than</option>
                                <option value="is_true">Is True</option>
                                <option value="is_false">Is False</option>
                            </select>
                        </div>
                        {['is_true', 'is_false'].includes(localConfig.operator) ? null : (
                            <div className="config-form-group">
                                <label>Value</label>
                                <input
                                    type="text"
                                    placeholder="Value to filter by"
                                    value={localConfig.value || ''}
                                    onChange={(e) => setLocalConfig({ ...localConfig, value: e.target.value })}
                                    className="config-input"
                                />
                            </div>
                        )}
                    </>
                );
            case BlockType.ENRICH_LEAD:
                return (
                    <>
                        <div className="config-form-group">
                            <label>Lead Columns (JSON)</label>
                            <p className="config-help">Map API fields to your CSV columns. e.g. {`{"name": "full_name"}`}</p>
                            <textarea
                                rows={3}
                                placeholder='{"api_field": "csv_column"}'
                                value={localConfig.lead_columns || ''}
                                onChange={(e) => setLocalConfig({ ...localConfig, lead_columns: e.target.value })}
                                className="config-input"
                            />
                        </div>
                        <div className="config-form-group">
                            <label>Enrichment Struct (JSON)</label>
                            <p className="config-help">Describe new fields to extract. e.g. {`{"email": "Work email"}`}</p>
                            <textarea
                                rows={3}
                                placeholder='{"new_column": "description of data"}'
                                value={localConfig.struct || ''}
                                onChange={(e) => setLocalConfig({ ...localConfig, struct: e.target.value })}
                                className="config-input"
                            />
                        </div>
                    </>
                );
            case BlockType.FIND_EMAIL:
                return (
                    <>
                        <div className="config-form-group">
                            <label>Lead Columns (JSON)</label>
                            <p className="config-help">Map API fields to your CSV columns. e.g. {`{"name": "full_name"}`}</p>
                            <textarea
                                rows={3}
                                placeholder='{"api_field": "csv_column"}'
                                value={localConfig.lead_columns || ''}
                                onChange={(e) => setLocalConfig({ ...localConfig, lead_columns: e.target.value })}
                                className="config-input"
                            />
                        </div>
                        <div className="config-form-group">
                            <label>Search Mode</label>
                            <select
                                value={localConfig.mode || 'PROFESSIONAL'}
                                onChange={(e) => setLocalConfig({ ...localConfig, mode: e.target.value })}
                                className="config-input"
                            >
                                <option value="PROFESSIONAL">Professional / Work</option>
                                <option value="PERSONAL">Personal</option>
                            </select>
                        </div>
                    </>
                );
            case BlockType.SAVE_CSV:
                return (
                    <div className="config-form-group">
                        <label>Output Filename</label>
                        <p className="config-help">What should the results be saved as?</p>
                        <input
                            type="text"
                            placeholder="results.csv"
                            value={localConfig.filename || ''}
                            onChange={(e) => setLocalConfig({ ...localConfig, filename: e.target.value })}
                            className="config-input"
                        />
                    </div>
                );
            default:
                return (
                    <div className="config-empty-state">
                        <p>No extra configuration needed for this block.</p>
                    </div>
                );
        }
    };

    return (
        <div className="modal-overlay">
            <div className="modal-content glass animate-fade-in">
                <div className="modal-header">
                    <div className="modal-title">
                        <Icons.Settings size={20} className="modal-icon" />
                        <h2>Configure: {block.definition.label}</h2>
                    </div>
                    <button className="modal-close-btn" onClick={onClose}>
                        <Icons.X size={20} />
                    </button>
                </div>

                <div className="modal-body">
                    {renderConfigFields()}
                </div>

                <div className="modal-footer">
                    <Button variant="ghost" onClick={onClose}>Cancel</Button>
                    <Button variant="primary" onClick={handleSave}>Save Configuration</Button>
                </div>
            </div>
        </div>
    );
};
