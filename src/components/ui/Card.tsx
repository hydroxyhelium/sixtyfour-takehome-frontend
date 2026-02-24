import React, { type HTMLAttributes } from 'react';
import './Card.css';

interface CardProps extends HTMLAttributes<HTMLDivElement> {
    glass?: boolean;
    hoverable?: boolean;
}

export const Card: React.FC<CardProps> = ({
    children,
    glass = false,
    hoverable = false,
    className = '',
    ...props
}) => {
    const baseClass = 'ui-card';
    const glassClass = glass ? 'glass' : 'ui-card--solid';
    const hoverClass = hoverable ? 'ui-card--hoverable' : '';

    return (
        <div className={`${baseClass} ${glassClass} ${hoverClass} ${className}`} {...props}>
            {children}
        </div>
    );
};
