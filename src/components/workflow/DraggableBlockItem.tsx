import React from 'react';
import { useDraggable } from '@dnd-kit/core';
import { type BlockDefinition } from '../../types/workflow';
import { Card } from '../ui/Card';
import * as Icons from 'lucide-react';
import './DraggableBlockItem.css';

interface DraggableBlockItemProps {
    block: BlockDefinition;
}

export const DraggableBlockItem: React.FC<DraggableBlockItemProps> = ({ block }) => {
    const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
        id: `sidebar-${block.type}`,
        data: {
            type: 'sidebar-block',
            blockType: block.type,
            label: block.label
        }
    });

    const style = transform ? {
        transform: `translate3d(${transform.x}px, ${transform.y}px, 0)`,
    } : undefined;

    // Dynamically grab the lucide icon
    const IconComponent = (Icons as any)[block.icon] || Icons.Box;

    return (
        <div
            ref={setNodeRef}
            style={style}
            {...listeners}
            {...attributes}
            className={`draggable-block-wrapper ${isDragging ? 'is-dragging' : ''}`}
        >
            <Card hoverable className={`draggable-block theme-${block.colorTheme}`}>
                <div className="draggable-block__icon">
                    <IconComponent size={20} />
                </div>
                <div className="draggable-block__content">
                    <h4>{block.label}</h4>
                    <p>{block.description}</p>
                </div>
            </Card>
        </div>
    );
};
