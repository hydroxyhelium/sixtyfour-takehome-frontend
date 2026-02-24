import React from 'react';
import { AVAILABLE_BLOCKS } from '../../types/workflow';
import { DraggableBlockItem } from './DraggableBlockItem';
import './Sidebar.css';

export const Sidebar: React.FC = () => {
    return (
        <div className="workflow-sidebar">
            <div className="workflow-sidebar__header">
                <h3>Available Blocks</h3>
                <p>Drag blocks into the canvas to build your workflow</p>
            </div>
            <div className="workflow-sidebar__blocks">
                {AVAILABLE_BLOCKS.map(block => (
                    <DraggableBlockItem key={`sidebar-${block.type}`} block={block} />
                ))}
            </div>
        </div>
    );
};
