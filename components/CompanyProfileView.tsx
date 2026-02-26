import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Company, Job } from '../types';
import { companyApi } from '../api';
import { ProfileCover } from './ProfileCover';
import { BrandIcon } from './BrandIcon';

interface CompanyProfileViewProps {
    companyId: number;
    onBack: () => void;
}

export const CompanyProfileView: React.FC<CompanyProfileViewProps> = ({ companyId, onBack }) => {
    const [company, setCompany] = useState<Company | null>(null);
    const [jobs, setJobs] = useState<Job[]>([]);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState<'about' | 'jobs'>('about');

    useEffect(() => {
        const fetchCompanyData = async () => {
            try {
                const [companyRes, jobsRes] = await Promise.all([
                    companyApi.getById(companyId),
                    companyApi.getJobs(companyId)
                ]);
                setCompany(companyRes.data);
                setJobs(jobsRes.data);
            } catch (err) {
                console.error("Failed to fetch company details:", err);
            } finally {
                setLoading(false);
            }
        };
        fetchCompanyData();
    }, [companyId]);

    if (loading) {
        return (
            <div className="flex items-center justify-center p-20">
                <div className="w-12 h-12 border-4 border-blue-600/20 border-t-blue-600 rounded-full animate-spin" />
            </div>
        );
    }

    if (!company) {
        return (
            <div className="p-10 text-center">
                <h2 className="text-xl font-bold text-slate-800">Company Not Found</h2>
                <button onClick={onBack} className="mt-4 text-blue-600 font-bold uppercase text-xs">Go Back</button>
            </div>
        );
    }

    return (
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex-1 max-w-5xl mx-auto w-full py-8 space-y-3"
        >
            {/* Header Card */}
            <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm">
                <ProfileCover
                    bannerUrl={company.bannerUrl}
                    profilePic={company.logoUrl}
                    name={company.name}
                    isCompany
                />

                <div className="px-6 md:px-12 pb-8 pt-6">
                    <div className="flex flex-col md:flex-row justify-between gap-6">
                        <div className="space-y-1 flex-1">
                            <h1 className="text-2xl font-semibold text-slate-900">{company.name}</h1>
                            <p className="text-[16px] text-slate-900 leading-tight">{company.industry}</p>
                            <div className="flex flex-wrap items-center gap-1 mt-2 text-[14px] text-slate-500">
                                <span>{company.location}</span>
                                <span className="mx-1">•</span>
                                <span>{company.employeeCount} employees</span>
                            </div>

                            <div className="flex flex-wrap gap-2 mt-6">
                                <button className="px-6 py-1.5 bg-blue-600 text-white rounded-full font-semibold text-[16px] hover:bg-blue-700 transition-colors flex items-center gap-2">
                                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M12 4v16m8-8H4" strokeWidth="2.5" /></svg>
                                    Follow
                                </button>
                                <a
                                    href={company.website}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="px-6 py-1.5 border border-blue-600 text-blue-600 rounded-full font-semibold text-[16px] hover:bg-blue-50 transition-colors flex items-center gap-2"
                                >
                                    Visit website
                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" strokeWidth="2.5" /></svg>
                                </a>
                                <button className="px-4 py-1.5 border border-slate-500 text-slate-600 rounded-full font-semibold text-[16px] hover:bg-slate-50 transition-colors">
                                    More
                                </button>
                            </div>
                        </div>
                    </div>

                    <div className="flex gap-8 mt-8 border-b border-slate-200">
                        <button
                            onClick={() => setActiveTab('about')}
                            className={`pb-3 text-[14px] font-semibold transition-all relative ${activeTab === 'about' ? 'text-slate-900' : 'text-slate-500 hover:text-slate-700'}`}
                        >
                            About
                            {activeTab === 'about' && <motion.div layoutId="company-tab" className="absolute bottom-0 left-0 right-0 h-[2px] bg-blue-600" />}
                        </button>
                        <button
                            onClick={() => setActiveTab('jobs')}
                            className={`pb-3 text-[14px] font-semibold transition-all relative ${activeTab === 'jobs' ? 'text-slate-900' : 'text-slate-500 hover:text-slate-700'}`}
                        >
                            Jobs
                            <span className="ml-1 text-slate-400 font-normal">({jobs.length})</span>
                            {activeTab === 'jobs' && <motion.div layoutId="company-tab" className="absolute bottom-0 left-0 right-0 h-[2px] bg-blue-600" />}
                        </button>
                    </div>
                </div>
            </div>

            <AnimatePresence mode="wait">
                {activeTab === 'about' ? (
                    <motion.div
                        key="about-view"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="bg-white rounded-xl border border-slate-200 p-6 space-y-6 shadow-sm"
                    >
                        <div>
                            <h2 className="text-xl font-semibold text-slate-900 mb-4">Overview</h2>
                            <p className="text-slate-900 text-[14px] leading-relaxed max-w-3xl">
                                {company.description}
                            </p>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-6 border-t border-slate-100">
                            <div>
                                <h4 className="text-[14px] font-semibold text-slate-500 mb-1">Website</h4>
                                <a href={company.website || '#'} className="text-[14px] text-blue-600 font-semibold hover:underline" target="_blank" rel="noreferrer">
                                    {company.website?.replace('https://', '').replace('http://', '') || 'No website provided'}
                                </a>
                            </div>
                            <div>
                                <h4 className="text-[14px] font-semibold text-slate-500 mb-1">Industry</h4>
                                <p className="text-[14px] text-slate-900">{company.industry}</p>
                            </div>
                            <div>
                                <h4 className="text-[14px] font-semibold text-slate-500 mb-1">Company size</h4>
                                <p className="text-[14px] text-slate-900">{company.employeeCount} employees</p>
                            </div>
                            <div>
                                <h4 className="text-[14px] font-semibold text-slate-500 mb-1">Headquarters</h4>
                                <p className="text-[14px] text-slate-900">{company.location}</p>
                            </div>
                            <div>
                                <h4 className="text-[14px] font-semibold text-slate-500 mb-1">Founded</h4>
                                <p className="text-[14px] text-slate-900">{company.foundedYear}</p>
                            </div>
                        </div>
                    </motion.div>
                ) : (
                    <motion.div
                        key="jobs-view"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm"
                    >
                        <div className="p-6 border-b border-slate-100">
                            <h2 className="text-xl font-semibold text-slate-900">Recently posted jobs</h2>
                        </div>
                        <div className="divide-y divide-slate-100">
                            {jobs.length > 0 ? (
                                jobs.map((job) => (
                                    <div
                                        key={job.id}
                                        className="p-6 hover:bg-slate-50 transition-colors cursor-pointer group"
                                    >
                                        <div className="flex gap-4">
                                            <BrandIcon src={company.logoUrl} fallbackName={company.name} size={48} category="company" />
                                            <div className="flex-1 space-y-1">
                                                <h3 className="text-[16px] font-semibold text-blue-600 group-hover:underline">{job.title}</h3>
                                                <p className="text-[14px] text-slate-900">{company.name}</p>
                                                <p className="text-[14px] text-slate-500">{job.location} (Remote)</p>
                                                <div className="flex items-center gap-2 mt-2">
                                                    <span className="text-[12px] text-emerald-600 font-semibold">{job.salary}</span>
                                                    <span className="text-[12px] text-slate-400">•</span>
                                                    <span className="text-[12px] text-slate-400">1 week ago</span>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                ))
                            ) : (
                                <div className="p-20 text-center text-slate-400 italic">
                                    No open positions at this time.
                                </div>
                            )}
                        </div>
                        {jobs.length > 0 && (
                            <button className="w-full py-3 text-center text-blue-600 font-semibold hover:bg-slate-50 border-t border-slate-100 transition-colors">
                                Show all {jobs.length} jobs →
                            </button>
                        )}
                    </motion.div>
                )}
            </AnimatePresence>
        </motion.div>
    );
};
