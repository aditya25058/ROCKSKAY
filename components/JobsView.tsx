import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { jobApi } from '../api';
import { Logo } from '../constants';
import { Job, SynergyMatch } from '../types';
import { BrandIcon } from './BrandIcon';

interface JobsViewProps {
  onCompanyClick?: (id: number) => void;
}

export const JobsView: React.FC<JobsViewProps> = ({ onCompanyClick }) => {
  const [jobs, setJobs] = useState<SynergyMatch[]>([]);
  const [selectedMatch, setSelectedMatch] = useState<SynergyMatch | null>(null);
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [locationQuery, setLocationQuery] = useState('');
  const [error, setError] = useState<string | null>(null);

  const fetchJobs = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await jobApi.getRecommendations(searchQuery, locationQuery);
      console.log("Job recommendations raw response:", response.data);

      let jobData: SynergyMatch[] = [];
      if (Array.isArray(response.data)) {
        jobData = response.data;
      } else if (response.data && Array.isArray(response.data.data)) {
        jobData = response.data.data;
      } else {
        console.warn("Unexpected job data structure:", response.data);
      }

      setJobs(jobData);
      if (jobData.length > 0) setSelectedMatch(jobData[0]);
    } catch (err: any) {
      console.error("Error fetching jobs:", err);
      setError(err.response?.data?.message || err.message || "Failed to fetch job recommendations");
      setJobs([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchJobs();
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    fetchJobs();
  };

  const handleInteraction = async (jobId: string, type: string) => {
    try {
      await jobApi.logInteraction(jobId, type);
      if (type === 'DISLIKE') {
        setJobs(prev => prev.filter(m => m.job.id !== jobId));
        if (selectedMatch?.job.id === jobId) setSelectedMatch(null);
      }
      // Re-fetch recommendations to show updated ordering
      fetchJobs();
    } catch (err) {
      console.error(`Error logging ${type} interaction:`, err);
    }
  };

  return (
    <div className="flex-1 flex flex-col h-full bg-transparent relative z-10">
      {/* Top Search Architecture */}
      <div className="p-8 lg:p-12 pb-4">
        <form onSubmit={handleSearch} className="max-w-7xl mx-auto flex gap-6">
          <div className="flex-[2] relative group">
            <div className="absolute inset-y-0 left-6 flex items-center pointer-events-none">
              <svg className="w-5 h-5 text-slate-400 group-focus-within:text-blue-600 transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
            </div>
            <input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="SEARCH OPPORTUNITIES BY TITLE, SKILL, OR INSTITUTION..."
              className="w-full h-20 pl-16 pr-6 bg-white/50 backdrop-blur-xl border border-white/20 rounded-[32px] focus:bg-white focus:border-blue-500/30 focus:ring-8 focus:ring-blue-500/5 transition-all outline-none font-black text-[11px] placeholder:text-slate-400 placeholder:tracking-[0.2em]"
            />
          </div>
          <div className="flex-1 relative group">
            <div className="absolute inset-y-0 left-6 flex items-center pointer-events-none">
              <svg className="w-5 h-5 text-slate-400 group-focus-within:text-blue-600 transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" /></svg>
            </div>
            <input
              value={locationQuery}
              onChange={(e) => setLocationQuery(e.target.value)}
              placeholder="GLOBAL GEOGRAPHY..."
              className="w-full h-20 pl-16 pr-6 bg-white/50 backdrop-blur-xl border border-white/20 rounded-[32px] focus:bg-white focus:border-blue-500/30 focus:ring-8 focus:ring-blue-500/5 transition-all outline-none font-black text-[11px] placeholder:text-slate-400 placeholder:tracking-[0.2em]"
            />
          </div>
          <button type="submit" className="px-12 bg-slate-900 text-white font-black uppercase tracking-[0.3em] text-[9px] rounded-[32px] hover:bg-blue-600 transition-all shadow-xl shadow-slate-900/10">
            Calibrate Feed
          </button>
        </form>
      </div>

      {/* Main Content: Split View Architecture */}
      <div className="flex-1 max-w-7xl mx-auto w-full flex gap-10 p-8 lg:p-12 overflow-hidden">
        {/* Left Column: Opportunity Feed */}
        <div className="w-[38%] overflow-y-auto custom-scrollbar pr-4 space-y-6">
          <div className="mb-6">
            <h2 className="text-[10px] font-black text-architect-emerald uppercase tracking-[0.4em] mb-2">Curated Opportunities</h2>
            <div className="h-0.5 w-12 bg-architect-emerald/30 rounded-full" />
          </div>

          <AnimatePresence mode="popLayout text-blue-600">
            {error && (
              <div className="p-4 bg-red-50 text-red-600 rounded-xl text-xs font-bold uppercase tracking-widest border border-red-100">
                {error}
              </div>
            )}
            {loading ? (
              [1, 2, 3, 4].map(i => <div key={i} className="h-40 glass-card animate-pulse opacity-50" />)
            ) : Array.isArray(jobs) && jobs.length > 0 ? (
              jobs.map((match) => (
                <motion.div
                  layout
                  initial={{ opacity: 0, x: -30 }}
                  animate={{ opacity: 1, x: 0 }}
                  key={match.job.id}
                  onClick={() => setSelectedMatch(match)}
                  className={`p-8 glass-card cursor-pointer transition-all border shadow-lg group relative overflow-hidden ${selectedMatch?.job.id === match.job.id ? 'border-blue-500/50 bg-white shadow-blue-500/10' : 'border-white/20 hover:border-white/40 shadow-blue-900/5'}`}
                >
                  {/* Synergy Match Badge */}
                  {match.finalScore > 0 && (
                    <div className="absolute top-0 right-0 bg-blue-600 text-white text-[9px] font-black uppercase tracking-widest px-3 py-1 rounded-bl-xl shadow-md">
                      {match.finalScore}% Match
                    </div>
                  )}

                  <div className="flex gap-6">
                    <div className="shrink-0 group-hover:scale-105 transition-transform">
                      <BrandIcon src={match.companyLogo || match.job.companyLogo} fallbackName={match.job.company || 'Job'} size={64} category="company" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="text-[14px] font-black text-architect-obsidian uppercase tracking-tight truncate leading-tight group-hover:text-blue-600 transition-colors">{match.job.title}</h3>
                      <p
                        onClick={(e) => {
                          e.stopPropagation();
                          if (match.job.companyId && onCompanyClick) onCompanyClick(match.job.companyId);
                        }}
                        className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mt-2 truncate hover:text-blue-600 transition-colors"
                      >
                        {match.job.company}
                      </p>
                      <div className="mt-6 flex flex-wrap gap-x-6 gap-y-2">
                        <div className="flex items-center gap-1.5 text-[9px] text-slate-400 font-black uppercase tracking-tighter">
                          <svg className="w-3.5 h-3.5 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" /></svg>
                          {match.job.location}
                        </div>
                        <div className="text-[9px] font-black text-architect-emerald uppercase tracking-[0.2em]">{match.job.salary}</div>
                      </div>
                    </div>
                  </div>
                </motion.div>
              ))
            ) : !loading && (
              <div className="glass-card p-20 text-center border-dashed border-slate-200">
                <p className="text-slate-400 font-black uppercase tracking-widest text-[9px]">No nodes detected</p>
              </div>
            )}
          </AnimatePresence>
        </div>

        {/* Right Column: Architectural Detail Hub */}
        <div className="flex-1 glass-card border-white/20 shadow-2xl shadow-blue-900/5 overflow-hidden flex flex-col bg-white/20 backdrop-blur-3xl">
          <AnimatePresence mode="wait">
            {selectedMatch ? (
              <motion.div
                key={selectedMatch.job.id}
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 1.02 }}
                className="flex-1 flex flex-col overflow-hidden"
              >
                {/* Header Canvas */}
                <div className="p-12 border-b border-white/20 space-y-10 shrink-0 relative overflow-hidden">
                  <div className="absolute top-0 right-0 p-12 opacity-5 pointer-events-none">
                    <Logo size={200} hideText />
                  </div>

                  <div className="flex justify-between items-start relative z-10">
                    <div className="flex gap-10 items-center">
                      <div className="shrink-0 shadow-2xl ring-8 ring-slate-900/5">
                        <BrandIcon src={selectedMatch.companyLogo || selectedMatch.job.companyLogo} fallbackName={selectedMatch.job.company || 'Job'} size={96} category="company" />
                      </div>
                      <div className="space-y-3">
                        <h2 className="text-3xl font-black text-architect-obsidian uppercase tracking-tight leading-none">{selectedMatch.job.title}</h2>
                        <div className="flex items-center gap-4 text-slate-500 font-bold uppercase tracking-[0.2em] text-[11px]">
                          <span
                            onClick={() => selectedMatch.job.companyId && onCompanyClick?.(selectedMatch.job.companyId)}
                            className="hover:text-blue-600 transition-colors cursor-pointer"
                          >
                            {selectedMatch.job.company}
                          </span>
                          <span className="w-1 h-1 bg-slate-300 rounded-full" />
                          <span>{selectedMatch.job.location}</span>
                        </div>
                        <div className="flex items-center gap-3">
                          <span className="flex items-center gap-1.5 px-3 py-1 bg-emerald-50 text-emerald-600 rounded-full text-[9px] font-black uppercase tracking-widest">
                            <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse" />
                            Status: Live
                          </span>
                          <span className="text-[9px] text-slate-400 font-black uppercase tracking-widest">Posted 2h ago • 48 Applicants</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="flex gap-4 relative z-10">
                    <button
                      onClick={() => handleInteraction(selectedMatch.job.id, 'APPLIED')}
                      className="px-12 py-5 bg-blue-600 text-white font-black uppercase tracking-[0.3em] text-[10px] rounded-2xl hover:bg-blue-700 transition-all shadow-xl shadow-blue-500/20 active:scale-95"
                    >
                      Initialize Application
                    </button>
                    {selectedMatch.job.companyId && (
                      <button
                        onClick={() => onCompanyClick?.(selectedMatch.job.companyId!)}
                        className="px-12 py-5 bg-slate-900 text-white font-black uppercase tracking-[0.3em] text-[10px] rounded-2xl hover:bg-slate-800 transition-all shadow-xl shadow-slate-900/10 active:scale-95"
                      >
                        Institutional Profile
                      </button>
                    )}
                    <button
                      onClick={() => handleInteraction(selectedMatch.job.id, 'LIKE')}
                      className="p-5 border-2 border-slate-100 text-slate-400 hover:text-blue-600 hover:border-blue-600 rounded-2xl transition-all active:scale-95"
                    >
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z" /></svg>
                    </button>
                    <button
                      onClick={() => handleInteraction(selectedMatch.job.id, 'DISLIKE')}
                      className="p-5 border-2 border-slate-100 text-slate-400 hover:text-red-500 hover:border-red-500 rounded-2xl transition-all active:scale-95"
                    >
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M6 18L18 6M6 6l12 12" /></svg>
                    </button>
                  </div>
                </div>

                <div className="flex-1 overflow-y-auto custom-scrollbar p-12 space-y-16">

                  {/* AI Synergy Explainability Section */}
                  {selectedMatch.finalScore > 0 && (
                    <section className="space-y-6 bg-slate-50 p-6 rounded-2xl border border-blue-100">
                      <div className="flex items-center gap-4">
                        <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center">
                          <svg className="w-4 h-4 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" /></svg>
                        </div>
                        <h3 className="text-[12px] font-black uppercase tracking-[0.2em] text-blue-900">AI Synergy Explanation</h3>
                        <div className="flex-1" />
                        <span className="text-[10px] font-bold text-blue-500 bg-white px-3 py-1 rounded-full border border-blue-100">Deterministic Match</span>
                      </div>
                      <div className="grid grid-cols-3 gap-4">
                        <div className="bg-white p-4 rounded-xl border border-slate-100 shadow-sm">
                          <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1">Skill Alignment</p>
                          <p className="text-xl font-black text-slate-800">{selectedMatch.explanation?.skillOverlap || 0}/50</p>
                        </div>
                        <div className="bg-white p-4 rounded-xl border border-slate-100 shadow-sm">
                          <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1">Experience Baseline</p>
                          <p className="text-xl font-black text-slate-800">{selectedMatch.explanation?.experienceMatch || 0}/30</p>
                        </div>
                        <div className="bg-white p-4 rounded-xl border border-slate-100 shadow-sm">
                          <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1">Context Similarity</p>
                          <p className="text-xl font-black text-slate-800">{selectedMatch.explanation?.contextScore || 0}/20</p>
                        </div>
                      </div>
                    </section>
                  )}

                  <section className="space-y-6">
                    <div className="flex items-center gap-6">
                      <h3 className="text-[11px] font-black uppercase tracking-[0.5em] text-architect-obsidian">Opportunity Narrative</h3>
                      <div className="h-px flex-1 bg-gradient-to-r from-slate-100 to-transparent" />
                    </div>
                    <div className="text-slate-600 text-[14px] leading-[1.8] whitespace-pre-line font-medium italic opacity-80 decoration-blue-500/10">
                      {selectedMatch.job.description || "No architectural narrative provided for this node."}
                    </div>
                  </section>

                  <section className="space-y-8">
                    <div className="flex items-center gap-6">
                      <h3 className="text-[11px] font-black uppercase tracking-[0.5em] text-architect-obsidian">Institutional Core</h3>
                      <div className="h-px flex-1 bg-gradient-to-r from-slate-100 to-transparent" />
                    </div>
                    <div className="flex items-center gap-8 p-10 bg-slate-900/5 rounded-[40px] border border-white/40 backdrop-blur-xl group hover:bg-white/50 transition-all duration-700">
                      <div className="shrink-0 shadow-2xl ring-8 ring-white/50 group-hover:scale-110 transition-transform">
                        <BrandIcon src={selectedMatch.companyLogo || selectedMatch.job.companyLogo} fallbackName={selectedMatch.job.company || 'Job'} size={96} category="company" />
                      </div>
                      <div className="space-y-2">
                        <h4
                          onClick={() => selectedMatch.job.companyId && onCompanyClick?.(selectedMatch.job.companyId)}
                          className="font-black text-architect-obsidian uppercase text-lg tracking-tight hover:text-blue-600 transition-colors cursor-pointer"
                        >
                          {selectedMatch.job.company}
                        </h4>
                        <p className="text-[10px] text-slate-500 font-black uppercase tracking-[0.2em]">Institutional Global Leader • 10,001+ Principal Architects</p>
                        <button
                          onClick={() => selectedMatch.job.companyId && onCompanyClick?.(selectedMatch.job.companyId)}
                          className="text-[9px] font-black text-blue-600 uppercase tracking-widest mt-4 hover:underline"
                        >
                          Request Company Connection
                        </button>
                      </div>
                    </div>
                  </section>
                </div>
              </motion.div>
            ) : (
              <div className="flex-1 flex flex-col items-center justify-center p-24 text-center space-y-8">
                <div className="relative">
                  <Logo hideText size={180} className="opacity-[0.03] grayscale" />
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="w-24 h-24 bg-slate-50 rounded-full flex items-center justify-center animate-pulse">
                      <svg className="w-10 h-10 text-slate-200" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
                    </div>
                  </div>
                </div>
                <div className="space-y-3">
                  <h2 className="text-2xl font-black text-architect-obsidian uppercase tracking-[0.4em]">Calibrating Opportunities</h2>
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em] max-w-xs mx-auto">Select a professional node on the left to reveal the architectural narrative</p>
                </div>
              </div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
};
