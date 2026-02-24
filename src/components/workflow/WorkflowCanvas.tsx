import { useDroppable } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy, useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import React from 'react';
import { Card } from '../ui/Card';
import * as Icons from 'lucide-react';
import { type WorkflowBlock } from '../../types/workflow';
import './WorkflowCanvas.css';

interface CanvasBlockItemProps {
    block: WorkflowBlock;
    onRemove: (id: string) => void;
    onConfigure: (id: string) => void;
}

const CanvasBlockItem: React.FC<CanvasBlockItemProps> = ({ block, onRemove, onConfigure }) => {
    const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
        id: block.id,
        data: {
            type: 'canvas-block',
            block: block
        }
    });

    const style = {
        transform: CSS.Transform.toString(transform),
        transition,
    };

    const IconComponent = (Icons as any)[block.definition.icon] || Icons.Box;

    return (
        <div
            ref={setNodeRef}
            style={style}
            className={`canvas-block-wrapper ${isDragging ? 'is-dragging' : ''}`}
        >
            <div className="canvas-block__connecting-line"></div>
            <Card className={`canvas-block theme-${block.definition.colorTheme}`}>
                <div
                    className="canvas-block__drag-handle"
                    {...attributes}
                    {...listeners}
                >
                    <Icons.GripVertical size={16} />
                </div>

                <div className="canvas-block__icon">
                    <IconComponent size={24} />
                </div>

                <div className="canvas-block__content">
                    <h4>{block.definition.label}</h4>
                    <p>Configured: {Object.keys(block.config).length > 0 ? 'Yes' : 'No'}</p>
                </div>

                <div className="canvas-block__actions">
                    <button className="icon-btn" onClick={() => onConfigure(block.id)} title="Configure">
                        <Icons.Settings size={16} />
                    </button>
                    <button className="icon-btn danger" onClick={() => onRemove(block.id)} title="Remove">
                        <Icons.Trash2 size={16} />
                    </button>
                </div>
            </Card>
            <div className="canvas-block__connecting-line bottom"></div>
        </div>
    );
};

interface WorkflowCanvasProps {
    blocks: WorkflowBlock[];
    onRemoveBlock: (id: string) => void;
    onConfigureBlock: (id: string) => void;
}

export const WorkflowCanvas: React.FC<WorkflowCanvasProps> = ({
    blocks,
    onRemoveBlock,
    onConfigureBlock
}) => {
    const { setNodeRef, isOver } = useDroppable({
        id: 'workflow-canvas',
    });

    return (
        <div className={`workflow-canvas ${isOver ? 'is-drag-over' : ''}`} ref={setNodeRef}>
            {blocks.length === 0 ? (
                <div className="workflow-canvas__empty-state">
                    <Icons.PlusCircle size={48} className="empty-icon" />
                    <h3>Empty Workflow</h3>
                    <p>Drag blocks from the sidebar here to start building.</p>
                </div>
            ) : (
                <div className="workflow-canvas__flow">
                    <div className="flow-start-node">Start</div>
                    <SortableContext items={blocks.map(b => b.id)} strategy={verticalListSortingStrategy}>
                        {blocks.map(block => (
                            <CanvasBlockItem
                                key={block.id}
                                block={block}
                                onRemove={onRemoveBlock}
                                onConfigure={onConfigureBlock}
                            />
                        ))}
                    </SortableContext>
                    <div className="flow-end-node">End</div>
                </div>
            )}
        </div>
    );
};
