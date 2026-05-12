import React, { useState, useCallback } from 'react';
import Layout from './components/Layout';
import CvUpload from './components/CvUpload';
import JobForm from './components/JobForm';
import AnalysisDashboard from './components/AnalysisDashboard';
import AdaptedCvPreview from './components/AdaptedCvPreview';
import { extractTextFromPdf } from './services/pdfParser';
import { matchSkills } from './services/matcher';
import { analyzeCvForJob, isApiKeyConfigured } from './services/ollamaService';
import { buildAdaptedResumeData } from './services/cvAdapter';
import type { JobOffer, MatchResult, AIAnalysis, ResumeData, AppStep } from './types';
import { resumeDataEs, resumeDataEn } from './i18n';

const App: React.FC = () => {
    const [step, setStep] = useState<AppStep>('input');
    const [cvFile, setCvFile] = useState<File | null>(null);
    const [cvText, setCvText] = useState('');
    const [isExtracting, setIsExtracting] = useState(false);
    const [jobOffer, setJobOffer] = useState<JobOffer | null>(null);
    const [matchResult, setMatchResult] = useState<MatchResult | null>(null);
    const [aiAnalysis, setAiAnalysis] = useState<AIAnalysis | null>(null);
    const [isAnalyzing, setIsAnalyzing] = useState(false);
    const [adaptedData, setAdaptedData] = useState<ResumeData | null>(null);
    const [cvLang, setCvLang] = useState<'es' | 'en'>('es');
    const [avatarDataUrl, setAvatarDataUrl] = useState<string | null>(null);
    const [removeAvatar, setRemoveAvatar] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handleFileSelect = useCallback(async (file: File) => {
        setCvFile(file);
        setIsExtracting(true);
        setError(null);
        try {
            const text = await extractTextFromPdf(file);
            setCvText(text);
        } catch (err) {
            setError('No se pudo extraer texto del PDF. Asegúrate de que sea un PDF con texto (no una imagen escaneada).');
            console.error(err);
        } finally {
            setIsExtracting(false);
        }
    }, []);

    const handleAvatarChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = (ev) => {
                setAvatarDataUrl(ev.target?.result as string);
                setRemoveAvatar(false);
            };
            reader.readAsDataURL(file);
        }
    }, []);

    const handleJobSubmit = useCallback(async (offer: JobOffer) => {
        if (!cvText) {
            setError('Primero sube tu CV en PDF');
            return;
        }

        setJobOffer(offer);
        setIsAnalyzing(true);
        setError(null);
        setStep('analyzing');

        try {
            // 1. Extract skills from CV text using simple heuristics
            const cvSkills = extractSkillsFromText(cvText);

            // 2. Text matching
            const result = matchSkills(offer.requiredSkills, cvSkills);
            setMatchResult(result);

            // 3. AI analysis (if API key is configured)
            if (isApiKeyConfigured()) {
                try {
                    const analysis = await analyzeCvForJob(cvText, offer);
                    setAiAnalysis(analysis);
                } catch (err) {
                    console.warn('AI analysis failed, continuing with text-only results:', err);
                    setAiAnalysis(null);
                }
            }

            setStep('results');
        } catch (err) {
            setError('Error durante el análisis. Intenta de nuevo.');
            console.error(err);
            setStep('input');
        } finally {
            setIsAnalyzing(false);
        }
    }, [cvText]);

    const handleGenerateCv = useCallback((lang: 'es' | 'en') => {
        if (!jobOffer || !matchResult) return;
        setCvLang(lang);

        // Build a base ResumeData from the extracted CV text
        const baseData = buildBaseResumeData(cvText, jobOffer, aiAnalysis, lang, avatarDataUrl, removeAvatar);
        const adapted = buildAdaptedResumeData(baseData, aiAnalysis, matchResult, jobOffer, lang);
        setAdaptedData(adapted);
        setStep('preview');
    }, [jobOffer, matchResult, aiAnalysis, cvText]);

    const handleBack = useCallback(() => {
        setStep('results');
    }, []);

    const handleReset = useCallback(() => {
        setStep('input');
        setCvFile(null);
        setCvText('');
        setJobOffer(null);
        setMatchResult(null);
        setAiAnalysis(null);
        setAdaptedData(null);
        setAvatarDataUrl(null);
        setRemoveAvatar(false);
        setError(null);
    }, []);

    return (
        <Layout>
            {error && (
                <div className="mb-6 glass-card border-red-500/20 p-4 text-red-300 text-sm flex items-center gap-3 animate-slide-up">
                    <span className="material-symbols-outlined text-red-400">error</span>
                    <span className="flex-1">{error}</span>
                    <button onClick={() => setError(null)} className="text-red-400/60 hover:text-red-300 transition-colors">
                        <span className="material-symbols-outlined text-lg">close</span>
                    </button>
                </div>
            )}

            {step === 'input' && (
                <div className="space-y-8 animate-slide-up">
                    {/* Step indicator */}
                    <div className="flex items-center gap-3">
                        <span className="step-badge">1</span>
                        <div>
                            <span className="text-white font-semibold text-sm">Sube tu CV y completa la oferta</span>
                            <p className="text-xs text-slate-500">Arrastra tu PDF y llena los datos del puesto</p>
                        </div>
                    </div>

                    <div className="grid gap-8 lg:grid-cols-2">
                        <div className="space-y-4">
                            <h2 className="section-title">
                                <span className="material-symbols-outlined">description</span>
                                Tu CV
                            </h2>
                            <CvUpload
                                onFileSelect={handleFileSelect}
                                selectedFile={cvFile}
                                isProcessing={isExtracting}
                            />
                            {cvText && (
                                <details className="glass-card p-4">
                                    <summary className="text-xs text-slate-400 cursor-pointer hover:text-slate-300 transition-colors">
                                        <span className="material-symbols-outlined text-sm align-middle mr-1">visibility</span>
                                        Ver texto extraído ({cvText.length} caracteres)
                                    </summary>
                                    <pre className="mt-3 max-h-48 overflow-auto text-xs text-slate-500 whitespace-pre-wrap leading-relaxed">{cvText}</pre>
                                </details>
                            )}

                            <h2 className="section-title mt-6">
                                <span className="material-symbols-outlined">account_circle</span>
                                Foto de Perfil (Opcional)
                            </h2>
                            <div className="glass-card p-4 flex flex-col sm:flex-row items-center gap-4">
                                {avatarDataUrl ? (
                                    <div className="relative h-16 w-16 rounded-full overflow-hidden border-2 border-indigo-500 flex-shrink-0">
                                        <img src={avatarDataUrl} alt="Avatar" className="object-cover w-full h-full" />
                                    </div>
                                ) : (
                                    <div className="h-16 w-16 rounded-full bg-slate-800 border-2 border-dashed border-slate-600 flex items-center justify-center flex-shrink-0">
                                        <span className="material-symbols-outlined text-slate-500">person</span>
                                    </div>
                                )}
                                <div className="flex-1 flex flex-wrap items-center gap-3">
                                    <label className="btn-secondary px-3 py-1.5 text-xs inline-flex items-center gap-2 cursor-pointer transition-colors hover:bg-slate-700 rounded-lg border border-slate-600">
                                        <span className="material-symbols-outlined text-sm">upload</span>
                                        Subir Foto
                                        <input 
                                            type="file" 
                                            accept="image/*" 
                                            className="hidden" 
                                            onChange={handleAvatarChange} 
                                        />
                                    </label>
                                    {(avatarDataUrl || !removeAvatar) && (
                                        <button 
                                            onClick={() => { setAvatarDataUrl(null); setRemoveAvatar(true); }}
                                            className="text-red-400 hover:text-red-300 text-xs transition-colors px-2 py-1"
                                        >
                                            Quitar foto del CV
                                        </button>
                                    )}
                                </div>
                            </div>
                        </div>

                        <div className="space-y-4">
                            <h2 className="section-title">
                                <span className="material-symbols-outlined">work</span>
                                Oferta de Trabajo
                            </h2>
                            <JobForm onSubmit={handleJobSubmit} isLoading={isAnalyzing} />
                        </div>
                    </div>

                    {!isApiKeyConfigured() && (
                        <div className="glass-card border-yellow-500/20 p-5 text-sm flex items-start gap-3">
                            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-yellow-500/10 flex-shrink-0">
                                <span className="material-symbols-outlined text-yellow-400 text-lg">info</span>
                            </div>
                            <div>
                                <p className="font-semibold text-yellow-300 text-sm">Análisis de IA no disponible</p>
                                <p className="text-slate-400 mt-1 text-xs leading-relaxed">Configura <code className="bg-slate-800 px-1.5 py-0.5 rounded text-indigo-300 font-mono text-[11px]">VITE_OLLAMA_API_KEY</code> en <code className="bg-slate-800 px-1.5 py-0.5 rounded text-indigo-300 font-mono text-[11px]">.env</code> para habilitar el análisis con Ollama Cloud.</p>
                            </div>
                        </div>
                    )}
                </div>
            )}

            {step === 'analyzing' && (
                <div className="flex flex-col items-center justify-center py-24 gap-6 animate-slide-up">
                    <div className="relative">
                        <div className="h-24 w-24 rounded-3xl bg-indigo-500/10 flex items-center justify-center animate-pulse-glow">
                            <span className="material-symbols-outlined text-5xl text-indigo-400 animate-pulse">search_insights</span>
                        </div>
                    </div>
                    <div className="text-center">
                        <p className="text-xl text-white font-bold mb-2">Analizando tu CV...</p>
                        <p className="text-slate-500 text-sm">
                            {isApiKeyConfigured() ? 'Matching por texto + análisis de IA en progreso' : 'Matching por texto en progreso'}
                        </p>
                    </div>
                    {/* Progress bar */}
                    <div className="w-48 h-1 bg-slate-800 rounded-full overflow-hidden">
                        <div className="h-full bg-gradient-to-r from-indigo-500 to-purple-500 rounded-full animate-[pulse_1.5s_ease-in-out_infinite]" style={{ width: '60%' }}></div>
                    </div>
                </div>
            )}

            {step === 'results' && matchResult && (
                <div className="space-y-6 animate-slide-up">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                            <span className="step-badge">2</span>
                            <div>
                                <span className="text-white font-semibold text-sm">Resultados del análisis</span>
                                <p className="text-xs text-slate-500">Revisa el match y genera tu CV adaptado</p>
                            </div>
                        </div>
                        <button
                            onClick={handleReset}
                            className="rounded-xl border border-slate-700/50 bg-slate-800/40 px-4 py-2.5 text-xs text-slate-400 hover:text-white hover:border-slate-600 transition-all duration-200 flex items-center gap-1.5"
                        >
                            <span className="material-symbols-outlined text-sm">refresh</span>
                            Nuevo análisis
                        </button>
                    </div>
                    {jobOffer && (
                        <div className="glass-card p-4 text-sm flex items-center gap-3">
                            <span className="material-symbols-outlined text-indigo-400">work</span>
                            <span className="text-slate-400">Analizando para: </span>
                            <span className="text-white font-semibold">{jobOffer.role}</span>
                            <span className="text-slate-600">@</span>
                            <span className="text-slate-300">{jobOffer.company}</span>
                        </div>
                    )}
                    <AnalysisDashboard
                        matchResult={matchResult}
                        aiAnalysis={aiAnalysis}
                        onGenerateCv={handleGenerateCv}
                        isGenerating={false}
                    />
                </div>
            )}

            {step === 'preview' && adaptedData && jobOffer && (
                <div className="space-y-6 animate-slide-up">
                    <div className="flex items-center gap-3">
                        <span className="step-badge">3</span>
                        <div>
                            <span className="text-white font-semibold text-sm">CV Adaptado</span>
                            <p className="text-xs text-slate-500">Tu CV optimizado para {jobOffer.role}</p>
                        </div>
                    </div>
                    <AdaptedCvPreview
                        data={adaptedData}
                        lang={cvLang}
                        jobRole={jobOffer.role}
                        onBack={handleBack}
                    />
                </div>
            )}
        </Layout>
    );
};

