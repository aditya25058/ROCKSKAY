import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Briefcase, Building, Users } from 'lucide-react';

export const RecruiterWorkspace: React.FC = () => {
    const [activeTab, setActiveTab] = useState<'companies' | 'jobs' | 'applicants'>('jobs');

    return (
        <div className="max-w-7xl mx-auto space-y-8">
            {/* Recruiter Header */}
            <div className="bg-slate-900 rounded-[32px] p-8 text-white relative overflow-hidden">
                <div className="absolute top-0 right-0 w-96 h-96 bg-amber-500/20 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
                <div className="relative z-10">
                    <div className="flex items-center gap-3 mb-2">
                        <Briefcase className="w-8 h-8 text-amber-400" />
                        <h1 className="text-3xl font-black uppercase tracking-tight">Applicant Tracking System</h1>
                    </div>
                    <p className="text-slate-400 font-medium">Manage your architectural node placements and hiring pipelines</p>
                </div>
            </div>

            <div className="bg-white rounded-[32px] p-8 shadow-sm border border-slate-100 min-h-[500px] flex items-center justify-center text-center">
                <div className="max-w-md space-y-4">
                    <div className="w-20 h-20 bg-slate-50 text-slate-300 rounded-3xl mx-auto flex items-center justify-center">
                        <Users className="w-10 h-10" />
                    </div>
                    <h2 className="text-xl font-black uppercase tracking-widest text-slate-800">Recruiter Operations</h2>
                    <p className="text-sm font-medium text-slate-500">
                        This module is reserved for verified hiring architectures. Connect with a Platform Admin to provision your company profile and begin posting jobs.
                    </p>
                    <button className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white text-[10px] font-black uppercase tracking-widest rounded-xl transition-all shadow-lg hover:shadow-xl hover:-translate-y-1">
                        Request Provisioning
                    </button>
                </div>
            </div>
        </div>
    );
};
