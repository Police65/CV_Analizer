import React from 'react';

const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    return (
        <div className="min-h-screen bg-dots">
            {/* Header */}
            <header className="sticky top-0 z-50 border-b border-indigo-500/10 bg-slate-900/70 backdrop-blur-xl">
                <div className="mx-auto max-w-6xl px-6 py-4 md:px-8 flex items-center justify-between">
                    <div>
                        <h1 className="text-xl font-bold text-white flex items-center gap-2.5">
                            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-indigo-500 to-purple-600 text-sm">
                                📊
                            </span>
                            <span className="gradient-text">CV Analizer</span>
                        </h1>
                        <p className="text-xs text-slate-500 mt-0.5 ml-[42px]">
                            Analiza &bull; Compara &bull; Adapta
                        </p>
                    </div>
                    <div className="flex items-center gap-2 text-xs text-slate-500">
                        <span className="h-2 w-2 rounded-full bg-green-500 animate-pulse"></span>
                        Online
                    </div>
                </div>
            </header>

            {/* Main Content */}
            <main className="mx-auto max-w-6xl px-6 py-10 md:px-8">
                {children}
            </main>

            {/* Footer */}
            <footer className="border-t border-slate-800 py-6 text-center text-xs text-slate-600">
                <span className="gradient-text font-medium">CV Analizer</span>
                <span className="mx-2">&mdash;</span>
                Herramienta personal de análisis de CV
            </footer>
        </div>
    );
};

export default Layout;