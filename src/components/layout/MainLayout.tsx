import React, { type ReactNode } from 'react';
import './MainLayout.css';

interface MainLayoutProps {
    sidebarContent: ReactNode;
    mainContent: ReactNode;
}

export const MainLayout: React.FC<MainLayoutProps> = ({ sidebarContent, mainContent }) => {
    return (
        <div className="layout-container">
            <header className="layout-header glass">
                <div className="layout-header__logo">
                    <div className="logo-icon">64</div>
                    <h1>Workflow Engine</h1>
                </div>
            </header>

            <div className="layout-body">
                <aside className="layout-sidebar glass">
                    {sidebarContent}
                </aside>

                <main className="layout-main">
                    {mainContent}
                </main>
            </div>
        </div>
    );
};
