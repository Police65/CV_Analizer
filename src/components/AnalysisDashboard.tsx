import React from 'react';
import type { MatchResult, AIAnalysis } from '../types';

interface AnalysisDashboardProps {
    matchResult: MatchResult;
    aiAnalysis: AIAnalysis | null;
    onGenerateCv: (lang: 'es' | 'en') => void;
    isGenerating: boolean;
}

const AnalysisDashboard: React.FC<AnalysisDashboardProps> = ({ matchResult, aiAnalysis, onGenerateCv, isGenerating }) => {
    const { matched, unmatched, overallScore } = matchResult;
    const [selectedLang, setSelectedLang] = React.useState<'es' | 'en'>('es');

    const getScoreColor = (score: number) => {
        if (score >= 70) return '#22c55e';
        if (score >= 40) return '#eab308';
        return '#ef4444';
    };

    const scoreColor = getScoreColor(overallScore);

    return (
        <div className="space-y-6 animate-slide-up">
            {/* Score Card */}
            <div className="glass-card p-8 flex flex-col sm:flex-row items-center gap-8">
                {/* Circular Score */}
                <div className="relative w-36 h-36 flex-shrink-0">
                    <svg className="w-36 h-36 -rotate-90 score-ring" viewBox="0 0 120 120">
                        <circle cx="60" cy="60" r="52" fill="none" stroke="rgba(51,65,85,0.4)" strokeWidth="6" />
                        <circle
                            cx="60" cy="60" r="52" fill="none"
                            stroke={scoreColor}
                            strokeWidth="6"
                            strokeDasharray={`${(overallScore / 100) * 326.7} 326.7`}
                            strokeLinecap="round"
                            style={{ filter: `drop-shadow(0 0 8px ${scoreColor}40)` }}
                        />
                    </svg>
                    <div className="absolute inset-0 flex flex-col items-center justify-center">
                        <span className="text-4xl font-black" style={{ color: scoreColor }}>{overallScore}</span>
                        <span className="text-xs text-slate-500 -mt-1">/ 100</span>
                    </div>
                </div>

                {/* Score Summary */}
                <div className="flex-1 text-center sm:text-left">
                    <h3 className="text-xl font-bold text-white mb-2">Compatibilidad General</h3>
                    <p className="text-sm text-slate-400 mb-4">
                        {overallScore >= 70
                            ? 'Excelente match. Tu perfil se alinea bien con esta oferta.'
                            : overallScore >= 40
                                ? 'Match parcial. Hay áreas de mejora que podrías trabajar.'
                                : 'Match bajo. Considera desarrollar las habilidades faltantes.'}
                    </p>
                    <div className="flex gap-4 justify-center sm:justify-start">
                        <div className="flex items-center gap-1.5 text-xs">
                            <span className="h-2.5 w-2.5 rounded-full bg-green-500"></span>
                            <span className="text-slate-400">{matched.length} coinciden</span>
                        </div>
                        <div className="flex items-center gap-1.5 text-xs">
                            <span className="h-2.5 w-2.5 rounded-full bg-red-500"></span>
                            <span className="text-slate-400">{unmatched.length} faltan</span>
                        </div>
                    </div>
                </div>
            </div>

            {/* Skills Grid */}
            <div className="grid gap-4 md:grid-cols-2">
                {/* Matched Skills */}
                <div className="glass-card p-6">
                    <h3 className="text-green-400 font-semibold flex items-center gap-2 mb-4 text-sm">
                        <span className="material-symbols-outlined text-lg">check_circle</span>
                        Skills que coinciden
                        <span className="ml-auto text-xs bg-green-500/15 text-green-400 px-2 py-0.5 rounded-full">{matched.length}</span>
                    </h3>
                    {matched.length > 0 ? (
                        <div className="flex flex-wrap gap-2">
                            {matched.map((m, i) => (
                                <span key={i} className="skill-tag inline-flex items-center gap-1.5 rounded-lg bg-green-500/8 border border-green-500/20 px-3 py-1.5 text-xs text-green-300">
                                    {m.cvSkill}
                                    <span className="text-green-500/50 text-[10px]">{m.score}%</span>
                                </span>
                            ))}
                        </div>
                    ) : (
                        <p className="text-slate-600 text-xs italic">No se encontraron coincidencias</p>
                    )}
                </div>

                {/* Unmatched Skills */}
                <div className="glass-card p-6">
                    <h3 className="text-red-400 font-semibold flex items-center gap-2 mb-4 text-sm">
                        <span className="material-symbols-outlined text-lg">cancel</span>
                        Skills faltantes
                        <span className="ml-auto text-xs bg-red-500/15 text-red-400 px-2 py-0.5 rounded-full">{unmatched.length}</span>
                    </h3>
                    {unmatched.length > 0 ? (
                        <div className="flex flex-wrap gap-2">
                            {unmatched.map((skill, i) => (
                                <span key={i} className="skill-tag inline-flex rounded-lg bg-red-500/8 border border-red-500/20 px-3 py-1.5 text-xs text-red-300">
                                    {skill}
                                </span>
                            ))}
                        </div>
                    ) : (
                        <p className="text-slate-600 text-xs italic">¡Todas las skills coinciden!</p>
                    )}
                </div>
            </div>

            {/* AI Analysis */}
            {aiAnalysis && (
                <div className="space-y-4 animate-slide-up" style={{ animationDelay: '0.15s' }}>
                    {/* Match Analysis */}
                    <div className="glass-card p-6">
                        <h3 className="font-semibold flex items-center gap-2 mb-4 text-sm">
                            <span className="material-symbols-outlined text-lg text-indigo-400">psychology</span>
                            <span className="gradient-text">Análisis de IA</span>
                        </h3>
                        <p className="text-slate-300 text-sm leading-relaxed whitespace-pre-wrap">{aiAnalysis.matchAnalysis}</p>
                    </div>

                    {/* Adapted Summary */}
                    {(aiAnalysis.adaptedSummaryEs || aiAnalysis.adaptedSummaryEn || aiAnalysis.adaptedSummary) && (
                        <div className="glass-card p-6">
                            <h3 className="text-purple-400 font-semibold flex items-center gap-2 mb-4 text-sm">
                                <span className="material-symbols-outlined text-lg">edit_note</span>
                                Resumen adaptado sugerido
                            </h3>
                            <p className="text-slate-300 text-sm leading-relaxed whitespace-pre-wrap italic bg-purple-500/5 rounded-lg p-4 border border-purple-500/10">
                                {selectedLang === 'en' 
                                    ? (aiAnalysis.adaptedSummaryEn || aiAnalysis.adaptedSummary) 
                                    : (aiAnalysis.adaptedSummaryEs || aiAnalysis.adaptedSummary)}
                            </p>
                        </div>
                    )}

                    {/* Missing Skills Suggestions */}
                    {aiAnalysis.missingSkills.length > 0 && (
                        <div className="glass-card p-6">
                            <h3 className="text-yellow-400 font-semibold flex items-center gap-2 mb-4 text-sm">
                                <span className="material-symbols-outlined text-lg">lightbulb</span>
                                Skills que deberías destacar o adquirir
                            </h3>
                            <div className="flex flex-wrap gap-2">
                                {aiAnalysis.missingSkills.map((skill, i) => (
                                    <span key={i} className="skill-tag inline-flex rounded-lg bg-yellow-500/8 border border-yellow-500/20 px-3 py-1.5 text-xs text-yellow-300">
                                        {skill}
                                    </span>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            )}

            {/* Generate Button and Lang Toggle */}
            <div className="flex flex-col sm:flex-row items-center gap-4 pt-4 border-t border-slate-800">
                <div className="flex bg-slate-800/50 p-1 rounded-xl border border-slate-700/50 self-stretch sm:self-auto">
                    <button 
                        onClick={() => setSelectedLang('es')}
                        className={`flex-1 sm:flex-none px-6 py-3 rounded-lg text-sm font-medium transition-all ${selectedLang === 'es' ? 'bg-indigo-500 text-white shadow-lg' : 'text-slate-400 hover:text-white'}`}
                    >
                        🇪🇸 Español
                    </button>
                    <button 
                        onClick={() => setSelectedLang('en')}
                        className={`flex-1 sm:flex-none px-6 py-3 rounded-lg text-sm font-medium transition-all ${selectedLang === 'en' ? 'bg-indigo-500 text-white shadow-lg' : 'text-slate-400 hover:text-white'}`}
                    >
                        🇬🇧 English
                    </button>
                </div>
                <button
                    onClick={() => onGenerateCv(selectedLang)}
                    disabled={isGenerating}
                    className="btn-primary flex-1 flex items-center justify-center gap-2.5 text-sm py-4 w-full"
                >
                    {isGenerating ? (
                        <>
                            <span className="material-symbols-outlined animate-spin">progress_activity</span>
                            Generando CV Adaptado...
                        </>
                    ) : (
                        <>
                            <span className="material-symbols-outlined">picture_as_pdf</span>
                            Generar CV Adaptado al Puesto
                        </>
                    )}
                </button>
            </div>
        </div>
    );
};

export default AnalysisDashboard;