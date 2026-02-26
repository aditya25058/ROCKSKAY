import React from 'react';
import { motion } from 'framer-motion';
import { ShieldCheck, CheckSquare, XCircle, Merge, CheckCircle } from 'lucide-react';

interface ExperienceEntry {
    title: string | null;
    company: string | null;
    startMonth: string | null;
    startYear: string | null;
    endMonth: string | null;
    endYear: string | null;
    description: string | null;
    isCurrentlyWorking: boolean;
}

interface EducationEntry {
    institution: string | null;
    degree: string | null;
    fieldOfStudy: string | null;
    startYear: string | null;
    endYear: string | null;
    description: string | null;
}

interface CustomSectionEntry {
    sectionTitle: string;
    items: string[];
}

interface AiParsedData {
    fullName: string | null;
    summary: string | null;
    skills: string[] | null;
    yearsOfExperience: number | null;
    recentJobTitles: string[] | null;
    domains: string[] | null;
    experience: ExperienceEntry[] | null;
    education: EducationEntry[] | null;
    customSections: CustomSectionEntry[] | null;
}

interface AiConsentModalProps {
    parsedData: AiParsedData;
    onClose: () => void;
    onAcceptAll: (data: AiParsedData) => void;
    onMergeMissing: (data: AiParsedData) => void;
}

