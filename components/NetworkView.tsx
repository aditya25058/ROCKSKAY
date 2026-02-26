import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { profileApi, connectionApi } from '../api';
import { UserProfile } from '../types';
import { Logo } from '../constants';

interface NetworkViewProps {
    onUserClick: (id: number) => void;
}

type TabType = 'discover' | 'invitations' | 'connections';

export const NetworkView: React.FC<NetworkViewProps> = ({ onUserClick }) => {
    const [profiles, setProfiles] = useState<UserProfile[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');
    const [activeTab, setActiveTab] = useState<TabType>('discover');

    const fetchProfiles = async () => {
        setLoading(true);
        try {
            let response;
            if (activeTab === 'discover') {
                response = searchQuery
                    ? await profileApi.search(searchQuery)
                    : await connectionApi.getSuggestions();
            } else if (activeTab === 'invitations') {
                response = await connectionApi.getPending();
            } else {
                response = await connectionApi.getMyNetwork();
            }
            setProfiles(response.data);
        } catch (err) {
            console.error("Failed to fetch profiles:", err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchProfiles();
    }, [activeTab]);

    const handleSearch = (e: React.FormEvent) => {
        e.preventDefault();
        fetchProfiles();
    };

    const handleConnect = async (userId: number) => {
        try {
            await connectionApi.sendRequest(userId);
            // Optimization: Remove from discover list or update locally
            setProfiles(prev => prev.filter(p => (p as any).id !== userId));
        } catch (err) {
            console.error("Failed to connect:", err);
        }
    };

    const handleAccept = async (requestId: number) => {
        try {
            await connectionApi.acceptRequest(requestId);
            // Refresh list
            fetchProfiles();
        } catch (err) {
            console.error("Failed to accept request:", err);
        }
    };

    return (
        <div className="flex-1 flex flex-col h-full bg-transparent relative z-10">
            {/* Architectural Search Integration */}
            <div className="p-8 lg:p-12 pb-4">
                <form onSubmit={handleSearch} className="max-w-5xl mx-auto relative group">
                    <div className="absolute inset-y-0 left-6 flex items-center pointer-events-none">
                        <svg className="w-5 h-5 text-slate-400 group-focus-within:text-blue-600 transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                        </svg>
                    </div>
                    <input
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="SEARCH ARCHITECTURAL NODES BY NAME, TITLE, OR INDUSTRY..."
                        className="w-full h-20 pl-16 pr-44 bg-white/50 backdrop-blur-xl border border-white/20 rounded-[32px] focus:bg-white focus:border-blue-500/30 focus:ring-8 focus:ring-blue-500/5 transition-all outline-none font-black text-[11px] placeholder:text-slate-400 placeholder:tracking-[0.2em]"
                    />
                    <button type="submit" className="absolute right-3 top-3 bottom-3 px-10 bg-slate-900 text-white font-black uppercase tracking-[0.3em] text-[9px] rounded-[24px] hover:bg-blue-600 transition-all shadow-xl shadow-slate-900/10">
                        Calibrate Search
                    </button>
                </form>
            </div>

            <div className="flex-1 max-w-7xl mx-auto w-full p-8 lg:p-12 overflow-y-auto custom-scrollbar">
                <div className="flex flex-col md:flex-row items-start md:items-end justify-between gap-8 mb-12">
                    <div className="space-y-2">
                        <h2 className="text-3xl font-black text-architect-obsidian uppercase tracking-tight">Professional Graph</h2>
                        <p className="text-slate-400 font-bold uppercase tracking-[0.4em] text-[9px]">Expanding your architectural influence across nodes</p>
                    </div>

                    <div className="flex bg-slate-900/5 p-1.5 rounded-[24px] border border-white/20 backdrop-blur-md">
                        {[
                            { id: 'discover', label: 'Grow' },
                            { id: 'invitations', label: 'Invitations' },
                            { id: 'connections', label: 'Network' }
                        ].map(tab => (
                            <button
                                key={tab.id}
                                onClick={() => setActiveTab(tab.id as TabType)}
                                className={`px-8 py-3.5 rounded-[18px] text-[10px] font-black uppercase tracking-widest transition-all relative ${activeTab === tab.id ? 'bg-white text-architect-obsidian shadow-xl shadow-slate-900/5' : 'text-slate-400 hover:text-slate-600'}`}
                            >
                                {tab.label}
                                {tab.id === 'invitations' && profiles.length > 0 && activeTab !== 'invitations' && (
                                    <span className="absolute top-2 right-2 w-2 h-2 bg-blue-600 rounded-full animate-pulse border-2 border-white" />
                                )}
                            </button>
                        ))}
                    </div>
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
                    ) : profiles.length > 0 ? (
                        <motion.div
                            key="grid"
                            initial={{ opacity: 0, y: 30 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-8"
                        >
                            {profiles.map((profile, i) => (
                                <motion.div
                                    key={profile.email}
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: i * 0.04 }}
                                    className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm hover:shadow-md transition-shadow group cursor-pointer relative"
                                    onClick={() => onUserClick(profile.id)}
                                >
                                    <div className="h-14 bg-slate-100 relative">
                                        <img
                                            src={profile.bannerUrl || "https://images.unsplash.com/photo-1579546929518-9e396f3cc809?q=80&w=2070"}
                                            className="w-full h-full object-cover"
                                            alt=""
                                        />
                                    </div>
                                    <div className="px-4 pb-4 pt-10 relative">
                                        <div className="absolute -top-8 left-1/2 -translate-x-1/2">
                                            <div className="w-20 h-20 rounded-full bg-white p-0.5 shadow-sm overflow-hidden">
                                                <img
                                                    src={profile.profilePic || "https://api.dicebear.com/7.x/avataaars/svg?seed=" + profile.fullName}
                                                    className="w-full h-full object-cover rounded-full"
                                                    alt=""
                                                />
                                            </div>
                                        </div>
                                        <div className="text-center space-y-1">
                                            <h3 className="text-[16px] font-semibold text-slate-900 group-hover:underline truncate px-2">
                                                {profile.fullName}
                                            </h3>
                                            <p className="text-[14px] text-slate-500 line-clamp-2 leading-tight px-1 min-h-[40px]">
                                                {profile.title || "Professional Architect"}
                                            </p>
                                        </div>
                                        <div className="mt-4 space-y-3">
                                            <div className="flex items-center justify-center gap-1.5 text-[12px] text-slate-500">
                                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" /></svg>
                                                {profile.currentOrg || "Independent Architect"}
                                            </div>

                                            {profile.mutualConnectionsCount !== undefined && profile.mutualConnectionsCount > 0 && (
                                                <div className="flex items-center justify-center gap-1.5 text-[11px] text-blue-600 font-medium mt-1">
                                                    <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 24 24"><path d="M16 11c1.66 0 2.99-1.34 2.99-3S17.66 5 16 5s-3 1.34-3 3 1.34 3 3 3zm-8 0c1.66 0 2.99-1.34 2.99-3S9.66 5 8 5s-3 1.34-3 3 1.34 3 3 3zm0 2c-2.33 0-7 1.17-7 3.5V19h14v-2.5c0-2.33-4.67-3.5-7-3.5zm8 0c-.29 0-.61.02-.95.05 1.14.85 1.95 2.06 1.95 3.45V19h4v-2.5c0-2.33-4.67-3.5-7-3.5z" /></svg>
                                                    {profile.mutualConnectionsCount} mutual connections
                                                </div>
                                            )}

                                            {activeTab === 'invitations' ? (
                                                <button
                                                    onClick={(e) => { e.stopPropagation(); handleAccept(parseInt(profile.status)); }}
                                                    className="w-full py-1.5 bg-blue-600 text-white text-[14px] font-semibold rounded-full hover:bg-blue-700 transition-colors"
                                                >
                                                    Accept
                                                </button>
                                            ) : activeTab === 'discover' ? (
                                                <button
                                                    onClick={(e) => { e.stopPropagation(); handleConnect((profile as any).id); }}
                                                    className="w-full py-1.5 border border-blue-600 text-blue-600 text-[14px] font-semibold rounded-full hover:bg-blue-50 transition-colors"
                                                >
                                                    Connect
                                                </button>
                                            ) : (
                                                <button className="w-full py-1.5 bg-slate-100 text-slate-500 text-[14px] font-semibold rounded-full cursor-default">
                                                    Connected
                                                </button>
                                            )}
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
                            <p className="text-slate-400 font-black uppercase tracking-[0.4em] text-[11px] mb-8">
                                {activeTab === 'invitations' ? "No pending invitations at this hour" : "No professionals discovered in this radius"}
                            </p>
                            <button onClick={() => { setSearchQuery(''); fetchProfiles(); }} className="px-10 py-4 bg-slate-900 text-white font-black uppercase tracking-[0.3em] text-[9px] rounded-2xl hover:bg-blue-600 transition-all shadow-xl shadow-slate-900/10">
                                Refresh Feed
                            </button>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>
        </div>
    );
};