// Helper: extract skill-like tokens from CV text
function extractSkillsFromText(text: string): string[] {
    const knownSkills = [
        'TypeScript', 'JavaScript', 'React', 'Next.js', 'Tailwind CSS', 'Vite',
        'PostgreSQL', 'Supabase', 'Firebase', 'n8n', 'Flutter', 'C#',
        'MySQL', 'Python', 'Java', 'GOlang', 'Svelte', 'Tauri', 'Bootstrap',
        'PHP', 'Rust', 'Node.js', 'Express', 'Django', 'FastAPI',
        'Docker', 'Kubernetes', 'AWS', 'Azure', 'GCP',
        'Git', 'GitHub', 'CI/CD', 'REST API', 'GraphQL',
        'HTML', 'CSS', 'SQL', 'NoSQL', 'MongoDB',
        'Agile', 'Scrum', 'Kanban', 'Linux', 'Unity',
        'Android Studio', 'Swift', 'Kotlin', 'Webhooks',
    ];

    const textLower = text.toLowerCase();
    return knownSkills.filter(skill =>
        textLower.includes(skill.toLowerCase())
    );
}

// Helper: build a base ResumeData from CV text + job offer
function buildBaseResumeData(
    cvText: string, 
    jobOffer: JobOffer, 
    aiAnalysis: AIAnalysis | null, 
    lang: 'es' | 'en',
    avatarDataUrl: string | null,
    removeAvatar: boolean
): ResumeData {
    const isFerminCv = cvText.toLowerCase().includes('fermin chirinos');
    const baseData = lang === 'en' ? resumeDataEn : resumeDataEs;

    // Create a copy
    const data: ResumeData = {
        ...baseData,
        title: jobOffer.role,
        skills: {
            ...baseData.skills,
            strong: [...baseData.skills.strong],
            basic: [...baseData.skills.basic],
            languages: [...baseData.skills.languages]
        },
        experience: [...baseData.experience],
        education: [...baseData.education],
        training: [...baseData.training]
    };

    if (removeAvatar) {
        data.avatarUrl = '';
    } else if (avatarDataUrl) {
        data.avatarUrl = avatarDataUrl;
    }

    // For Fermin's own CV: we already have perfect data from i18n.tsx — use it directly
    // For generic CVs: if Ollama parsed the CV, use that data instead of the hardcoded fallback
    if (!isFerminCv && aiAnalysis?.parsedCV) {
        data.name = aiAnalysis.parsedCV.name || 'Candidate';
        data.about = aiAnalysis.parsedCV.about || '';
        data.experience = aiAnalysis.parsedCV.experience?.length ? aiAnalysis.parsedCV.experience : [];
        data.education = aiAnalysis.parsedCV.education?.length ? aiAnalysis.parsedCV.education : [];
        data.training = aiAnalysis.parsedCV.training?.length ? aiAnalysis.parsedCV.training : [];
        // Also extract skills from text for generic CVs
        const cvSkills = extractSkillsFromText(cvText);
        data.skills = {
            strong: cvSkills.slice(0, Math.ceil(cvSkills.length * 0.6)),
            basic: cvSkills.slice(Math.ceil(cvSkills.length * 0.6)),
            languages: baseData.skills.languages,
        };
    }

    return data;
}

export default App;