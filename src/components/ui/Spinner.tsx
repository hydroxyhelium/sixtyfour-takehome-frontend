import React from 'react';
import './Spinner.css';

interface SpinnerProps {
    size?: 'sm' | 'md' | 'lg';
    color?: 'primary' | 'white' | 'brand';
    className?: string;
}

export const Spinner: React.FC<SpinnerProps> = ({
    size = 'md',
    color = 'primary',
    className = ''
}) => {
    return (
        <div
            className={`ui-spinner ui-spinner--${size} ui-spinner--${color} ${className}`}
            role="status"
        >
            <span className="sr-only">Loading...</span>
        </div>
    );
};