export const AiConsentModal: React.FC<AiConsentModalProps> = ({ parsedData, onClose, onAcceptAll, onMergeMissing }) => {
    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
            <motion.div
                initial={{ opacity: 0, scale: 0.95, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                className="bg-white rounded-2xl shadow-2xl max-w-4xl w-full overflow-hidden border border-slate-200"
            >
                <div className="bg-indigo-600 px-6 py-4 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div className="bg-indigo-500/50 p-2 rounded-lg">
                            <ShieldCheck className="w-6 h-6 text-white" />
                        </div>
                        <div>
                            <h2 className="text-lg font-bold text-white leading-tight">Zero-Trust AI Sandbox</h2>
                            <p className="text-indigo-200 text-xs font-medium">Review extracted data before profile synchronization.</p>
                        </div>
                    </div>
                </div>

                <div className="p-6 md:p-8 overflow-y-auto max-h-[75vh] space-y-8">
                    <div className="space-y-6">
                        <Section title="Extracted Name" content={parsedData.fullName} />
                        <Section title="Extracted Summary" content={parsedData.summary} />

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <ListSection title="Identified Skills" items={parsedData.skills} />
                            <div className="bg-slate-50 border border-slate-100 rounded-xl p-4">
                                <h3 className="text-xs font-black text-slate-400 uppercase tracking-wider mb-2">Calculated Experience</h3>
                                <div className="text-2xl font-black text-slate-800">
                                    {parsedData.yearsOfExperience !== null ? `${parsedData.yearsOfExperience} Years` : 'Not Detected'}
                                </div>
                            </div>
                        </div>

                        <HistorySection
                            title="Career History"
                            items={parsedData.experience?.map(exp => ({
                                title: exp.title || "Unknown Role",
                                subtitle: exp.company || "Unknown Company",
                                period: `${exp.startMonth || ''} ${exp.startYear || ''} - ${exp.isCurrentlyWorking ? 'Present' : (exp.endYear || 'N/A')}`,
                                description: exp.description
                            }))}
                        />

                        <HistorySection
                            title="Academic History"
                            items={parsedData.education?.map(edu => ({
                                title: edu.degree || "Degree",
                                subtitle: edu.institution || "Institution",
                                period: `${edu.startYear || ''} - ${edu.endYear || 'N/A'}`,
                                description: edu.description
                            }))}
                        />

                        {parsedData.customSections && parsedData.customSections.length > 0 && (
                            <div className="space-y-6">
                                {parsedData.customSections.map((section, idx) => (
                                    <div key={idx}>
                                        <ListSection title={section.sectionTitle} items={section.items} />
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>

                <div className="px-6 py-4 border-t border-slate-100 bg-slate-50 flex flex-col sm:flex-row gap-3 justify-end items-center">
                    <button
                        onClick={onClose}
                        className="w-full sm:w-auto px-5 py-2.5 text-slate-600 font-semibold text-sm hover:bg-slate-200 rounded-lg transition-colors flex items-center justify-center gap-2"
                    >
                        <XCircle className="w-4 h-4" /> Reject Suggestions
                    </button>
                    <button
                        onClick={() => onMergeMissing(parsedData)}
                        className="w-full sm:w-auto px-5 py-2.5 bg-blue-100 hover:bg-blue-200 text-blue-700 font-bold text-sm rounded-lg transition-colors border border-blue-200 flex items-center justify-center gap-2"
                    >
                        <Merge className="w-4 h-4" /> Merge Missing Fields
                    </button>
                    <button
                        onClick={() => onAcceptAll(parsedData)}
                        className="w-full sm:w-auto px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-sm rounded-lg transition-colors shadow-lg shadow-indigo-200 flex items-center justify-center gap-2"
                    >
                        <CheckCircle className="w-4 h-4" /> Accept Full Sync
                    </button>
                </div>
            </motion.div>
        </div>
    );
};

const Section = ({ title, content }: { title: string, content: string | null }) => (
    <div className="bg-slate-50 border border-slate-100 rounded-xl p-4">
        <h3 className="text-xs font-black text-slate-400 uppercase tracking-wider mb-2">{title}</h3>
        <p className="text-sm text-slate-800 leading-relaxed">
            {content || <span className="text-slate-400 italic">Not available in document</span>}
        </p>
    </div>
);

const ListSection = ({ title, items }: { title: string, items: string[] | null }) => (
    <div className="bg-slate-50 border border-slate-100 rounded-xl p-4">
        <h3 className="text-xs font-black text-slate-400 uppercase tracking-wider mb-3">{title}</h3>
        <div className="flex flex-wrap gap-2">
            {items && items.length > 0 ? (
                items.map((item, idx) => (
                    <span key={idx} className="px-2.5 py-1 bg-white border border-slate-200 text-slate-700 text-xs font-semibold rounded-md shadow-sm">
                        {item}
                    </span>
                ))
            ) : (
                <span className="text-slate-400 italic text-sm">None detected</span>
            )}
        </div>
    </div>
);

const HistorySection = ({ title, items }: { title: string, items?: any[] }) => (
    <div className="space-y-4">
        <h3 className="text-[11px] font-black text-slate-400 uppercase tracking-[0.2em]">{title}</h3>
        <div className="space-y-3">
            {items && items.length > 0 ? (
                items.map((item, idx) => {
                    // Normalize fields for UI display
                    const displayTitle = item.title || item.institution || "Untitled Entry";
                    const displaySubtitle = item.company || (item.degree ? `${item.degree} ${item.fieldOfStudy ? `in ${item.fieldOfStudy}` : ''}` : "");
                    const displayPeriod = item.period || (item.startYear ? `${item.startMonth || ''} ${item.startYear} - ${item.isCurrentlyWorking ? 'Present' : (item.endYear || 'Present')}` : "");

                    return (
                        <div key={idx} className="bg-white border border-slate-100 rounded-xl p-4 shadow-sm">
                            <div className="flex justify-between items-start mb-1">
                                <h4 className="text-sm font-bold text-slate-900">{displayTitle}</h4>
                                <span className="text-[10px] font-bold text-blue-600 bg-blue-50 px-2 py-0.5 rounded uppercase tracking-wider">{displayPeriod}</span>
                            </div>
                            <p className="text-xs font-semibold text-slate-500 mb-2">{displaySubtitle}</p>
                            {item.description && <p className="text-[11px] text-slate-500 italic leading-relaxed line-clamp-2">{item.description}</p>}
                        </div>
                    );
                })
            ) : (
                <div className="bg-slate-50 border border-dashed border-slate-200 rounded-xl p-4 flex items-center justify-center">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">No entries identified</span>
                </div>
            )}
        </div>
    </div>
);
