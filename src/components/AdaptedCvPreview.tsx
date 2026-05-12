import React, { useState } from 'react';
import type { ResumeData } from '../types';
import CvPdfDocument from './CvPdfDocument';
import { pdf } from '@react-pdf/renderer';
import QRCode from 'qrcode';
import type { Lang } from '../i18n';

interface AdaptedCvPreviewProps {
    data: ResumeData;
    lang: Lang;
    jobRole: string;
    onBack: () => void;
}

const AdaptedCvPreview: React.FC<AdaptedCvPreviewProps> = ({ data, lang, jobRole, onBack }) => {
    const [isGenerating, setIsGenerating] = useState(false);

    const handleDownload = async () => {
        setIsGenerating(true);
        try {
            const qrDataUrl = await QRCode.toDataURL('https://fermincv.onrender.com', {
                width: 224,
                margin: 1,
                color: { dark: '#1e293b', light: '#ffffff' },
            });

            const doc = <CvPdfDocument data={data} qrDataUrl={qrDataUrl} lang={lang} />;
            const blob = await pdf(doc).toBlob();
            const url = URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.href = url;
            link.download = `CV_${data.name.replace(' ', '_')}_${jobRole.replace(/\s+/g, '_')}.pdf`;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            URL.revokeObjectURL(url);
        } catch (err) {
            console.error('PDF generation failed:', err);
        } finally {
            setIsGenerating(false);
        }
    };

    const allSkills = [...data.skills.strong, ...data.skills.basic];

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <h2 className="text-xl font-bold text-white flex items-center gap-2">
                    <span className="material-symbols-outlined text-[#1172d4]">picture_as_pdf</span>
                    CV Adaptado &mdash; {jobRole}
                </h2>
                <button
                    onClick={onBack}
                    className="rounded-lg border border-slate-600 px-4 py-2 text-sm text-slate-300 hover:bg-slate-700 transition-colors"
                >
                    Volver al análisis
                </button>
            </div>

            {/* Preview summary */}
            <div className="rounded-xl bg-slate-800/80 p-6">
                <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                        <p className="text-xs text-slate-400 uppercase tracking-wider mb-1">Nombre</p>
                        <p className="text-white font-semibold">{data.name}</p>
                    </div>
                    <div>
                        <p className="text-xs text-slate-400 uppercase tracking-wider mb-1">Título adaptado</p>
                        <p className="text-[#1172d4] font-semibold">{data.title}</p>
                    </div>
                    {data.about && (
                        <div className="sm:col-span-2">
                            <p className="text-xs text-slate-400 uppercase tracking-wider mb-1">Resumen adaptado</p>
                            <p className="text-slate-300 text-sm leading-relaxed">{data.about}</p>
                        </div>
                    )}
                </div>
            </div>

            {/* Skills preview */}
            <div className="rounded-xl bg-slate-800/80 p-6">
                <p className="text-xs text-slate-400 uppercase tracking-wider mb-3">Skills ordenados por relevancia</p>
                <div className="flex flex-wrap gap-2">
                    {data.skills.strong.map((skill, i) => (
                        <span key={i} className={`rounded-md px-3 py-1.5 text-sm font-medium ${
                            i < 5 ? 'bg-[#1172d4]/20 text-[#1172d4] border border-[#1172d4]/40' : 'bg-slate-700 text-slate-300'
                        }`}>
                            {skill}
                        </span>
                    ))}
                </div>
            </div>

            {/* Experience preview */}
            <div className="rounded-xl bg-slate-800/80 p-6">
                <p className="text-xs text-slate-400 uppercase tracking-wider mb-3">Experiencia (ordenada por relevancia)</p>
                <div className="space-y-4">
                    {data.experience.map((exp, i) => (
                        <div key={i} className={`border-l-2 pl-4 ${i < 2 ? 'border-[#1172d4]' : 'border-slate-600'}`}>
                            <p className="text-white font-medium">{exp.title}</p>
                            <p className="text-sm text-slate-400">{exp.company} | {exp.period}</p>
                        </div>
                    ))}
                </div>
            </div>

            {/* Download button */}
            <button
                onClick={handleDownload}
                disabled={isGenerating}
                className="w-full rounded-lg bg-green-600 py-3.5 text-white font-semibold transition-all hover:bg-green-700 hover:scale-[1.02] disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100 flex items-center justify-center gap-2"
            >
                {isGenerating ? (
                    <>
                        <span className="material-symbols-outlined animate-spin">progress_activity</span>
                        Generando PDF...
                    </>
                ) : (
                    <>
                        <span className="material-symbols-outlined">download</span>
                        Descargar CV Adaptado (PDF)
                    </>
                )}
            </button>
        </div>
    );
};

export default AdaptedCvPreview;