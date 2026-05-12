import React, { useState } from 'react';
import type { JobOffer } from '../types';
import { extractSkillsFromDescription, isApiKeyConfigured } from '../services/ollamaService';

interface JobFormProps {
    onSubmit: (jobOffer: JobOffer) => void;
    isLoading: boolean;
}

const inputClass = "w-full rounded-xl border border-slate-700/80 bg-slate-800/60 px-4 py-3 text-sm text-white placeholder-slate-500 transition-all duration-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none";

const JobForm: React.FC<JobFormProps> = ({ onSubmit, isLoading }) => {
    const [company, setCompany] = useState('');
    const [role, setRole] = useState('');
    const [description, setDescription] = useState('');
    const [skillInput, setSkillInput] = useState('');
    const [requiredSkills, setRequiredSkills] = useState<string[]>([]);
    const [requiredLanguages, setRequiredLanguages] = useState<string[]>([]);
    const [isExtractingSkills, setIsExtractingSkills] = useState(false);
    const [skillExtractError, setSkillExtractError] = useState<string | null>(null);

    const addSkill = () => {
        const trimmed = skillInput.trim();
        if (trimmed && !requiredSkills.includes(trimmed)) {
            setRequiredSkills([...requiredSkills, trimmed]);
            setSkillInput('');
        }
    };

    const removeSkill = (skill: string) => {
        setRequiredSkills(requiredSkills.filter(s => s !== skill));
    };

    const addLanguage = (lang: string) => {
        if (!requiredLanguages.includes(lang)) {
            setRequiredLanguages([...requiredLanguages, lang]);
        }
    };

    const removeLanguage = (lang: string) => {
        setRequiredLanguages(requiredLanguages.filter(l => l !== lang));
    };

    const handleExtractSkills = async () => {
        if (!role.trim() || !description.trim()) return;
        setIsExtractingSkills(true);
        setSkillExtractError(null);

        try {
            const skills = await extractSkillsFromDescription(role, description);
            // Add only skills not already present
            const newSkills = skills.filter((s: string) => !requiredSkills.includes(s));
            setRequiredSkills([...requiredSkills, ...newSkills]);
        } catch (err) {
            console.error('Skill extraction failed:', err);
            setSkillExtractError('No se pudieron extraer las habilidades. Verifica tu API key.');
        } finally {
            setIsExtractingSkills(false);
        }
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!company.trim() || !role.trim() || requiredSkills.length === 0) return;
        onSubmit({ company, role, description, requiredSkills, requiredLanguages });
    };

    const canExtractSkills = role.trim() && description.trim() && isApiKeyConfigured() && !isExtractingSkills;
    const commonLanguages = ['Español', 'Inglés', 'Portugués', 'Francés', 'Alemán', 'Italiano', 'Chino', 'Japonés'];

    return (
        <form onSubmit={handleSubmit} className="space-y-5">
            {/* Company & Role row */}
            <div className="grid gap-4 sm:grid-cols-2">
                <div>
                    <label className="block text-xs font-medium text-slate-400 mb-1.5 uppercase tracking-wider">Empresa *</label>
                    <input
                        type="text"
                        value={company}
                        onChange={e => setCompany(e.target.value)}
                        placeholder="Nombre de la empresa"
                        className={inputClass}
                        required
                    />
                </div>
                <div>
                    <label className="block text-xs font-medium text-slate-400 mb-1.5 uppercase tracking-wider">Rol / Puesto *</label>
                    <input
                        type="text"
                        value={role}
                        onChange={e => setRole(e.target.value)}
                        placeholder="Ej: Desarrollador Frontend Senior"
                        className={inputClass}
                        required
                    />
                </div>
            </div>

            {/* Description */}
            <div>
                <label className="block text-xs font-medium text-slate-400 mb-1.5 uppercase tracking-wider">Descripción del puesto</label>
                <textarea
                    value={description}
                    onChange={e => setDescription(e.target.value)}
                    placeholder="Pega aquí la descripción completa de la oferta de trabajo..."
                    rows={4}
                    className={`${inputClass} resize-none`}
                />
            </div>

            {/* Skills */}
            <div>
                <div className="flex items-center justify-between mb-2">
                    <label className="block text-xs font-medium text-slate-400 uppercase tracking-wider">Habilidades requeridas *</label>
                    {isApiKeyConfigured() && (
                        <button
                            type="button"
                            onClick={handleExtractSkills}
                            disabled={!canExtractSkills}
                            className="flex items-center gap-1.5 rounded-lg bg-purple-500/15 border border-purple-500/30 px-3 py-1.5 text-[11px] text-purple-300 font-medium hover:bg-purple-500/25 transition-all duration-200 disabled:opacity-40 disabled:cursor-not-allowed"
                            title={!description.trim() ? 'Escribe una descripción del puesto primero' : 'Extraer habilidades de la descripción con IA'}
                        >
                            <span className="material-symbols-outlined text-sm">{isExtractingSkills ? 'progress_activity' : 'auto_awesome'}</span>
                            {isExtractingSkills ? 'Extrayendo...' : 'Extraer con IA'}
                        </button>
                    )}
                </div>
                <div className="flex gap-2">
                    <input
                        type="text"
                        value={skillInput}
                        onChange={e => setSkillInput(e.target.value)}
                        onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); addSkill(); } }}
                        placeholder="Ej: React, TypeScript, SQL..."
                        className={`flex-1 ${inputClass}`}
                    />
                    <button
                        type="button"
                        onClick={addSkill}
                        className="rounded-xl bg-indigo-500/20 border border-indigo-500/30 px-5 py-3 text-sm text-indigo-300 font-medium hover:bg-indigo-500/30 transition-all duration-200"
                    >
                        <span className="material-symbols-outlined text-lg">add</span>
                    </button>
                </div>
                {skillExtractError && (
                    <p className="mt-2 text-xs text-red-400">{skillExtractError}</p>
                )}
                {requiredSkills.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-2">
                        {requiredSkills.map(skill => (
                            <span key={skill} className="skill-tag inline-flex items-center gap-1.5 rounded-lg bg-indigo-500/10 border border-indigo-500/20 px-3 py-1.5 text-xs text-indigo-300 font-medium">
                                {skill}
                                <button type="button" onClick={() => removeSkill(skill)} className="text-indigo-400/60 hover:text-white transition-colors ml-0.5">
                                    <span className="material-symbols-outlined text-sm">close</span>
                                </button>
                            </span>
                        ))}
                    </div>
                )}
                {!isApiKeyConfigured() && (
                    <p className="mt-2 text-xs text-slate-500 flex items-center gap-1">
                        <span className="material-symbols-outlined text-sm">info</span>
                        Configura la API key de Ollama para extraer habilidades automáticamente desde la descripción
                    </p>
                )}
            </div>

            {/* Languages */}
            <div>
                <label className="block text-xs font-medium text-slate-400 mb-1.5 uppercase tracking-wider">Idiomas requeridos</label>
                <div className="flex flex-wrap gap-2">
                    {commonLanguages.map(lang => (
                        <button
                            key={lang}
                            type="button"
                            onClick={() => requiredLanguages.includes(lang) ? removeLanguage(lang) : addLanguage(lang)}
                            className={`rounded-lg px-3.5 py-2 text-xs font-medium transition-all duration-200 ${
                                requiredLanguages.includes(lang)
                                    ? 'bg-indigo-500/20 border border-indigo-500/40 text-indigo-300 shadow-[0_0_12px_rgba(99,102,241,0.15)]'
                                    : 'bg-slate-800/60 border border-slate-700/50 text-slate-500 hover:text-slate-300 hover:border-slate-600'
                            }`}
                        >
                            {lang}
                        </button>
                    ))}
                </div>
            </div>

            {/* Submit */}
            <button
                type="submit"
                disabled={isLoading || !company.trim() || !role.trim() || requiredSkills.length === 0}
                className="btn-primary w-full flex items-center justify-center gap-2.5 text-sm"
            >
                {isLoading ? (
                    <>
                        <span className="material-symbols-outlined animate-spin text-lg">progress_activity</span>
                        Analizando...
                    </>
                ) : (
                    <>
                        <span className="material-symbols-outlined text-lg">search_insights</span>
                        Analizar Match
                    </>
                )}
            </button>
        </form>
    );
};

export default JobForm;