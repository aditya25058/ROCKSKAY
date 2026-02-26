import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { UserProfile } from '../types';
import { publicApi, connectionApi, companyApi, analyticsApi, profileApi } from '../api';
import { ProfileCover } from './ProfileCover';
import { Logo } from '../constants';
import { BrandIcon } from './BrandIcon';

interface UserProfileViewProps {
    userId: number;
    onBack: () => void;
    onCompanyClick?: (id: number) => void;
}

export const UserProfileView: React.FC<UserProfileViewProps> = ({ userId, onBack, onCompanyClick }) => {
    const [profile, setProfile] = useState<UserProfile | null>(null);
    const [loading, setLoading] = useState(true);
    const [showFullBio, setShowFullBio] = useState(false);
    const [mutualConnections, setMutualConnections] = useState<UserProfile[]>([]);
    const [viewCount, setViewCount] = useState<number>(0);
    const [currentUser, setCurrentUser] = useState<UserProfile | null>(null);

    const fetchProfile = async () => {
        setLoading(true);
        try {
            const [profileRes, currentRes] = await Promise.all([
                publicApi.getProfile(userId),
                profileApi.getProfile()
            ]);

            setProfile(profileRes.data);
            setCurrentUser(currentRes.data);

            // Fetch extra social data if it's not our own profile
            if (currentRes.data.id !== userId) {
                const [mutualRes, _] = await Promise.all([
                    connectionApi.getMutualConnections(userId),
                    analyticsApi.recordView(userId)
                ]);
                setMutualConnections(mutualRes.data);
            } else {
                // If own profile, fetch view count
                const countRes = await analyticsApi.getViewCount();
                setViewCount(countRes.data);
            }
        } catch (err) {
            console.error("Failed to fetch profile data:", err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchProfile();
    }, [userId]);

    const handleConnect = async () => {
        try {
            await connectionApi.sendRequest(userId);
            fetchProfile(); // Refresh to show pending status
        } catch (err) {
            console.error("Failed to send connection request:", err);
        }
    };

    const handleCompanyNavigationByName = async (name: string) => {
        if (!onCompanyClick) return;
        try {
            const response = await companyApi.lookupByName(name);
            if (response.data) {
                onCompanyClick(response.data);
            }
        } catch (err: any) {
            if (err.response?.status === 404) {
                console.warn(`Company "${name}" not found in institutional records.`);
            } else {
                console.error(`Error looking up company "${name}":`, err);
            }
        }
    };



    if (loading) {
        return (
            <div className="flex items-center justify-center p-20">
                <div className="w-12 h-12 border-4 border-blue-600/20 border-t-blue-600 rounded-full animate-spin" />
            </div>
        );
    }

    if (!profile) {
        return (
            <div className="p-10 text-center">
                <h2 className="text-xl font-bold text-slate-800">Profile Not Found</h2>
                <button onClick={onBack} className="mt-4 text-blue-600 font-bold uppercase text-xs">Go Back</button>
            </div>
        );
    }


    const parseInstitutionalData = (data: any[]) => {
        if (!data || !Array.isArray(data) || data.length === 0) return [];
        try {
            let current = data;
            // Recursively unwrap if the DB array contains a single JSON string of an array
            while (current.length > 0 && typeof current[0] === 'string' && (current[0].startsWith('[') || current[0].startsWith('"{'))) {
                current = JSON.parse(current[0]);
            }
            return current;
        } catch (e) {
            console.error("Failed to parse institutional data:", e);
        }
        return [];
    };

    const experiences = parseInstitutionalData(profile.experience || []);
    const education = parseInstitutionalData(profile.education || []);
    const customSections = parseInstitutionalData(profile.customSections || []);

    return (
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex-1 max-w-5xl mx-auto w-full py-8 space-y-3"
        >
            {/* Header Card */}
            <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm">
                <ProfileCover
                    bannerUrl={profile.bannerUrl}
                    profilePic={profile.profilePic}
                    name={profile.fullName}
                />

                <div className="px-6 md:px-12 pb-8 pt-6">
                    <div className="flex flex-col md:flex-row justify-between gap-6">
                        <div className="space-y-1 flex-1">
                            <div className="flex items-center gap-2">
                                <h1 className="text-2xl font-semibold text-slate-900">{profile.fullName}</h1>
                                {profile.status === 'HIRING' && (
                                    <span className="text-[9px] font-black uppercase tracking-widest text-blue-600 bg-blue-50 px-2 py-0.5 rounded-md">Hiring</span>
                                )}
                            </div>
                            <p className="text-[16px] text-slate-900 leading-tight">{profile.title || "Professional Architect"}</p>
                            <div className="flex flex-wrap items-center gap-1 mt-2 text-[14px] text-slate-500">
                                <span>{profile.city}, {profile.country}</span>
                                <span className="mx-1">•</span>
                                <button className="text-blue-600 font-semibold hover:underline">Contact info</button>
                            </div>
                            <div className="mt-2">
                                <button className="text-blue-600 font-semibold text-[14px] hover:underline">
                                    Network Node Verified
                                </button>
                            </div>

                            <div className="flex flex-wrap gap-2 mt-4">
                                {profile.connectionStatus === 'ACCEPTED' ? (
                                    <button className="px-4 py-1.5 bg-slate-100 text-slate-600 rounded-full font-semibold text-[16px] flex items-center gap-2">
                                        <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z" /></svg>
                                        Connected
                                    </button>
                                ) : profile.connectionStatus === 'PENDING' ? (
                                    <button className="px-4 py-1.5 bg-slate-50 text-slate-400 rounded-full font-semibold text-[16px] border border-slate-200">
                                        Pending Request
                                    </button>
                                ) : currentUser?.id !== userId && (
                                    <button
                                        onClick={handleConnect}
                                        className="px-4 py-1.5 bg-blue-600 text-white rounded-full font-semibold text-[16px] hover:bg-blue-700 transition-colors"
                                    >
                                        Connect
                                    </button>
                                )}

                                {currentUser?.id === userId && (
                                    <>
                                        <button className="px-4 py-1.5 bg-blue-600 text-white rounded-full font-semibold text-[16px] hover:bg-blue-700 transition-colors">
                                            Open to
                                        </button>
                                        <button className="px-4 py-1.5 border border-blue-600 text-blue-600 rounded-full font-semibold text-[16px] hover:bg-blue-50 transition-colors">
                                            Add profile section
                                        </button>
                                    </>
                                )}
                                <button className="px-4 py-1.5 border border-slate-500 text-slate-600 rounded-full font-semibold text-[16px] hover:bg-slate-50 transition-colors">
                                    More
                                </button>
                            </div>
                        </div>

                        {/* Right side Org/Edu Info */}
                        <div className="md:w-72 space-y-3">
                            {experiences[0] && (
                                <div
                                    className="flex items-start gap-2 group cursor-pointer"
                                    onClick={() => handleCompanyNavigationByName(experiences[0].company)}
                                >
                                    <div className="shrink-0 group-hover:-translate-y-1 transition-transform">
                                        <BrandIcon src={experiences[0].logo} fallbackName={experiences[0].company || 'Work'} size={32} category="company" />
                                    </div>
                                    <span className="text-[14px] font-semibold text-slate-900 group-hover:text-blue-600 group-hover:underline leading-tight">{experiences[0].company}</span>
                                </div>
                            )}
                            {education[0] && (
                                <div className="flex items-start gap-2 group cursor-pointer">
                                    <div className="shrink-0 group-hover:-translate-y-1 transition-transform">
                                        <BrandIcon src={education[0].logo} fallbackName={education[0].institution || 'Education'} size={32} category="education" />
                                    </div>
                                    <span className="text-[14px] font-semibold text-slate-900 group-hover:text-blue-600 group-hover:underline leading-tight">{education[0].institution}</span>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            {/* Networking & Analytics Dashboard */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {currentUser?.id === userId ? (
                    <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm space-y-3">
                        <h3 className="text-lg font-semibold text-slate-900">Analytics</h3>
                        <div className="flex items-center gap-2 text-slate-500">
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" strokeWidth="2" /><path d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" strokeWidth="2" /></svg>
                            <span className="text-[14px]"><span className="font-bold text-slate-900">{viewCount}</span> profile views</span>
                        </div>
                        <p className="text-[12px] text-slate-500">Discover who's interested in your professional journey.</p>
                    </div>
                ) : (
                    mutualConnections.length > 0 && (
                        <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm space-y-3">
                            <h3 className="text-lg font-semibold text-slate-900">Mutual Connections</h3>
                            <div className="flex -space-x-3 overflow-hidden">
                                {mutualConnections.slice(0, 5).map((mutual, i) => (
                                    <div key={i} className="inline-block h-8 w-8 rounded-full ring-2 ring-white overflow-hidden bg-white border border-slate-100">
                                        <BrandIcon src={mutual.profilePic} fallbackName={mutual.fullName} size={32} category="education" className="rounded-full shadow-none border-0" />
                                    </div>
                                ))}
                            </div>
                            <p className="text-[13px] text-slate-600">
                                You and {profile.fullName} both know <span className="font-semibold text-slate-900">{mutualConnections[0].fullName}</span>
                                {mutualConnections.length > 1 && ` and ${mutualConnections.length - 1} others`}
                            </p>
                        </div>
                    )
                )}

                <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm flex items-center justify-between">
                    <div>
                        <h3 className="text-lg font-semibold text-slate-900">Networking Graph</h3>
                        <p className="text-[13px] text-slate-500">1st Degree Connection Path</p>
                    </div>
                    <div className="h-10 w-10 bg-blue-50 rounded-lg flex items-center justify-center text-blue-600">
                        <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24"><path d="M16 11c1.66 0 2.99-1.34 2.99-3S17.66 5 16 5s-3 1.34-3 3 1.34 3 3 3zm-8 0c1.66 0 2.99-1.34 2.99-3S9.66 5 8 5s-3 1.34-3 3 1.34 3 3 3zm0 2c-2.33 0-7 1.17-7 3.5V19h14v-2.5c0-2.33-4.67-3.5-7-3.5zm8 0c-.29 0-.61.02-.95.05 1.14.85 1.95 2.06 1.95 3.45V19h4v-2.5c0-2.33-4.67-3.5-7-3.5z" /></svg>
                    </div>
                </div>
            </div>

            {/* About Section */}
            <div className="bg-white rounded-xl border border-slate-200 p-6 space-y-4 shadow-sm">
                <div className="flex justify-between items-center">
                    <h2 className="text-xl font-semibold text-slate-900">About</h2>
                    <button className="p-2 hover:bg-slate-100 rounded-full transition-colors">
                        <svg className="w-6 h-6 text-slate-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" strokeWidth="2" /></svg>
                    </button>
                </div>
                <div className="relative">
                    <p className={`text-[14px] text-slate-900 leading-relaxed ${!showFullBio ? 'line-clamp-3' : ''}`}>
                        {profile.bio || "No about information provided."}
                    </p>
                    {!showFullBio && profile.bio && profile.bio.length > 200 && (
                        <button
                            onClick={() => setShowFullBio(true)}
                            className="text-[14px] font-semibold text-slate-500 hover:text-blue-600 hover:underline mt-1"
                        >
                            ...see more
                        </button>
                    )}
                </div>
            </div>

            {/* Experience Section */}
            <div className="bg-white rounded-xl border border-slate-200 p-6 space-y-6 shadow-sm">
                <div className="flex justify-between items-center">
                    <h2 className="text-xl font-semibold text-slate-900">Experience</h2>
                    <div className="flex items-center gap-2">
                        <button className="p-2 hover:bg-slate-100 rounded-full transition-colors">
                            <svg className="w-6 h-6 text-slate-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M12 4v16m8-8H4" strokeWidth="2.5" /></svg>
                        </button>
                        <button className="p-2 hover:bg-slate-100 rounded-full transition-colors">
                            <svg className="w-6 h-6 text-slate-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" strokeWidth="2" /></svg>
                        </button>
                    </div>
                </div>
                <div className="space-y-6 px-1">
                    {experiences && experiences.length > 0 ? (
                        experiences.map((exp: any, idx: number) => (
                            <div key={idx} className="flex gap-4 border-b border-slate-100 last:border-0 pb-6 last:pb-0">
                                <div className="shrink-0">
                                    <BrandIcon src={exp.logo} fallbackName={exp.company || 'Work'} size={48} category="company" />
                                </div>
                                <div className="space-y-1">
                                    <h3 className="text-[16px] font-semibold text-slate-900">{exp.title}</h3>
                                    <p
                                        className="text-[14px] text-slate-900 cursor-pointer hover:text-blue-600 hover:underline"
                                        onClick={() => handleCompanyNavigationByName(exp.company)}
                                    >
                                        {exp.company} • {exp.employmentType || "Full-time"}
                                    </p>
                                    <p className="text-[14px] text-slate-500">
                                        {exp.startMonth} {exp.startYear} — {exp.isCurrentlyWorking ? 'Present' : `${exp.endMonth} ${exp.endYear}`}
                                    </p>
                                    <p className="text-[14px] text-slate-500">{exp.location}</p>
                                    {exp.description && (
                                        <p className="text-[14px] text-slate-900 mt-3 whitespace-pre-wrap leading-relaxed">{exp.description}</p>
                                    )}
                                </div>
                            </div>
                        ))
                    ) : (
                        <p className="text-slate-500 italic text-[14px]">No experience listed.</p>
                    )}
                </div>
            </div>

            {/* Education Section */}
            <div className="bg-white rounded-xl border border-slate-200 p-6 space-y-6 shadow-sm">
                <div className="flex justify-between items-center">
                    <h2 className="text-xl font-semibold text-slate-900">Education</h2>
                    <div className="flex items-center gap-2">
                        <button className="p-2 hover:bg-slate-100 rounded-full transition-colors">
                            <svg className="w-6 h-6 text-slate-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M12 4v16m8-8H4" strokeWidth="2.5" /></svg>
                        </button>
                        <button className="p-2 hover:bg-slate-100 rounded-full transition-colors">
                            <svg className="w-6 h-6 text-slate-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" strokeWidth="2" /></svg>
                        </button>
                    </div>
                </div>
                <div className="space-y-6 px-1">
                    {education && education.length > 0 ? (
                        education.map((edu: any, idx: number) => (
                            <div key={idx} className="flex gap-4 border-b border-slate-100 last:border-0 pb-6 last:pb-0">
                                <div className="shrink-0">
                                    <BrandIcon src={edu.logo} fallbackName={edu.institution || 'Education'} size={48} category="education" />
                                </div>
                                <div className="space-y-1">
                                    <h3 className="text-[16px] font-semibold text-slate-900">{edu.institution}</h3>
                                    <p className="text-[14px] text-slate-900">{edu.degree}{edu.fieldOfStudy ? `, ${edu.fieldOfStudy}` : ''}</p>
                                    <p className="text-[14px] text-slate-500">{edu.startYear} — {edu.endYear || 'Present'}</p>
                                </div>
                            </div>
                        ))
                    ) : (
                        <p className="text-slate-500 italic text-[14px]">No education listed.</p>
                    )}
                </div>
            </div>

            {/* Skills Section */}
            <div className="bg-white rounded-xl border border-slate-200 p-6 space-y-6 shadow-sm">
                <div className="flex justify-between items-center">
                    <h2 className="text-xl font-semibold text-slate-900">Skills</h2>
                    <div className="flex items-center gap-2">
                        <button className="px-4 py-1 border border-blue-600 text-blue-600 rounded-full font-semibold text-[14px] hover:bg-blue-50 transition-colors">
                            Demonstrate skills
                        </button>
                        <button className="p-2 hover:bg-slate-100 rounded-full transition-colors">
                            <svg className="w-6 h-6 text-slate-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M12 4v16m8-8H4" strokeWidth="2.5" /></svg>
                        </button>
                        <button className="p-2 hover:bg-slate-100 rounded-full transition-colors">
                            <svg className="w-6 h-6 text-slate-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" strokeWidth="2" /></svg>
                        </button>
                    </div>
                </div>
                <div className="space-y-4">
                    {profile.languages && profile.languages.length > 0 ? (
                        profile.languages.map((skill, idx) => (
                            <div key={idx} className="border-b border-slate-100 last:border-0 pb-4 last:pb-0">
                                <p className="text-[16px] font-semibold text-slate-900">{skill}</p>
                                <div className="flex items-center gap-2 mt-2">
                                    <div className="w-6 h-6 rounded-full bg-slate-100 flex items-center justify-center">
                                        <img src="https://www.svgrepo.com/show/443026/company.svg" className="w-4 h-4 opacity-40" alt="" />
                                    </div>
                                    <span className="text-[14px] text-slate-500 flex items-center gap-1">
                                        Node Verified
                                    </span>
                                </div>
                            </div>
                        ))
                    ) : (
                        <p className="text-slate-500 italic text-[14px]">No skills listed.</p>
                    )}
                </div>
                <button className="w-full text-center py-3 border-t border-slate-100 font-semibold text-slate-500 hover:bg-slate-50 transition-colors">
                    Show all {profile.languages?.length} skills →
                </button>
            </div>

            {/* Custom Dynamic Sections */}
            {customSections && customSections.length > 0 && customSections.map((section: any, idx: number) => (
                <div key={`custom-${idx}`} className="bg-white rounded-xl border border-slate-200 p-6 space-y-6 shadow-sm">
                    <div className="flex justify-between items-center">
                        <div className="flex items-center gap-4">
                            <BrandIcon
                                fallbackName={section.sectionTitle || 'Section'}
                                size={40}
                                category={section.sectionTitle?.toLowerCase().includes('project') ? 'project' : section.sectionTitle?.toLowerCase().includes('publication') ? 'publication' : 'project'}
                            />
                            <h2 className="text-xl font-semibold text-slate-900">{section.sectionTitle}</h2>
                        </div>
                        <div className="flex items-center gap-2">
                            <button className="p-2 hover:bg-slate-100 rounded-full transition-colors">
                                <svg className="w-6 h-6 text-slate-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M12 4v16m8-8H4" strokeWidth="2.5" /></svg>
                            </button>
                            <button className="p-2 hover:bg-slate-100 rounded-full transition-colors">
                                <svg className="w-6 h-6 text-slate-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" strokeWidth="2" /></svg>
                            </button>
                        </div>
                    </div>
                    <div className="space-y-4 px-1">
                        {section.items && section.items.map((item: string, itemIdx: number) => (
                            <div key={itemIdx} className="border-b border-slate-100 last:border-0 pb-4 last:pb-0">
                                <p className="text-[14px] text-slate-900 leading-relaxed whitespace-pre-wrap">{item}</p>
                            </div>
                        ))}
                    </div>
                </div>
            ))}

        </motion.div >
    );
};
