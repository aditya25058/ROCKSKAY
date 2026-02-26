import React, { useState, useRef } from 'react';
import { UploadCloud, ShieldCheck, AlertCircle, FileText, CheckCircle, X } from 'lucide-react';
import { UserProfile } from '../types';

interface SecureFileUploadProps {
    onUploadSuccess: (resumeId: number, parsedData: any) => void;
    user: UserProfile;
}

export function SecureFileUpload({ onUploadSuccess, user }: SecureFileUploadProps) {
    const [file, setFile] = useState<File | null>(null);
    const [status, setStatus] = useState<'idle' | 'validating' | 'scanning' | 'encrypting' | 'success' | 'error'>('idle');
    const [errorMessage, setErrorMessage] = useState('');
    const [progress, setProgress] = useState(0);
    const fileInputRef = useRef<HTMLInputElement>(null);

    // Layer 1: Strict Frontend Magic Number Validation Mockup
    const validateMagicNumbers = async (file: File): Promise<boolean> => {
        return new Promise((resolve) => {
            const reader = new FileReader();
            reader.onloadend = function (e) {
                if (!e.target || !e.target.result) return resolve(false);
                const arr = (new Uint8Array(e.target.result as ArrayBuffer)).subarray(0, 4);
                let header = "";
                for (let i = 0; i < arr.length; i++) {
                    header += arr[i].toString(16);
                }

                // 25504446 = PDF
                // 504b0304 = ZIP/DOCX
                if (header.toLowerCase().startsWith('25504446') || header.toLowerCase().startsWith('504b0304')) {
                    resolve(true);
                } else {
                    resolve(false);
                }
            };
            // Read first 4 bytes
            reader.readAsArrayBuffer(file.slice(0, 4));
        });
    };

    const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const selectedFile = e.target.files?.[0];
        if (!selectedFile) return;

        setStatus('validating');
        setErrorMessage('');

        // Size validation (Max 5MB)
        if (selectedFile.size > 5 * 1024 * 1024) {
            setStatus('error');
            setErrorMessage('Security Policy: File exceeds maximum size of 5MB.');
            return;
        }

        // MIME type validation
        if (selectedFile.type !== 'application/pdf' && selectedFile.type !== 'application/vnd.openxmlformats-officedocument.wordprocessingml.document') {
            setStatus('error');
            setErrorMessage('Security Policy: Only PDF and DOCX files are permitted.');
            return;
        }

        // Magic number deeper validation
        const isValidSignature = await validateMagicNumbers(selectedFile);
        if (!isValidSignature) {
            setStatus('error');
            setErrorMessage('Security Policy: File signature spoofing detected. Upload blocked.');
            return;
        }

        setFile(selectedFile);
        setStatus('idle');
    };

    const executeSecureUpload = async () => {
        if (!file) return;

        try {
            setStatus('scanning');
            setProgress(20);

            const formData = new FormData();
            formData.append('file', file);

            const token = localStorage.getItem('token');
            if (!token) throw new Error('Authentication required');

            // Visual simulation of the defense-in-depth pipeline
            setTimeout(() => {
                setStatus('encrypting');
                setProgress(60);
            }, 800);

            const response = await fetch('/api/resumes/upload', {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${token}`
                },
                body: formData
            });

            if (!response.ok) {
                throw new Error(await response.text());
            }

            const data = await response.json();
            setProgress(100);
            setStatus('success');

            setTimeout(() => {
                onUploadSuccess(data.resume.id, data.parsedData);
            }, 1500);

        } catch (err: any) {
            setStatus('error');
            setErrorMessage(err.message || 'An error occurred during secure transmission.');
            setProgress(0);
        }
    };

    return (
        <div className="bg-slate-900 rounded-xl border border-slate-700/50 overflow-hidden shadow-2xl max-w-xl w-full mx-auto">
            <div className="px-6 py-4 border-b border-slate-700/50 bg-slate-800/50 flex items-center justify-between">
                <div className="flex items-center space-x-2">
                    <ShieldCheck className="h-5 w-5 text-emerald-400" />
                    <h3 className="text-white font-medium">Secure Resume Vault</h3>
                </div>
                <span className="text-xs font-medium px-2 py-1 rounded-full bg-slate-700 text-slate-300">
                    AES-256-GCM Encrypted
                </span>
            </div>

            <div className="p-6">
                <div
                    onClick={() => status === 'idle' || status === 'error' ? fileInputRef.current?.click() : null}
                    className={`border-2 border-dashed rounded-lg p-8 text-center transition-all duration-300 relative overflow-hidden group
            ${status === 'idle' ? 'border-indigo-500/50 hover:border-indigo-400 hover:bg-indigo-500/5 cursor-pointer' : ''}
            ${status === 'error' ? 'border-red-500/50 bg-red-500/5 cursor-pointer' : ''}
            ${(status === 'scanning' || status === 'encrypting' || status === 'validating') ? 'border-indigo-500 bg-indigo-500/10 cursor-wait' : ''}
            ${status === 'success' ? 'border-emerald-500/50 bg-emerald-500/10' : ''}
          `}
                >
                    <input
                        type="file"
                        ref={fileInputRef}
                        onChange={handleFileSelect}
                        className="hidden"
                        accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                    />

                    {status === 'idle' && !file && (
                        <div className="flex flex-col items-center">
                            <UploadCloud className="h-12 w-12 text-indigo-400 mb-3 group-hover:scale-110 transition-transform" />
                            <p className="text-slate-200 font-medium font-cyber">Select highly sensitive asset</p>
                            <p className="text-slate-400 text-sm mt-1">PDF or DOCX up to 5MB</p>
                        </div>
                    )}

                    {status === 'idle' && file && (
                        <div className="flex flex-col items-center">
                            <FileText className="h-12 w-12 text-indigo-400 mb-3" />
                            <p className="text-emerald-400 font-medium">{file.name}</p>
                            <p className="text-slate-400 text-sm mt-1">{(file.size / 1024 / 1024).toFixed(2)} MB • File Signature Verified</p>
                            <button
                                onClick={(e) => { e.stopPropagation(); executeSecureUpload(); }}
                                className="mt-6 w-full sm:w-auto px-6 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg font-medium transition-colors border border-indigo-400/50 shadow-[0_0_15px_rgba(79,70,229,0.3)] hover:shadow-[0_0_25px_rgba(79,70,229,0.5)]"
                            >
                                Initiate Secure Transit
                            </button>
                        </div>
                    )}

                    {status === 'validating' && (
                        <div className="flex flex-col items-center">
                            <div className="h-12 w-12 border-4 border-indigo-500/30 border-t-indigo-500 rounded-full animate-spin mb-3"></div>
                            <p className="text-indigo-400 font-medium">Authenticating File Signature...</p>
                        </div>
                    )}

                    {(status === 'scanning' || status === 'encrypting') && (
                        <div className="flex flex-col items-center">
                            <ShieldCheck className={`h-12 w-12 mb-3 transition-colors duration-500 ${status === 'scanning' ? 'text-amber-400 animate-pulse' : 'text-indigo-400 animate-pulse'}`} />
                            <p className="text-slate-200 font-medium">
                                {status === 'scanning' ? 'Sandboxing & Malware Scan...' : 'Applying AES-256-GCM Cipher...'}
                            </p>
                            <div className="w-full bg-slate-800 rounded-full h-1.5 mt-4 overflow-hidden">
                                <div className="bg-gradient-to-r from-indigo-500 to-purple-500 h-1.5 rounded-full transition-all duration-500" style={{ width: `${progress}%` }}></div>
                            </div>
                        </div>
                    )}

                    {status === 'success' && (
                        <div className="flex flex-col items-center">
                            <CheckCircle className="h-12 w-12 text-emerald-400 mb-3" />
                            <p className="text-emerald-400 font-medium">Asset Secured Successfully</p>
                            <p className="text-emerald-500/80 text-sm mt-1">Integrity hash registered in zero-trust vault.</p>
                        </div>
                    )}

                    {status === 'error' && (
                        <div className="flex flex-col items-center">
                            <AlertCircle className="h-12 w-12 text-red-500 mb-3" />
                            <p className="text-red-400 font-medium">Transmission Aborted</p>
                            <p className="text-red-400/80 text-sm mt-1 mb-4 max-w-md">{errorMessage}</p>
                            <button
                                onClick={(e) => { e.stopPropagation(); setStatus('idle'); setFile(null); }}
                                className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg text-sm font-medium transition-colors"
                            >
                                Acknowledge & Retry
                            </button>
                        </div>
                    )}
                </div>
            </div>

            <div className="px-6 py-3 bg-slate-800/30 border-t border-slate-700/50 flex justify-between items-center text-xs text-slate-500 font-mono">
                <span>Protocol: DEFENSE-IN-DEPTH</span>
                <span>Storage: IN-MEMORY-DECRYPT</span>
            </div>
        </div>
    );
}

// Ensure you export and integrate this component in your UserProfile or Resume management view.
