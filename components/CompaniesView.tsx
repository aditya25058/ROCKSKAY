import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { companyApi } from '../api';
import { Company } from '../types';
import { Logo } from '../constants';
import { BrandIcon } from './BrandIcon';

interface CompaniesViewProps {
    onCompanyClick: (id: number) => void;
}

export const CompaniesView: React.FC<CompaniesViewProps> = ({ onCompanyClick }) => {
    const [companies, setCompanies] = useState<Company[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');

    const fetchCompanies = async () => {
        setLoading(true);
        try {
            const response = await companyApi.getAll();
            setCompanies(Array.isArray(response.data) ? response.data : []);
        } catch (err) {
            console.error("Failed to fetch companies:", err);
            setCompanies([]);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchCompanies();
    }, []);

    const filteredCompanies = (Array.isArray(companies) ? companies : []).filter(company =>
        company.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        company.industry?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        company.location?.toLowerCase().includes(searchQuery.toLowerCase())
    );

    return (
        <div className="flex-1 flex flex-col h-full bg-transparent relative z-10">
            {/* Architectural Search Integration */}
            <div className="p-8 lg:p-12 pb-4">
                <div className="max-w-5xl mx-auto relative group">
                    <div className="absolute inset-y-0 left-6 flex items-center pointer-events-none">
                        <svg className="w-5 h-5 text-slate-400 group-focus-within:text-blue-600 transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                        </svg>
                    </div>
                    <input
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="DISCOVER INSTITUTIONAL HUBS BY NAME, INDUSTRY, OR GEOGRAPHY..."
                        className="w-full h-20 pl-16 pr-44 bg-white/50 backdrop-blur-xl border border-white/20 rounded-[32px] focus:bg-white focus:border-blue-500/30 focus:ring-8 focus:ring-blue-500/5 transition-all outline-none font-black text-[11px] placeholder:text-slate-400 placeholder:tracking-[0.2em]"
                    />
                </div>
            </div>

            <div className="flex-1 max-w-7xl mx-auto w-full p-8 lg:p-12 overflow-y-auto custom-scrollbar">
                <div className="mb-12 space-y-2">
                    <h2 className="text-3xl font-black text-architect-obsidian uppercase tracking-tight">Institutional Ecosystem</h2>
                    <p className="text-slate-400 font-bold uppercase tracking-[0.4em] text-[10px]">Navigating the architectures of global professional leaders</p>
                </div>

                <AnimatePresence mode="wait">
                    {loading ? (
                        <motion.div
                            key="loading"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-8"
                        >
                            {[1, 2, 3, 4, 5, 6, 7, 8].map(i => (
                                <div key={i} className="h-80 glass-card animate-pulse opacity-50" />
                            ))}
                        </motion.div>
                    ) : filteredCompanies.length > 0 ? (
                        <motion.div
                            key="grid"
                            initial={{ opacity: 0, y: 30 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-8"
                        >
                            {filteredCompanies.map((company, i) => (
                                <motion.div
                                    key={company.id}
                                    initial={{ opacity: 0, scale: 0.9 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    transition={{ delay: i * 0.04 }}
                                    whileHover={{ y: -10 }}
                                    className="glass-card overflow-hidden group border-white/20 shadow-xl shadow-blue-900/5 cursor-pointer h-full flex flex-col"
                                    onClick={() => onCompanyClick(company.id)}
                                >
                                    <div className="h-28 bg-slate-900 relative">
                                        <img
                                            src={company.bannerUrl || "https://images.unsplash.com/photo-1614850523296-d8c1af93d400?auto=format&fit=crop&w=500&q=80"}
                                            className="w-full h-full object-cover opacity-50 group-hover:scale-110 transition-transform duration-1000"
                                            alt=""
                                        />
                                        <div className="absolute inset-0 bg-gradient-to-t from-slate-900/60 to-transparent" />
                                    </div>
                                    <div className="px-8 pb-8 relative flex-1 flex flex-col">
                                        <div className="absolute -top-10 left-8">
                                            <BrandIcon src={company.logoUrl} fallbackName={company.name || 'Company'} size={80} />
                                        </div>
                                        <div className="pt-14 space-y-2">
                                            <h3 className="text-[14px] font-black text-architect-obsidian uppercase tracking-tight group-hover:text-blue-600 transition-colors truncate">
                                                {company.name}
                                            </h3>
                                            <p className="text-[9px] text-slate-400 font-black uppercase tracking-widest truncate">
                                                {company.industry}
                                            </p>
                                        </div>
                                        <div className="mt-4 text-[11px] text-slate-500 font-medium line-clamp-2 italic mb-auto leading-relaxed">
                                            {company.description}
                                        </div>
                                        <div className="mt-8 pt-6 border-t border-slate-100/50 flex flex-col gap-4">
                                            <div className="flex items-center justify-between text-[10px] text-slate-400 font-black uppercase tracking-tight">
                                                <span className="flex items-center gap-1.5">
                                                    <svg className="w-3.5 h-3.5 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" strokeWidth="3" /></svg>
                                                    {company.location}
                                                </span>
                                                <span className="bg-slate-900/5 px-2 py-0.5 rounded-full">{company.employeeCount} Experts</span>
                                            </div>
                                            <button
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    onCompanyClick(company.id);
                                                }}
                                                className="w-full py-4 bg-slate-900 text-white text-[9px] font-black uppercase tracking-[0.3em] rounded-2xl hover:bg-blue-600 transition-all shadow-xl shadow-slate-900/10"
                                            >
                                                Vist Hub
                                            </button>
                                        </div>
                                    </div>
                                </motion.div>
                            ))}
                        </motion.div>
                    ) : (
                        <motion.div
                            initial={{ opacity: 0, scale: 0.98 }}
                            animate={{ opacity: 1, scale: 1 }}
                            className="glass-card p-24 text-center border-dashed border-slate-200"
                        >
                            <div className="w-20 h-20 bg-slate-50 rounded-[24px] flex items-center justify-center mx-auto mb-8">
                                <Logo size={35} hideText className="opacity-10" />
                            </div>
                            <p className="text-slate-400 font-black uppercase tracking-[0.4em] text-[11px] mb-8">No professional architectures matches your search</p>
                            <button onClick={() => setSearchQuery('')} className="px-10 py-4 bg-slate-900 text-white font-black uppercase tracking-[0.3em] text-[9px] rounded-2xl hover:bg-blue-600 transition-all shadow-xl shadow-slate-900/10">
                                Reset Flux
                            </button>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>
        </div>
    );
};
