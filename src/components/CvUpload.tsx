import React, { useCallback, useState } from 'react';

interface CvUploadProps {
    onFileSelect: (file: File) => void;
    selectedFile: File | null;
    isProcessing: boolean;
}

const CvUpload: React.FC<CvUploadProps> = ({ onFileSelect, selectedFile, isProcessing }) => {
    const [isDragging, setIsDragging] = useState(false);

    const handleDrop = useCallback((e: React.DragEvent) => {
        e.preventDefault();
        setIsDragging(false);
        const file = e.dataTransfer.files[0];
        if (file && file.type === 'application/pdf') {
            onFileSelect(file);
        }
    }, [onFileSelect]);

    const handleChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            onFileSelect(file);
        }
    }, [onFileSelect]);

    return (
        <div
            onDrop={handleDrop}
            onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
            onDragLeave={() => setIsDragging(false)}
            className={`relative flex flex-col items-center justify-center rounded-xl border-2 border-dashed p-10 transition-all duration-300 cursor-pointer ${
                selectedFile
                    ? 'border-green-500/40 bg-green-500/5'
                    : isDragging
                        ? 'border-indigo-400 bg-indigo-500/10 scale-[1.02]'
                        : 'border-slate-600/50 bg-slate-800/30 hover:border-indigo-500/50 hover:bg-slate-800/50'
            }`}
        >
            <input
                type="file"
                accept="application/pdf"
                onChange={handleChange}
                disabled={isProcessing}
                className="absolute inset-0 cursor-pointer opacity-0"
            />

            {/* Icon */}
            <div className={`flex h-16 w-16 items-center justify-center rounded-2xl mb-4 transition-all duration-300 ${
                selectedFile
                    ? 'bg-green-500/10'
                    : 'bg-indigo-500/10'
            }`}>
                <span className={`material-symbols-outlined text-4xl ${
                    selectedFile ? 'text-green-400' : 'text-indigo-400'
                }`}>
                    {selectedFile ? 'task' : 'upload_file'}
                </span>
            </div>

            {selectedFile ? (
                <div className="text-center">
                    <p className="text-green-400 font-semibold text-sm">{selectedFile.name}</p>
                    <p className="text-xs text-slate-500 mt-1">
                        {(selectedFile.size / 1024).toFixed(1)} KB &mdash; Click para cambiar
                    </p>
                </div>
            ) : (
                <div className="text-center">
                    <p className="text-slate-300 font-medium text-sm">Arrastra tu CV en PDF aquí</p>
                    <p className="text-xs text-slate-500 mt-1">o click para seleccionar archivo</p>
                </div>
            )}

            {isProcessing && (
                <div className="mt-4 flex items-center gap-2 text-xs text-indigo-400 bg-indigo-500/10 px-4 py-2 rounded-full">
                    <span className="material-symbols-outlined animate-spin text-sm">progress_activity</span>
                    Extrayendo texto del PDF...
                </div>
            )}
        </div>
    );
};

export default CvUpload;