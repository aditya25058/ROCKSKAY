
import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Logo } from '../constants';
import { UserProfile, ProfessionalStatus, ExperienceEntry, EducationEntry, CertificationEntry } from '../types';
import { ChatView } from './ChatView';
import { authApi, profileApi, jobApi, connectionApi } from '../api';
import { JobsView } from './JobsView';
import { UserProfileView } from './UserProfileView';
import { CompanyProfileView } from './CompanyProfileView';
import { NetworkView } from './NetworkView';
import { CompaniesView } from './CompaniesView';
import { AdminDashboard } from './AdminDashboard';
import { RecruiterWorkspace } from './RecruiterWorkspace';
import { SecureFileUpload } from './SecureFileUpload';
import { AiConsentModal } from './AiConsentModal';
import { BrandIcon } from './BrandIcon';
import { MediaFitter } from './MediaFitter';

// Add missing SettingsHeading component
const SettingsHeading = ({ title }: { title: string }) => (
  <h3 className="text-[12px] font-black uppercase tracking-[0.3em] text-slate-800 border-b border-slate-50 pb-4 mb-6">
    {title}
  </h3>
);

// Add missing SettingsRow component
interface SettingsRowProps {
  label: string;
  value?: string;
  subLabel?: string;
  action?: string;
  onAction?: () => void;
}

const SettingsRow: React.FC<SettingsRowProps> = ({ label, value, subLabel, action, onAction }) => (
  <div className="flex items-start justify-between py-4 border-b border-slate-50 last:border-0 group">
    <div className="space-y-1">
      <h4 className="text-[11px] font-black text-slate-800 uppercase tracking-widest">{label}</h4>
      {value && <p className="text-[13px] font-medium text-slate-500">{value}</p>}
      {subLabel && <p className="text-[10px] text-slate-400">{subLabel}</p>}
    </div>
    {action && (
      <button onClick={onAction} className="text-[10px] font-black uppercase tracking-widest text-blue-600 hover:text-blue-700 transition-colors p-2 hover:bg-blue-50 rounded-lg">
        {action}
      </button>
    )}
  </div>
);

// Add missing ModalWrapper component with fixed typing for children
interface ModalWrapperProps {
  children: React.ReactNode;
  title: string;
  onSave: () => void;
  onClose: () => void;
}

const ModalWrapper: React.FC<ModalWrapperProps> = ({ children, title, onSave, onClose }) => (
  <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-black/40 backdrop-blur-sm">
    <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="bg-white rounded-[32px] p-10 max-w-2xl w-full shadow-2xl space-y-6 max-h-[90vh] overflow-y-auto custom-scrollbar">
      <div className="flex justify-between items-center sticky top-0 bg-white z-10 pb-4 border-b border-slate-50">
        <h2 className="text-2xl font-black uppercase tracking-tight text-slate-800">{title}</h2>
        <button onClick={onClose} className="p-2 hover:bg-slate-50 rounded-full text-slate-400">
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>
      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">* Indicates required</p>
      <div className="space-y-6">
        {children}
      </div>
      <div className="pt-6 border-t border-slate-50 flex justify-end">
        <button onClick={onSave} className="px-10 h-14 bg-blue-600 text-white rounded-2xl font-black uppercase tracking-widest text-[10px] shadow-xl shadow-blue-500/20 hover:scale-[1.02] active:scale-95 transition-all">
          Save Architecture
        </button>
      </div>
    </motion.div>
  </div>
);

interface DashboardPlaceholderProps {
  profile: UserProfile | null;
  onSignOut: () => void;
}

type SettingsTab = 'Account Preferences' | 'Sign-in & Security' | 'Visibility' | 'Data Privacy' | 'Notifications';
type ModalType = 'experience' | 'education' | 'certification' | 'edit-profile' | 'setup-2fa' | null;
type ViewType = 'home' | 'profile' | 'settings' | 'chat' | 'network' | 'user-view' | 'company-view' | 'companies' | 'admin' | 'recruiter';

export const DashboardPlaceholder: React.FC<DashboardPlaceholderProps> = ({ profile, onSignOut }) => {
  const [activeView, setActiveView] = useState<ViewType>('home');
  const [selectedUserId, setSelectedUserId] = useState<number | null>(null);
  const [selectedCompanyId, setSelectedCompanyId] = useState<number | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(profile ? {
    ...profile,
    certifications: profile.certifications || [],
    preferredJobTitles: profile.preferredJobTitles || '',
    preferredLocations: profile.preferredLocations || '',
    onboardingDone: profile.onboardingDone || false
  } : null);

  useEffect(() => {
    if (profile) {
      setUserProfile(prev => {
        if (JSON.stringify(prev) !== JSON.stringify(profile)) {
          return {
            ...profile,
            certifications: profile.certifications || prev?.certifications || [],
            preferredJobTitles: profile.preferredJobTitles || prev?.preferredJobTitles || '',
            preferredLocations: profile.preferredLocations || prev?.preferredLocations || '',
            onboardingDone: profile.onboardingDone || prev?.onboardingDone || false
          };
        }
        return prev;
      });
    }
  }, [profile]);

  // AI Synergy State
  const [showAiModal, setShowAiModal] = useState(false);
  const [aiParsedData, setAiParsedData] = useState<any>(null);

  const handleAiSync = async (data: any, mergeStrategy: 'FULL' | 'MISSING') => {
    const updatedProfile = { ...userProfile } as UserProfile;

    if (mergeStrategy === 'FULL' || !updatedProfile.fullName) {
      updatedProfile.fullName = data.fullName || updatedProfile.fullName;
    }

    if (mergeStrategy === 'FULL' || !updatedProfile.bio) {
      updatedProfile.bio = data.summary || updatedProfile.bio;
    }

    if (mergeStrategy === 'FULL' || !updatedProfile.languages || updatedProfile.languages.length === 0) {
      updatedProfile.languages = data.skills || updatedProfile.languages;
    }

    if ((mergeStrategy === 'FULL' || !updatedProfile.title) && data.recentJobTitles && data.recentJobTitles.length > 0) {
      updatedProfile.title = data.recentJobTitles[0];
    }

    if (mergeStrategy === 'FULL' || !updatedProfile.experience || updatedProfile.experience.length === 0) {
      updatedProfile.experience = data.experience?.map((exp: any) => ({
        ...exp,
        id: `ai-${Math.random().toString(36).substr(2, 9)}`
      })) || updatedProfile.experience;
    }

    if (mergeStrategy === 'FULL' || !updatedProfile.education || updatedProfile.education.length === 0) {
      updatedProfile.education = data.education?.map((edu: any) => ({
        ...edu,
        id: `ai-${Math.random().toString(36).substr(2, 9)}`
      })) || updatedProfile.education;
    }

    if (mergeStrategy === 'FULL' || !(updatedProfile as any).customSections || (updatedProfile as any).customSections.length === 0) {
      if (data.customSections && Array.isArray(data.customSections)) {
        // Ensure items are properly mapped as objects before pushing to arrays.
        (updatedProfile as any).customSections = [...data.customSections];
      }
    }

    setUserProfile(updatedProfile);
    setShowAiModal(false);
    setAiParsedData(null);

    // Map state back to backend entity structure
    const mapStatusToBackend = (status: string) => {
      switch (status) {
        case 'Hiring': return 'HIRING';
        case 'Open to work': return 'OPEN_TO_WORK';
        case 'Providing service': return 'PROVIDING_SERVICE';
        default: return 'NONE';
      }
    };

    // Persist to backend
    try {
      const { profileApi } = await import('../api');

      const backendPayload = {
        ...updatedProfile,
        name: updatedProfile.fullName,
        headline: updatedProfile.title,
        status: mapStatusToBackend(updatedProfile.status),
        languages: updatedProfile.languages.join(','),
        experience: JSON.stringify(updatedProfile.experience || []),
        education: JSON.stringify(updatedProfile.education || []),
        certifications: JSON.stringify(updatedProfile.certifications || []),
        customSections: JSON.stringify((updatedProfile as any).customSections || [])
      };

      await profileApi.updateProfile(backendPayload);
    } catch (err) {
      console.error("Failed to persist AI sync to backend:", err);
    }
  };

  const [recommendedJobs, setRecommendedJobs] = useState<any[]>([]);
  const [loadingJobs, setLoadingJobs] = useState(false);
  const [activeSettingsTab, setActiveSettingsTab] = useState<SettingsTab>('Account Preferences');
  const [suggestedPeople, setSuggestedPeople] = useState<UserProfile[]>([]);

  // Media Fitting State
  const [showFitter, setShowFitter] = useState(false);
  const [fitterImage, setFitterImage] = useState<string | null>(null);
  const [fitterType, setFitterType] = useState<'banner' | 'profile'>('profile');

  useEffect(() => {
    const fetchSuggestions = async () => {
      try {
        const response = await connectionApi.getSuggestions();
        setSuggestedPeople(response.data);
      } catch (err) {
        console.error("Error fetching suggestions:", err);
      }
    };
    fetchSuggestions();
  }, []);

  useEffect(() => {
    const fetchRecommendations = async () => {
      setLoadingJobs(true);
      try {
        const response = await jobApi.getRecommendations();
        let jobsData = [];
        if (Array.isArray(response.data)) {
          jobsData = response.data;
        } else if (response.data && Array.isArray(response.data.data)) {
          jobsData = response.data.data;
        }

        // Map SynergyScore to a flat structure for easier UI consumption if needed
        // but here we keep the structure and just ensure we handle both Job and SynergyScore
        setRecommendedJobs(jobsData);
      } catch (err) {
        console.error("Error fetching recommendations:", err);
      } finally {
        setLoadingJobs(false);
      }
    };

    fetchRecommendations();
  }, [userProfile?.id]); // Fetch on mount or user change
  const [banner, setBanner] = useState(profile?.bannerUrl || 'https://images.unsplash.com/photo-1614850523296-d8c1af93d400?auto=format&fit=crop&w=1500&q=80');

  useEffect(() => {
    if (userProfile?.bannerUrl) {
      setBanner(userProfile.bannerUrl);
    }
  }, [userProfile?.bannerUrl]);
  const [activeModal, setActiveModal] = useState<ModalType>(null);
  const [showStatusDropdown, setShowStatusDropdown] = useState(false);
  const [showProfileDropdown, setShowProfileDropdown] = useState(false);
  const [profileDropdownRef] = [useRef<HTMLDivElement>(null)];

  const maskPhoneNumber = (phone: string | null) => {
    if (!phone) return "Not provided";
    const cleaned = phone.replace(/\D/g, "");
    if (cleaned.length < 5) return phone;
    return `+${cleaned.substring(0, 2)} ••••• •••${cleaned.substring(cleaned.length - 2)}`;
  };

  const handleSetup2FA = async () => {
    try {
      const response = await authApi.setup2fa(userProfile?.email || "");
      if (response.data.qrCodeUri) {
        setQrUri(response.data.qrCodeUri);
        setActiveModal('setup-2fa');
      }
    } catch (err) {
      console.error("Failed to initiate 2FA setup", err);
    }
  };

  const verify2FA = async (code: string) => {
    try {
      const response = await authApi.verify2fa(userProfile?.email || "", code);
      if (response.data.success) {
        setUserProfile(prev => prev ? { ...prev, twoFactorEnabled: true } : null);
        setActiveModal(null);
      } else {
        alert(response.data.message || "Invalid code");
      }
    } catch (err) {
      console.error("Failed to verify 2FA", err);
    }
  };

  const [qrUri, setQrUri] = useState<string | null>(null);
  const [totpCode, setTotpCode] = useState("");

  useEffect(() => {
    const fetchProfile = async () => {
      if (!userProfile || !userProfile.email) {
        try {
          const response = await (await import('../api')).profileApi.getProfile();
          const data = response.data;
          try { if (typeof data.experience?.[0] === 'string') data.experience = JSON.parse(data.experience[0]); } catch (e) { }
          try { if (typeof data.education?.[0] === 'string') data.education = JSON.parse(data.education[0]); } catch (e) { }
          try { if (typeof data.certifications?.[0] === 'string') data.certifications = JSON.parse(data.certifications[0]); } catch (e) { }
          setUserProfile(data);
        } catch (err) {
          console.error("Failed to fetch profile in dashboard", err);
        }
      }
    };
    fetchProfile();
  }, []);

  // Modal form states
  const [expForm, setExpForm] = useState<Partial<ExperienceEntry>>({});
  const [eduForm, setEduForm] = useState<Partial<EducationEntry>>({});
  const [certForm, setCertForm] = useState<Partial<CertificationEntry>>({});
  const [editProfileForm, setEditProfileForm] = useState<Partial<UserProfile>>({});

  useEffect(() => {
    if (activeModal === 'edit-profile' && userProfile) {
      setEditProfileForm(userProfile);
    }
  }, [activeModal, userProfile]);

  const saveProfileDetails = async () => {
    if (!userProfile) return;
    const updatedProfile = {
      ...userProfile,
      ...editProfileForm,
      // Handle comma-separated inputs if they were changed
      languages: typeof editProfileForm.languages === 'string'
        ? (editProfileForm.languages as string).split(',').map(s => s.trim())
        : (editProfileForm.languages || userProfile.languages)
    };

    setUserProfile(updatedProfile);
    setActiveModal(null);

    // Save to backend immediately
    try {
      const { profileApi } = await import('../api');

      const mapStatusToBackend = (status: string) => {
        switch (status) {
          case 'Hiring': return 'HIRING';
          case 'Open to work': return 'OPEN_TO_WORK';
          case 'Providing service': return 'PROVIDING_SERVICE';
          default: return 'NONE';
        }
      };

      const backendPayload = {
        ...updatedProfile,
        name: updatedProfile.fullName,
        headline: updatedProfile.title,
        status: mapStatusToBackend(updatedProfile.status),
        languages: updatedProfile.languages.join(','),
        experience: JSON.stringify(updatedProfile.experience || []),
        education: JSON.stringify(updatedProfile.education || []),
        certifications: JSON.stringify(updatedProfile.certifications || []),
        customSections: JSON.stringify((updatedProfile as any).customSections || []),
        // Sync contact info to linked User entity
        user: {
          phoneNumber: updatedProfile.mobileNumber,
          email: updatedProfile.email
        }
      };

      await profileApi.updateProfile(backendPayload);
    } catch (err) {
      console.error("Failed to persist profile updates to backend:", err);
    }
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>, type: 'banner' | 'profile') => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setFitterImage(reader.result as string);
        setFitterType(type);
        setShowFitter(true);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleCropConfirm = async (croppedImage: string) => {
    setShowFitter(false);
    if (fitterType === 'banner') {
      setBanner(croppedImage);
      setEditProfileForm(prev => ({ ...prev, bannerUrl: croppedImage }));
      if (userProfile) {
        const updated = { ...userProfile, bannerUrl: croppedImage };
        setUserProfile(updated);
        await triggerDirectSave(updated);
      }
    } else {
      setEditProfileForm(prev => ({ ...prev, profilePic: croppedImage }));
      if (userProfile) {
        const updated = { ...userProfile, profilePic: croppedImage };
        setUserProfile(updated);
        await triggerDirectSave(updated);
      }
    }
    setFitterImage(null);
  };

  const triggerDirectSave = async (updatedProfile: UserProfile) => {
    try {
      const { profileApi } = await import('../api');
      const mapStatusToBackend = (s: string) => {
        switch (s) {
          case 'Hiring': return 'HIRING';
          case 'Open to work': return 'OPEN_TO_WORK';
          case 'Providing service': return 'PROVIDING_SERVICE';
          default: return 'NONE';
        }
      };
      const backendPayload = {
        ...updatedProfile,
        name: updatedProfile.fullName,
        headline: updatedProfile.title,
        status: mapStatusToBackend(updatedProfile.status),
        languages: updatedProfile.languages.join(','),
        experience: JSON.stringify(updatedProfile.experience || []),
        education: JSON.stringify(updatedProfile.education || []),
        certifications: JSON.stringify(updatedProfile.certifications || []),
        customSections: JSON.stringify((updatedProfile as any).customSections || [])
      };
      await profileApi.updateProfile(backendPayload);
    } catch (err) {
      console.error("Failed to direct save image:", err);
    }
  };

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (profileDropdownRef.current && !profileDropdownRef.current.contains(event.target as Node)) {
        setShowProfileDropdown(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const navLinks = [
    { id: 'home', icon: <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" /></svg>, label: 'Home' },
    { id: 'network', icon: <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" /></svg>, label: 'Network' },
    { id: 'jobs', icon: <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2-2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2-2v10a2 2 0 002 2z" /></svg>, label: 'Jobs' },
    { id: 'companies', icon: <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" /></svg>, label: 'Companies' },
    { id: 'chat', icon: <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" /></svg>, label: 'Chat' },
  ];

  if (userProfile?.role === 'ADMIN') {
    navLinks.push({ id: 'admin', icon: <svg className="w-5 h-5 text-purple-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" /></svg>, label: 'Sentinel' });
  }

  if (userProfile?.role === 'RECRUITER' || userProfile?.role === 'ADMIN') {
    navLinks.push({ id: 'recruiter', icon: <svg className="w-5 h-5 text-amber-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2-2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2-2v10a2 2 0 002 2z" /></svg>, label: 'ATS' });
  }

  const updateStatus = async (status: ProfessionalStatus) => {
    if (!userProfile) return;
    const updatedProfile = { ...userProfile, status };
    setUserProfile(updatedProfile);
    setShowStatusDropdown(false);

    try {
      const { profileApi } = await import('../api');
      const mapStatusToBackend = (s: string) => {
        switch (s) {
          case 'Hiring': return 'HIRING';
          case 'Open to work': return 'OPEN_TO_WORK';
          case 'Providing service': return 'PROVIDING_SERVICE';
          default: return 'NONE';
        }
      };

      const backendPayload = {
        ...updatedProfile,
        name: updatedProfile.fullName,
        headline: updatedProfile.title,
        status: mapStatusToBackend(updatedProfile.status),
        languages: updatedProfile.languages.join(','),
        experience: JSON.stringify(updatedProfile.experience || []),
        education: JSON.stringify(updatedProfile.education || []),
        certifications: JSON.stringify(updatedProfile.certifications || []),
        customSections: JSON.stringify((updatedProfile as any).customSections || [])
      };
      await profileApi.updateProfile(backendPayload);
    } catch (err) {
      console.error("Failed to persist status", err);
    }
  };

  const statusThemes = {
    'Hiring': 'bg-blue-600 text-white shadow-blue-200',
    'Open to work': 'bg-emerald-600 text-white shadow-emerald-200',
    'Providing service': 'bg-amber-600 text-white shadow-amber-200',
    'None': 'bg-slate-100 text-slate-400'
  };

  const saveExperience = () => {
    if (userProfile) {
      const newExp = { ...expForm, id: Math.random().toString() } as ExperienceEntry;
      setUserProfile({ ...userProfile, experience: [...(userProfile.experience || []), newExp] });
      setExpForm({});
      setActiveModal(null);
    }
  };

  const saveEducation = () => {
    if (userProfile) {
      const newEdu = { ...eduForm, id: Math.random().toString() } as EducationEntry;
      setUserProfile({ ...userProfile, education: [...(userProfile.education || []), newEdu] });
      setEduForm({});
      setActiveModal(null);
    }
  };

  const saveCertification = () => {
    if (userProfile) {
      const newCert = { ...certForm, id: Math.random().toString() } as CertificationEntry;
      setUserProfile({ ...userProfile, certifications: [...(userProfile.certifications || []), newCert] });
      setCertForm({});
      setActiveModal(null);
    }
  };

  // Robust parsing for experience/education which might come as strings within a list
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

  const experiences = parseInstitutionalData(userProfile?.experience || []);
  const education = parseInstitutionalData(userProfile?.education || []);
  const certifications = parseInstitutionalData(userProfile?.certifications || []);
  const customSections = parseInstitutionalData(userProfile?.customSections || []);

  // Collect all skills for unique display
  const allUniqueSkills = React.useMemo(() => Array.from(new Set([
    ...(experiences.flatMap(e => e.skills || []) || []),
    ...(education.flatMap(e => e.skills || []) || []),
    ...(certifications.flatMap(e => e.skills || []) || []),
  ])), [experiences, education, certifications]);

  const inputClasses = "w-full h-12 px-4 rounded-xl bg-slate-50 border border-slate-100 focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/5 transition-all outline-none text-slate-700 text-sm placeholder:text-slate-300";
  const labelClasses = "text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1 block";

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="min-h-screen bg-transparent flex flex-col w-full font-inter overflow-x-hidden selection:bg-blue-600/10 selection:text-blue-600 relative"
    >

      {/* Experience Modal */}
      <AnimatePresence>
        {activeModal === 'experience' && (
          <ModalWrapper title="Add Experience" onSave={saveExperience} onClose={() => setActiveModal(null)}>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="col-span-2 space-y-1"><label className={labelClasses}>Title *</label><input className={inputClasses} placeholder="Ex: Retail Sales Manager" onChange={e => setExpForm({ ...expForm, title: e.target.value })} /></div>
              <div className="space-y-1"><label className={labelClasses}>Employment type</label><select className={inputClasses} onChange={e => setExpForm({ ...expForm, employmentType: e.target.value })}><option>Full-time</option><option>Part-time</option><option>Contract</option><option>Freelance</option></select></div>
              <div className="space-y-1"><label className={labelClasses}>Company or organization *</label><input className={inputClasses} placeholder="Ex: Microsoft" onChange={e => setExpForm({ ...expForm, company: e.target.value })} /></div>
              <div className="col-span-2 flex items-center gap-3">
                <input type="checkbox" className="w-5 h-5 rounded border-slate-200" onChange={e => setExpForm({ ...expForm, isCurrentlyWorking: e.target.checked })} />
                <span className="text-xs font-bold text-slate-600">I am currently working in this role</span>
              </div>
              <div className="space-y-1"><label className={labelClasses}>Start date *</label><div className="flex gap-2"><input type="month" className={inputClasses} onChange={e => { const [y, m] = e.target.value.split('-'); setExpForm({ ...expForm, startMonth: m, startYear: y }) }} /></div></div>
              <div className="space-y-1"><label className={labelClasses}>End date</label><div className="flex gap-2"><input type="month" className={inputClasses} onChange={e => { const [y, m] = e.target.value.split('-'); setExpForm({ ...expForm, endMonth: m, endYear: y }) }} /></div></div>
              <div className="space-y-1"><label className={labelClasses}>Location</label><input className={inputClasses} placeholder="Ex: London, United Kingdom" onChange={e => setExpForm({ ...expForm, location: e.target.value })} /></div>
              <div className="space-y-1"><label className={labelClasses}>Location type</label><select className={inputClasses} onChange={e => setExpForm({ ...expForm, locationType: e.target.value })}><option>On-site</option><option>Hybrid</option><option>Remote</option></select></div>
              <div className="col-span-2 space-y-1"><label className={labelClasses}>Description</label><textarea className={`${inputClasses} h-32 py-3 resize-none`} placeholder="List your major duties..." onChange={e => setExpForm({ ...expForm, description: e.target.value })} maxLength={2000} /></div>
              <div className="col-span-2 space-y-1"><label className={labelClasses}>Profile headline</label><input className={inputClasses} placeholder="Appears below your name" onChange={e => setExpForm({ ...expForm, profileHeadline: e.target.value })} /></div>
              <div className="col-span-2 space-y-1"><label className={labelClasses}>Skills</label><input className={inputClasses} placeholder="Add skill (comma separated)" onChange={e => setExpForm({ ...expForm, skills: e.target.value.split(',').map(s => s.trim()) })} /></div>
            </div>
          </ModalWrapper>
        )}

        {/* Education Modal */}
        {activeModal === 'education' && (
          <ModalWrapper title="Add Education" onSave={saveEducation} onClose={() => setActiveModal(null)}>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="col-span-2 space-y-1"><label className={labelClasses}>School *</label><input className={inputClasses} placeholder="Ex: Boston University" onChange={e => setEduForm({ ...eduForm, institution: e.target.value })} /></div>
              <div className="space-y-1"><label className={labelClasses}>Degree</label><input className={inputClasses} placeholder="Ex: Bachelor's" onChange={e => setEduForm({ ...eduForm, degree: e.target.value })} /></div>
              <div className="space-y-1"><label className={labelClasses}>Field of study</label><input className={inputClasses} placeholder="Ex: Business" onChange={e => setEduForm({ ...eduForm, fieldOfStudy: e.target.value })} /></div>
              <div className="space-y-1"><label className={labelClasses}>Start date</label><input type="month" className={inputClasses} onChange={e => { const [y, m] = e.target.value.split('-'); setEduForm({ ...eduForm, startMonth: m, startYear: y }) }} /></div>
              <div className="space-y-1"><label className={labelClasses}>End date (or expected)</label><input type="month" className={inputClasses} onChange={e => { const [y, m] = e.target.value.split('-'); setEduForm({ ...eduForm, endMonth: m, endYear: y }) }} /></div>
              <div className="space-y-1"><label className={labelClasses}>Grade</label><input className={inputClasses} onChange={e => setEduForm({ ...eduForm, grade: e.target.value })} /></div>
              <div className="col-span-2 space-y-1"><label className={labelClasses}>Activities and societies</label><textarea className={`${inputClasses} h-24 py-3 resize-none`} onChange={e => setEduForm({ ...eduForm, activities: e.target.value })} maxLength={500} /></div>
              <div className="col-span-2 space-y-1"><label className={labelClasses}>Description</label><textarea className={`${inputClasses} h-24 py-3 resize-none`} onChange={e => setEduForm({ ...eduForm, description: e.target.value })} maxLength={1000} /></div>
              <div className="col-span-2 space-y-1"><label className={labelClasses}>Skills</label><input className={inputClasses} placeholder="Add skill (comma separated)" onChange={e => setEduForm({ ...eduForm, skills: e.target.value.split(',').map(s => s.trim()) })} /></div>
            </div>
          </ModalWrapper>
        )}

        {/* Certification Modal */}
        {activeModal === 'certification' && (
          <ModalWrapper title="Add License or Certification" onSave={saveCertification} onClose={() => setActiveModal(null)}>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="col-span-2 space-y-1"><label className={labelClasses}>Name *</label><input className={inputClasses} placeholder="Ex: Microsoft Certified Network Associate" onChange={e => setCertForm({ ...certForm, name: e.target.value })} /></div>
              <div className="col-span-2 space-y-1"><label className={labelClasses}>Issuing organization *</label><input className={inputClasses} placeholder="Ex: Microsoft" onChange={e => setCertForm({ ...certForm, issuingOrg: e.target.value })} /></div>
              <div className="space-y-1"><label className={labelClasses}>Issue date</label><input type="month" className={inputClasses} onChange={e => { const [y, m] = e.target.value.split('-'); setCertForm({ ...certForm, issueMonth: m, issueYear: y }) }} /></div>
              <div className="space-y-1"><label className={labelClasses}>Expiration date</label><input type="month" className={inputClasses} onChange={e => { const [y, m] = e.target.value.split('-'); setCertForm({ ...certForm, expiryMonth: m, expiryYear: y }) }} /></div>
              <div className="space-y-1"><label className={labelClasses}>Credential ID</label><input className={inputClasses} onChange={e => setCertForm({ ...certForm, credentialId: e.target.value })} /></div>
              <div className="space-y-1"><label className={labelClasses}>Credential URL</label><input className={inputClasses} onChange={e => setCertForm({ ...certForm, credentialUrl: e.target.value })} /></div>
              <div className="col-span-2 space-y-1"><label className={labelClasses}>Skills</label><input className={inputClasses} placeholder="Add skill (comma separated)" onChange={e => setCertForm({ ...certForm, skills: e.target.value.split(',').map(s => s.trim()) })} /></div>
            </div>
          </ModalWrapper>
        )}

        {/* Edit Profile Modal */}
        {activeModal === 'edit-profile' && (
          <ModalWrapper title="Edit Architectural Details" onSave={saveProfileDetails} onClose={() => setActiveModal(null)}>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-1"><label className={labelClasses}>Full Name *</label><input className={inputClasses} value={editProfileForm.fullName || ''} onChange={e => setEditProfileForm({ ...editProfileForm, fullName: e.target.value })} /></div>
              <div className="space-y-1"><label className={labelClasses}>Current Title</label><input className={inputClasses} value={editProfileForm.title || ''} onChange={e => setEditProfileForm({ ...editProfileForm, title: e.target.value })} /></div>
              <div className="space-y-1"><label className={labelClasses}>City</label><input className={inputClasses} value={editProfileForm.city || ''} onChange={e => setEditProfileForm({ ...editProfileForm, city: e.target.value })} /></div>
              <div className="space-y-1"><label className={labelClasses}>Country</label><input className={inputClasses} value={editProfileForm.country || ''} onChange={e => setEditProfileForm({ ...editProfileForm, country: e.target.value })} /></div>
              <div className="col-span-2 space-y-1"><label className={labelClasses}>Bio / Summary</label><textarea className={`${inputClasses} h-32 py-3 resize-none`} value={editProfileForm.bio || ''} onChange={e => setEditProfileForm({ ...editProfileForm, bio: e.target.value })} /></div>
              <div className="space-y-1"><label className={labelClasses}>Mobile Number</label><input className={inputClasses} value={editProfileForm.mobileNumber || ''} onChange={e => setEditProfileForm({ ...editProfileForm, mobileNumber: e.target.value })} /></div>
              <div className="space-y-1"><label className={labelClasses}>Languages (comma separated)</label><input className={inputClasses} value={Array.isArray(editProfileForm.languages) ? editProfileForm.languages.join(', ') : editProfileForm.languages || ''} onChange={e => setEditProfileForm({ ...editProfileForm, languages: e.target.value as any })} /></div>
            </div>
          </ModalWrapper>
        )}
      </AnimatePresence>

      {/* Premium Glass-Orchestrated Navbar */}
      <nav className="sticky top-0 z-50 glass-nav border-b border-white/10 px-6 lg:px-12 py-3 flex items-center justify-between shadow-2xl shadow-blue-900/5">
        <div className="flex items-center gap-12 flex-1">
          <motion.div
            whileHover={{ scale: 1.05, rotate: -2 }}
            whileTap={{ scale: 0.95 }}
            className="cursor-pointer"
            onClick={() => setActiveView('home')}
          >
            <Logo size={38} hideText />
          </motion.div>
          <div className="relative max-w-sm w-full hidden md:block">
            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
            </div>
            <input
              type="text"
              placeholder="Search Architectural Nodes..."
              className="w-full bg-slate-900/5 border border-transparent focus:bg-white focus:border-blue-500/20 focus:ring-4 focus:ring-blue-500/5 transition-all rounded-2xl h-11 px-11 text-[13px] font-bold outline-none placeholder:text-slate-400 placeholder:uppercase placeholder:tracking-widest"
            />
          </div>
        </div>

        <div className="hidden lg:flex items-center gap-3">
          {navLinks.map((link) => (
            <button
              key={link.id}
              onClick={() => setActiveView(link.id as any)}
              className={`flex flex-col items-center justify-center w-20 h-16 transition-all relative group ${activeView === link.id ? 'text-blue-600' : 'text-slate-400 hover:text-slate-900'}`}
            >
              <span className={`transition-transform duration-500 ${activeView === link.id ? 'scale-110 mb-1' : 'group-hover:scale-110'}`}>
                {link.icon}
              </span>
              <span className="text-[9px] font-black mt-1 uppercase tracking-[0.2em]">{link.label}</span>
              {activeView === link.id && (
                <motion.div
                  layoutId="nav-underline"
                  className="absolute bottom-0 left-4 right-4 h-1 bg-blue-600 rounded-full shadow-[0_0_12px_rgba(37,99,235,0.4)]"
                />
              )}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-6 justify-end flex-1">
          <div className="flex items-center gap-3">
            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              className="relative w-12 h-12 flex items-center justify-center rounded-2xl bg-slate-900/5 text-slate-500 hover:bg-blue-50 hover:text-blue-600 transition-all border border-transparent hover:border-blue-100"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" /></svg>
              <span className="absolute top-3 right-3 w-2.5 h-2.5 bg-blue-600 rounded-full border-2 border-white animate-pulse" />
            </motion.button>
            <div className="h-8 w-px bg-slate-200/50 mx-2" />
            <div className="relative" ref={profileDropdownRef}>
              <motion.div
                whileHover={{ scale: 1.02 }}
                onClick={() => setShowProfileDropdown(!showProfileDropdown)}
                className="flex items-center gap-4 cursor-pointer group glass-card px-4 py-2 border-slate-200/50"
              >
                <div className="text-right hidden sm:block">
                  <p className="text-[11px] font-black text-architect-obsidian leading-none uppercase tracking-tight">{userProfile?.fullName?.split(' ')[0]}</p>
                  <p className="text-[8px] font-black text-blue-600 uppercase tracking-widest mt-1">Arch Rank 4</p>
                </div>
                <div className={`w-9 h-9 rounded-xl overflow-hidden border-2 transition-all ${showProfileDropdown ? 'border-blue-600' : 'border-white shadow-sm'}`}>
                  {userProfile?.profilePic ? <img src={userProfile.profilePic} className="w-full h-full object-cover" /> : <Logo hideText size={20} className="opacity-10" />}
                </div>
              </motion.div>
              <AnimatePresence>
                {showProfileDropdown && (
                  <motion.div
                    initial={{ opacity: 0, y: 15, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 15, scale: 0.95 }}
                    className="absolute top-full right-0 mt-4 w-72 glass-card border-white shadow-2xl z-[100] overflow-hidden"
                  >
                    <div className="p-6 border-b border-white/10">
                      <div className="flex items-center gap-4">
                        <div className="w-14 h-14 rounded-2xl overflow-hidden shadow-inner bg-slate-50 border border-slate-100 flex items-center justify-center">
                          {userProfile?.profilePic ? <img src={userProfile.profilePic} className="w-full h-full object-cover" /> : <Logo hideText size={30} className="opacity-10" />}
                        </div>
                        <div className="flex-1 overflow-hidden">
                          <h4 className="text-[13px] font-black text-architect-obsidian uppercase tracking-tight truncate">{userProfile?.fullName}</h4>
                          <p className="text-[9px] text-slate-400 font-bold uppercase tracking-widest truncate mt-0.5">{userProfile?.title}</p>
                        </div>
                      </div>
                      <button
                        onClick={() => { setActiveView('profile'); setShowProfileDropdown(false); }}
                        className="w-full mt-6 py-3 bg-blue-600 text-white text-[9px] font-black uppercase tracking-[0.2em] rounded-xl hover:bg-blue-700 transition-all shadow-lg shadow-blue-500/20"
                      >
                        Architecture Panel
                      </button>
                    </div>
                    <div className="p-3">
                      <button onClick={() => { setActiveView('settings'); setShowProfileDropdown(false); }} className="w-full flex items-center justify-between px-4 py-3 hover:bg-slate-50 rounded-2xl transition-colors group">
                        <div className="flex items-center gap-3">
                          <svg className="w-4 h-4 text-slate-400 group-hover:text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
                          <span className="text-[10px] font-black uppercase tracking-widest text-slate-500 group-hover:text-slate-800">Intelligence Settings</span>
                        </div>
                        <svg className="w-3 h-3 text-slate-300 group-hover:text-blue-500 transform group-hover:translate-x-1 transition-all" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M9 5l7 7-7 7" strokeWidth="4" /></svg>
                      </button>
                      <button onClick={onSignOut} className="w-full flex items-center gap-3 px-4 py-3 hover:bg-red-50 rounded-2xl transition-colors group mt-1">
                        <svg className="w-4 h-4 text-slate-400 group-hover:text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" /></svg>
                        <span className="text-[10px] font-black uppercase tracking-widest text-slate-500 group-hover:text-red-600">Terminate Session</span>
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>
      </nav>

      {/* Main View Area */}
      <AnimatePresence mode="wait">
        {activeView === 'network' && (
          <motion.div key="network-view" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="flex-1">
            <NetworkView onUserClick={(id) => { setSelectedUserId(id); setActiveView('user-view'); }} />
          </motion.div>
        )}

        {
          activeView === 'admin' && (
            <motion.div key="admin-view" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="flex-1 p-6 lg:p-12">
              <AdminDashboard />
            </motion.div>
          )
        }

        {
          activeView === 'recruiter' && (
            <motion.div key="recruiter-view" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="flex-1 p-6 lg:p-12">
              <RecruiterWorkspace />
            </motion.div>
          )
        }

        {activeView === 'chat' && (
          <motion.div key="chat-view" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="flex-1">
            <ChatView />
          </motion.div>
        )}

        {activeView === 'home' && (
          <motion.div
            key="home-grid"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.98 }}
            transition={{ duration: 0.5, ease: [0.4, 0, 0.2, 1] }}
            className="flex-1 max-w-7xl mx-auto w-full p-6 lg:p-10 grid grid-cols-1 md:grid-cols-12 gap-10 items-start"
          >
            {/* Architectural Profile Insights */}
            <div className="md:col-span-3 sticky top-32 space-y-8">
              <motion.div
                initial={{ x: -30, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                className="glass-card overflow-hidden group hover:border-blue-200/50 transition-all duration-700"
              >
                <div className="h-24 relative bg-slate-900">
                  <img src={banner} className="w-full h-full object-cover opacity-40 group-hover:scale-110 transition-transform duration-1000" alt="" />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-900/80 to-transparent" />
                </div>
                <div className="px-8 pb-10 relative">
                  <div className="absolute -top-12 left-1/2 -translate-x-1/2">
                    <div className="w-24 h-24 rounded-[28px] bg-white p-1.5 border border-slate-200/50 shadow-2xl transition-transform duration-500 group-hover:-translate-y-1">
                      <div className="w-full h-full rounded-[22px] overflow-hidden bg-slate-50 flex items-center justify-center">
                        {userProfile?.profilePic ? <img src={userProfile.profilePic} className="w-full h-full object-cover" /> : <Logo hideText size={35} className="opacity-10" />}
                      </div>
                    </div>
                  </div>
                  <div className="pt-16 text-center space-y-2">
                    <h2
                      onClick={() => setActiveView('profile')}
                      className="text-lg font-black text-architect-obsidian hover:text-blue-600 cursor-pointer uppercase tracking-tight transition-colors"
                    >
                      {userProfile?.fullName}
                    </h2>
                    <p className="text-[10px] text-slate-400 font-black uppercase tracking-[0.2em]">{userProfile?.title || 'Architectural Node'}</p>
                  </div>
                  <div className="mt-8 pt-8 border-t border-slate-100/50 space-y-6">
                    <div className="flex justify-between items-center group/stat">
                      <p className="text-[9px] font-black uppercase tracking-widest text-slate-400 group-hover/stat:text-blue-600 transition-colors">Profile reach</p>
                      <span className="text-[11px] font-black text-architect-obsidian">1,248</span>
                    </div>
                    <div className="flex justify-between items-center group/stat">
                      <p className="text-[9px] font-black uppercase tracking-widest text-slate-400 group-hover/stat:text-emerald-600 transition-colors">Node connections</p>
                      <span className="text-[11px] font-black text-architect-obsidian">842</span>
                    </div>
                  </div>
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => setActiveView('profile')}
                    className="w-full mt-10 py-4 bg-slate-900 text-white font-black uppercase tracking-[0.3em] text-[9px] rounded-2xl shadow-xl shadow-slate-900/10 hover:bg-blue-600 transition-all active:shadow-inner"
                  >
                    Calibrate Profile
                  </motion.button>
                </div>
              </motion.div>
            </div>

            {/* Central Orchestration Feed */}
            <div className="md:col-span-6 space-y-10">
              <motion.div
                initial={{ y: 30, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.1 }}
                className="glass-card p-10 space-y-8"
              >
                <div>
                  <h3 className="text-[14px] font-black uppercase tracking-[0.4em] text-architect-obsidian">Algorithmic Placements</h3>
                  <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest mt-2">Optimal nodes for your architectural profile</p>
                </div>

                <div className="space-y-6">
                  {recommendedJobs.length > 0 ? (
                    <div className="grid grid-cols-1 gap-6">
                      {recommendedJobs.slice(0, 6).map((item, idx) => {
                        const job = item.job || item; // Handle both SynergyScore wrapper and direct Job objects
                        const score = item.finalScore ?? 95; // Default high match for seed/live jobs
                        const confidence = item.confidence || "High";

                        return (
                          <motion.div
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: 0.1 * idx }}
                            whileHover={{ scale: 1.01, x: 5 }}
                            key={job.id || `job-${idx}-${Math.random()}`}
                            onClick={() => {
                              if (job.companyEntity?.id || job.companyId) {
                                setSelectedCompanyId(job.companyEntity?.id || job.companyId);
                                setActiveView('company-view');
                              }
                            }}
                            className="p-6 bg-white/50 backdrop-blur-sm rounded-[24px] border border-slate-100/50 hover:bg-white hover:shadow-2xl hover:shadow-blue-900/5 transition-all cursor-pointer flex gap-5 items-center group relative overflow-hidden"
                          >
                            <div className="absolute top-0 right-0 w-32 h-32 bg-blue-600/5 rounded-full -mr-16 -mt-16 blur-3xl group-hover:bg-blue-600/10 transition-colors" />

                            <div className="shrink-0 group-hover:rotate-3 transition-transform">
                              <BrandIcon src={job.companyLogo} fallbackName={job.company || 'Job'} size={56} category="company" />
                            </div>

                            <div className="flex-1 min-w-0">
                              <div className="flex justify-between items-start mb-1">
                                <h4 className="text-[13px] font-black text-architect-obsidian uppercase tracking-tight group-hover:text-blue-600 transition-colors truncate pr-4">{job.title}</h4>
                                <div className="flex flex-col items-end">
                                  <span className={`text-[9px] font-black px-3 py-1 rounded-full uppercase tracking-widest ${score >= 80 ? 'text-emerald-600 bg-emerald-50' : score >= 50 ? 'text-blue-600 bg-blue-50' : 'text-slate-400 bg-slate-50'}`}>
                                    {score}% Match
                                  </span>
                                  <span className="text-[7px] font-black text-slate-300 uppercase tracking-widest mt-1 italic">{confidence}</span>
                                </div>
                              </div>
                              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-3">{job.company}</p>

                              <div className="flex items-center gap-4">
                                <div className="flex items-center gap-1.5 text-[9px] font-black text-slate-500 uppercase tracking-tight">
                                  <svg className="w-3 h-3 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" strokeWidth="3" /></svg>
                                  {job.location}
                                </div>
                                <div className="text-[9px] font-black text-emerald-600 uppercase tracking-widest">{job.salary}</div>
                              </div>
                            </div>
                          </motion.div>
                        );
                      })}
                    </div>
                  ) : (
                    <div className="w-full py-16 text-center space-y-4 glass-card bg-slate-50/30 border-dashed border-slate-200">
                      <p className="text-[11px] font-black text-slate-400 uppercase tracking-[0.2em]">Calibrating Neural Placements</p>
                      <p className="text-[9px] text-slate-300 font-bold uppercase tracking-tighter">Expand your architectural node for better matching</p>
                    </div>
                  )}
                </div>
              </motion.div>
            </div>

            {/* Premium Intelligence Sidebar */}
            <div className="md:col-span-3 sticky top-32 space-y-8">
              <motion.div
                initial={{ x: 30, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                transition={{ delay: 0.2 }}
                className="glass-card p-10 space-y-10"
              >
                <div className="border-b border-slate-100/50 pb-6">
                  <h3 className="text-[12px] font-black uppercase tracking-[0.4em] text-architect-obsidian">Intel Stream</h3>
                  <p className="text-[8px] font-bold text-slate-400 uppercase tracking-widest mt-2">Real-time industry nodes</p>
                </div>

                <div className="space-y-8">
                  {[
                    { title: 'Global AI placements surge by 42%', time: '2h ago', level: 'HIGH' },
                    { title: 'The rise of the "Architect" role in SaaS', time: '5h ago', level: 'MID' },
                    { title: 'Why London is the new Silicon Valley', time: '1d ago', level: 'STABLE' }
                  ].map((news, i) => (
                    <motion.button
                      whileHover={{ x: 5 }}
                      key={i}
                      className="w-full text-left group"
                    >
                      <div className="flex items-center gap-3 mb-2">
                        <span className={`w-1 h-1 rounded-full ${news.level === 'HIGH' ? 'bg-blue-600' : 'bg-slate-300'}`} />
                        <p className="text-[8px] text-slate-400 font-black uppercase tracking-tighter">{news.time}</p>
                      </div>
                      <h4 className="text-[12px] font-black text-architect-obsidian group-hover:text-blue-600 transition-colors uppercase tracking-tight leading-tight">{news.title}</h4>
                    </motion.button>
                  ))}
                </div>

                <button className="w-full py-3 border border-slate-100/50 text-slate-400 text-[9px] font-black uppercase tracking-widest rounded-xl hover:bg-slate-50 hover:text-slate-900 transition-all">
                  Access Full Stream
                </button>
              </motion.div>

              <motion.div
                initial={{ x: 30, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                transition={{ delay: 0.3 }}
                className="glass-card p-8 bg-blue-600/5 border-blue-100/20"
              >
                <h3 className="text-[10px] font-black uppercase tracking-[0.4em] text-blue-600 mb-6">Neural Suggestion</h3>
                <div className="space-y-6">
                  {suggestedPeople.map((person, i) => (
                    <div
                      key={person.email}
                      onClick={() => {
                        setSelectedUserId(person.id);
                        setActiveView('user-view');
                      }}
                      className="flex items-center gap-4 group cursor-pointer"
                    >
                      <div className="w-10 h-10 rounded-[12px] bg-slate-100 overflow-hidden shrink-0 border border-slate-200/50 flex items-center justify-center">
                        {person.profilePic ? (
                          <img src={person.profilePic} className="w-full h-full object-cover" alt="" />
                        ) : (
                          <Logo hideText size={18} className="opacity-10" />
                        )}
                      </div>
                      <div className="flex-1 overflow-hidden">
                        <h4 className="text-[11px] font-black text-architect-obsidian group-hover:text-blue-600 transition-colors truncate uppercase tracking-tight">{person.fullName}</h4>
                        <p className="text-[8px] font-bold text-slate-400 uppercase tracking-widest truncate">{person.title || 'Professional Architect'}</p>
                      </div>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          connectionApi.sendRequest(person.id).then(() => {
                            setSuggestedPeople(prev => prev.filter(p => p.id !== person.id));
                          });
                        }}
                        className="w-8 h-8 rounded-full border border-slate-100 flex items-center justify-center hover:bg-blue-600 hover:text-white transition-all text-slate-300"
                      >
                        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M12 4v16m8-8H4" strokeWidth="4" /></svg>
                      </button>
                    </div>
                  ))}
                  {suggestedPeople.length === 0 && (
                    <p className="text-[9px] text-slate-400 font-bold uppercase text-center py-4 tracking-widest">Identifying nodes...</p>
                  )}
                </div>
              </motion.div>
            </div>
          </motion.div>
        )}

        {
          activeView === 'companies' && (
            <motion.div key="companies-view" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="flex-1">
              <CompaniesView onCompanyClick={(id) => { setSelectedCompanyId(id); setActiveView('company-view'); }} />
            </motion.div>
          )
        }

        {
          activeView === 'jobs' && (
            <motion.div key="jobs-view" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="flex-1">
              <JobsView onCompanyClick={(id) => { setSelectedCompanyId(id); setActiveView('company-view'); }} />
            </motion.div>
          )
        }

        {
          activeView === 'user-view' && selectedUserId && (
            <motion.div key="user-view" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="flex-1 p-6 lg:p-12">
              <UserProfileView
                userId={selectedUserId}
                onBack={() => setActiveView('home')}
                onCompanyClick={(id) => {
                  setSelectedCompanyId(id);
                  setActiveView('company-view');
                }}
              />
            </motion.div>
          )
        }

        {
          activeView === 'company-view' && selectedCompanyId && (
            <motion.div key="company-view" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="flex-1 p-6 lg:p-12">
              <CompanyProfileView companyId={selectedCompanyId} onBack={() => setActiveView('home')} />
            </motion.div>
          )
        }

        {
          activeModal === 'setup-2fa' && (
            <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-black/40 backdrop-blur-sm">
              <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="bg-white rounded-[32px] p-10 max-w-md w-full shadow-2xl space-y-8">
                <div className="text-center space-y-4">
                  <div className="w-16 h-16 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center mx-auto">
                    <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" /></svg>
                  </div>
                  <h2 className="text-2xl font-black uppercase tracking-tight text-slate-800">Setup Authenticator</h2>
                  <p className="text-slate-500 text-[13px] leading-relaxed">Scan this QR code with your authenticator app (e.g., Google Authenticator) and enter the 6-digit code below.</p>
                </div>

                {qrUri && (
                  <div className="bg-slate-50 p-6 rounded-3xl flex justify-center border border-slate-100">
                    <img src={qrUri} alt="2FA QR Code" className="w-48 h-48 border-4 border-white rounded-xl shadow-lg" />
                  </div>
                )}

                <div className="space-y-4">
                  <input
                    type="text"
                    maxLength={6}
                    placeholder="000 000"
                    value={totpCode}
                    onChange={(e) => setTotpCode(e.target.value.replace(/\D/g, ''))}
                    className="w-full h-16 bg-slate-50 rounded-2xl border-2 border-slate-100 text-center text-2xl font-black tracking-[0.5em] text-slate-800 focus:border-blue-600 focus:ring-0 transition-all placeholder:text-slate-300"
                  />
                  <button
                    onClick={() => verify2FA(totpCode)}
                    disabled={totpCode.length !== 6}
                    className="w-full h-14 bg-blue-600 text-white rounded-2xl font-black uppercase tracking-widest text-[10px] shadow-xl shadow-blue-500/20 disabled:opacity-50 disabled:shadow-none hover:scale-[1.02] active:scale-95 transition-all"
                  >
                    Verify & Enable Shield
                  </button>
                  <button onClick={() => setActiveModal(null)} className="w-full text-center text-[10px] font-black uppercase tracking-widest text-slate-400 hover:text-slate-600 py-2">Cancel</button>
                </div>
              </motion.div>
            </div>
          )
        }

        {
          activeView === 'settings' && (
            <motion.div key="settings-page" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} className="flex-1 max-w-6xl mx-auto w-full p-6 lg:p-12 space-y-12">
              <div className="flex items-center gap-6">
                <button onClick={() => setActiveView('home')} className="p-3 bg-white border border-slate-200 rounded-2xl hover:bg-slate-50 transition-all text-slate-400 hover:text-blue-600"><svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M15 19l-7-7 7-7" strokeWidth="3" /></svg></button>
                <div><h1 className="text-4xl font-black text-slate-800 tracking-tighter uppercase">Privacy & Settings</h1><p className="text-slate-400 font-bold uppercase tracking-widest text-xs mt-1">Configure your professional architecture</p></div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
                <div className="lg:col-span-4 space-y-3">
                  {(['Account Preferences', 'Sign-in & Security', 'Visibility', 'Data Privacy', 'Notifications'] as SettingsTab[]).map((tab) => (
                    <button key={tab} onClick={() => setActiveSettingsTab(tab)} className={`w-full text-left px-8 py-5 rounded-3xl font-black uppercase tracking-widest text-[10px] transition-all border ${activeSettingsTab === tab ? 'bg-white border-blue-600 text-blue-600 shadow-xl shadow-blue-500/5' : 'bg-transparent border-transparent text-slate-400 hover:text-slate-600 hover:bg-white/50'}`}>
                      {tab}
                    </button>
                  ))}
                </div>

                <div className="lg:col-span-8 bg-white rounded-[40px] border border-slate-200 shadow-sm p-10 space-y-12 max-h-[70vh] overflow-y-auto custom-scrollbar">
                  {activeSettingsTab === 'Account Preferences' && (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-12">
                      <section>
                        <SettingsHeading title="Profile information" />
                        <div className="space-y-4">
                          <SettingsRow label="Name, location, and industry" value={`${userProfile?.fullName} • ${userProfile?.city}, ${userProfile?.country}`} />
                          <SettingsRow label="Personal demographic information" value="Encrypted" action="Manage" />
                          <SettingsRow label="Verifications" value="2 Verified Credentials" action="View" />
                        </div>
                      </section>
                      <section>
                        <SettingsHeading title="Display" />
                        <SettingsRow label="Dark mode" value="Off" subLabel="Optimizes your visual architecture for low light environments" />
                      </section>
                      <section>
                        <SettingsHeading title="General preferences" />
                        <div className="space-y-4">
                          <SettingsRow label="Language" value="English" />
                          <SettingsRow label="Content language" value="English" />
                          <SettingsRow label="Autoplay videos" value="On" action="Toggle" />
                          <SettingsRow label="Sound effects" value="On" action="Toggle" />
                          <SettingsRow label="Showing profile photos" value="All LinkedIn members" />
                          <SettingsRow label="Preferred feed view" value="Most relevant posts (Recommended)" />
                          <SettingsRow label="People you unfollowed" action="Manage" />
                        </div>
                      </section>
                      <section>
                        <SettingsHeading title="Syncing options" />
                        <div className="space-y-4">
                          <SettingsRow label="Sync calendar" action="Configure" />
                          <SettingsRow label="Sync contacts" action="Configure" />
                        </div>
                      </section>
                      <section>
                        <SettingsHeading title="Subscriptions & payments" />
                        <div className="space-y-4">
                          <SettingsRow label="Upgrade for Free" value="Premium Trial Available" action="Join" />
                          <SettingsRow label="View purchase history" action="View" />
                        </div>
                      </section>
                      <section>
                        <SettingsHeading title="Partners & services" />
                        <SettingsRow label="Microsoft" value="Connected" action="Manage" />
                      </section>
                      <section>
                        <SettingsHeading title="Account management" />
                        <div className="space-y-4">
                          <SettingsRow label="Hibernate account" subLabel="Temporarily deactivate your profile" action="Hibernate" />
                          <SettingsRow label="Close and delete account" subLabel="Permanently remove your digital architecture" action="Delete" />
                        </div>
                      </section>
                    </motion.div>
                  )}

                  {activeSettingsTab === 'Sign-in & Security' && (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-12">
                      <section>
                        <SettingsHeading title="Account access" />
                        <div className="space-y-4">
                          <SettingsRow label="Email addresses" value={userProfile?.email || "Not set"} />
                          <SettingsRow label="Phone numbers" value={maskPhoneNumber(userProfile?.mobileNumber || null)} />
                          <SettingsRow label="Change password" value="Last changed 3 months ago" action="Update" />
                          <SettingsRow label="Passkeys" value="Not set up" action="Add" />
                          <SettingsRow label="Where you're signed in" value="3 active sessions" action="View" />
                          <SettingsRow label="Devices that remember your password" action="Manage" />
                          <SettingsRow
                            label="Two-factor authentication"
                            value={userProfile?.twoFactorEnabled ? "On" : "Off"}
                            subLabel="Add an extra layer of shield to your account"
                            action={userProfile?.twoFactorEnabled ? "Manage" : "Set up"}
                            onAction={userProfile?.twoFactorEnabled ? undefined : handleSetup2FA}
                          />
                        </div>
                      </section>
                    </motion.div>
                  )}

                  {activeSettingsTab === 'Visibility' && (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-12">
                      <section>
                        <SettingsHeading title="Visibility of your profile & network" />
                        <div className="space-y-4">
                          <SettingsRow label="Profile viewing options" value="Your name and headline" />
                          <SettingsRow label="Page visit visibility" value="On" action="Toggle" />
                          <SettingsRow label="Edit your public profile" action="Edit" />
                          <SettingsRow label="Who can see or download your email address" value="1st-degree connections" />
                          <SettingsRow label="Who can see your connections" value="On" />
                          <SettingsRow label="Who can see members you follow" value="Anyone on LinkedIn" />
                          <SettingsRow label="Who can see your last name" value="Abbreviated for non-connections" />
                          <SettingsRow label="Representing your organizations and interests" value="On" />
                          <SettingsRow label="Page owners exporting your data" value="Off" action="Toggle" />
                        </div>
                      </section>
                      <section>
                        <SettingsHeading title="Profile discovery and visibility off LinkedIn" />
                        <div className="space-y-4">
                          <SettingsRow label="Profile discovery using email address" value="Anyone" />
                          <SettingsRow label="Profile discovery using phone number" value="Everyone" />
                          <SettingsRow label="Blocked members" action="Manage" />
                        </div>
                      </section>
                      <section>
                        <SettingsHeading title="Visibility of your LinkedIn activity" />
                        <div className="space-y-4">
                          <SettingsRow label="Manage active status" value="Your Connections only" />
                          <SettingsRow label="Share job changes, education changes, and work anniversaries from profile" value="On" />
                          <SettingsRow label="Notify connections when you're in the news" value="On" />
                          <SettingsRow label="Mentioned by others" value="On" />
                          <SettingsRow label="Followers" action="Manage" />
                        </div>
                      </section>
                    </motion.div>
                  )}

                  {activeSettingsTab === 'Data Privacy' && (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-12">
                      <section>
                        <SettingsHeading title="How LinkedIn uses your data" />
                        <div className="space-y-4">
                          <SettingsRow label="Manage your data and activity" action="Review" />
                          <SettingsRow label="Get a copy of your data" action="Request" />
                          <SettingsRow label="Search history" action="Clear" />
                          <SettingsRow label="Personal demographic information" action="Manage" />
                          <SettingsRow label="Social, economic, and workplace research" value="On" action="Toggle" />
                          <SettingsRow label="Data for Generative AI Improvement" value="On" action="Toggle" />
                        </div>
                      </section>
                      <section>
                        <SettingsHeading title="Who can reach you" />
                        <div className="space-y-4">
                          <SettingsRow label="Invitations to connect" value="Everyone" />
                          <SettingsRow label="Invitations from your network" action="Manage" />
                          <SettingsRow label="Messages" action="Manage" />
                          <SettingsRow label="Research invites" value="On" />
                          <SettingsRow label="LinkedIn marketing emails and promotions" action="Manage" />
                        </div>
                      </section>
                      <section>
                        <SettingsHeading title="Messaging experience" />
                        <div className="space-y-4">
                          <SettingsRow label="Focused Inbox" value="On" />
                          <SettingsRow label="Read receipts and typing indicators" action="Manage" />
                          <SettingsRow label="Messaging suggestions" value="On" />
                          <SettingsRow label="Message nudges" value="On" />
                          <SettingsRow label="Automated detection of harmful content" value="On" />
                        </div>
                      </section>
                      <section>
                        <SettingsHeading title="Job seeking preferences" />
                        <div className="space-y-4">
                          <SettingsRow label="Job application settings" action="Edit" />
                          <SettingsRow label="Share your profile when you click Apply for a job" value="On" />
                          <SettingsRow label="Signal your interest to recruiters at companies you've created job alerts for" value="Off" />
                          <SettingsRow label="Stored job applicant accounts" action="Manage" />
                        </div>
                      </section>
                      <section>
                        <SettingsHeading title="Other applications" />
                        <div className="space-y-4">
                          <SettingsRow label="Permitted services" action="View" />
                          <SettingsRow label="Microsoft Word" value="On" action="Toggle" />
                        </div>
                      </section>
                    </motion.div>
                  )}

                  {activeSettingsTab === 'Notifications' && (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-12">
                      <section>
                        <SettingsHeading title="Notifications you receive" />
                        <div className="space-y-4">
                          <SettingsRow label="Searching for a job" action="Edit" />
                          <SettingsRow label="Hiring someone" action="Edit" />
                          <SettingsRow label="Connecting with others" action="Edit" />
                          <SettingsRow label="Network catch-up updates" action="Edit" />
                          <SettingsRow label="Posting and commenting" action="Edit" />
                          <SettingsRow label="Messaging" action="Edit" />
                          <SettingsRow label="Groups" action="Edit" />
                          <SettingsRow label="Pages" action="Edit" />
                          <SettingsRow label="Attending events" action="Edit" />
                          <SettingsRow label="News and reports" action="Edit" />
                          <SettingsRow label="Updating your profile" action="Edit" />
                          <SettingsRow label="Verifications" action="Edit" />
                          <SettingsRow label="Games" action="Edit" />
                          <SettingsRow label="Advertising your business" action="Edit" />
                        </div>
                      </section>
                    </motion.div>
                  )}
                </div>
              </div>
            </motion.div>
          )
        }

        {activeView === 'profile' && (
          <motion.div
            key="profile-view"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="flex-1 max-w-7xl mx-auto w-full p-6 lg:p-10 grid grid-cols-1 md:grid-cols-12 gap-10 items-start"
          >
            {/* Architectural Profile Core */}
            <div className="md:col-span-8 space-y-10">
              <motion.div
                initial={{ y: 30, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                className="glass-card group border-white/20 shadow-2xl shadow-blue-900/5"
              >
                <div className="h-48 relative bg-slate-900 group/banner overflow-hidden">
                  <img src={banner} className="w-full h-full object-cover opacity-60" alt="" />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-slate-900/20 to-transparent" />
                  <label className="absolute right-6 top-6 w-10 h-10 bg-black/50 hover:bg-black/80 backdrop-blur-md rounded-full flex items-center justify-center cursor-pointer opacity-0 group-hover/banner:opacity-100 transition-all text-white shadow-xl border border-white/10 z-10">
                    <input type="file" className="hidden" accept="image/*" onChange={(e) => handleImageUpload(e, 'banner')} />
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
                  </label>
                </div>
                <div className="px-10 pb-12 relative">
                  <div className="absolute -top-20 left-10">
                    <div className="w-40 h-40 rounded-[40px] bg-white p-2 border border-slate-200/50 shadow-2xl">
                      <div className="w-full h-full rounded-[32px] overflow-hidden bg-slate-50 flex items-center justify-center relative group/pic">
                        {userProfile?.profilePic ? <img src={userProfile.profilePic} className="w-full h-full object-cover" /> : <Logo hideText size={60} className="opacity-10" />}
                        <label className="absolute inset-0 bg-black/50 flex flex-col items-center justify-center cursor-pointer opacity-0 group-hover/pic:opacity-100 transition-all text-white z-10">
                          <input type="file" className="hidden" accept="image/*" onChange={(e) => handleImageUpload(e, 'profile')} />
                          <svg className="w-6 h-6 mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
                          <span className="text-[9px] font-black uppercase tracking-widest text-white/90">Update</span>
                        </label>
                      </div>
                    </div>
                  </div>
                  <div className="pt-24 flex flex-col md:flex-row justify-between items-start gap-8">
                    <div className="space-y-3">
                      <h1 className="text-3xl font-black text-architect-obsidian uppercase tracking-tight">{userProfile?.fullName}</h1>
                      <p className="text-base font-medium text-slate-500 leading-relaxed max-w-xl">{userProfile?.bio}</p>
                      <div className="flex items-center gap-6 pt-2">
                        <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{userProfile?.city}, {userProfile?.country}</span>
                        <div className="h-1 w-1 rounded-full bg-slate-300" />
                        <button className="text-[10px] font-black text-blue-600 uppercase tracking-widest hover:text-blue-700 transition-colors">842 connections</button>
                      </div>
                    </div>
                  </div>
                  <div className="mt-10 flex flex-wrap gap-4 relative">
                    <button onClick={() => setShowStatusDropdown(!showStatusDropdown)} className={`h-12 px-10 rounded-full font-black uppercase tracking-[0.2em] text-[10px] shadow-xl transition-all flex items-center gap-3 ${userProfile?.status !== 'None' ? (statusThemes as any)[userProfile?.status || 'None'] || statusThemes['Open to work'] : 'bg-blue-600 text-white shadow-blue-500/20'}`}>
                      {userProfile?.status !== 'None' ? userProfile?.status : 'Open to'}
                      <svg className={`w-3.5 h-3.5 transition-transform ${showStatusDropdown ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M19 9l-7 7-7-7" strokeWidth="4" /></svg>
                    </button>
                    <AnimatePresence>
                      {showStatusDropdown && (
                        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95 }} className="absolute top-14 left-0 w-64 bg-slate-900 border border-white/10 rounded-2xl shadow-[0_20px_50px_rgba(0,0,0,0.5)] p-3 z-[100] backdrop-blur-xl">
                          <div className="absolute -top-2 left-10 w-4 h-4 bg-slate-900 rotate-45 border-l border-t border-white/10" />
                          <div className="space-y-1 relative">
                            {Object.keys(statusThemes).map((status) => (
                              <button
                                key={status}
                                onClick={() => updateStatus(status as ProfessionalStatus)}
                                className="w-full text-left px-5 py-3 text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 hover:bg-blue-600 hover:text-white rounded-xl transition-all flex items-center justify-between group"
                              >
                                {status}
                                <div className={`w-1.5 h-1.5 rounded-full ${(statusThemes as any)[status]?.includes('blue-600') ? 'bg-blue-600' : (statusThemes as any)[status]?.includes('emerald-600') ? 'bg-emerald-600' : (statusThemes as any)[status]?.includes('amber-600') ? 'bg-amber-600' : 'bg-slate-700'}`} />
                              </button>
                            ))}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                    <button onClick={() => setActiveModal('edit-profile')} className="h-12 px-10 border-2 border-slate-100 rounded-full font-black uppercase tracking-[0.2em] text-[10px] text-slate-500 hover:border-blue-600 hover:text-blue-600 transition-all">Details</button>
                  </div>
                </div>
              </motion.div>

              {/* Secure Resume Upload Section */}
              <div className="glass-card p-10 space-y-8">
                <div className="flex justify-between items-center border-b border-slate-100/50 pb-6">
                  <h3 className="text-[14px] font-black uppercase tracking-[0.4em] text-architect-obsidian">Career Assets</h3>
                </div>
                <SecureFileUpload
                  user={userProfile || undefined}
                  onUploadSuccess={(id, parsedData) => {
                    console.log('Secure upload success, receipt ID:', id);
                    if (parsedData && Object.keys(parsedData).length > 0) {
                      setAiParsedData(parsedData);
                      setShowAiModal(true);
                    }
                  }}
                />
              </div>

              {/* Analytics Dashboard */}
              <div className="glass-card p-10 space-y-8">
                <div className="flex items-center justify-between">
                  <h3 className="text-[14px] font-black uppercase tracking-[0.4em] text-architect-obsidian">Atmospheric Analytics</h3>
                  <span className="text-[9px] font-black text-emerald-600 bg-emerald-50 px-3 py-1 rounded-lg uppercase tracking-widest">Active nodes</span>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
                  {[
                    { label: 'Profile reach', val: '1,248', inc: '+12%', icon: 'M15 12a3 3 0 11-6 0 3 3 0 016 0z M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z' },
                    { label: 'Node engagement', val: '84%', inc: '+5%', icon: 'M7 12l3-3 3 3 4-4M8 21l4-4 4 4M3 4h18' },
                    { label: 'Search presence', val: '412', inc: '+24%', icon: 'M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z' }
                  ].map((stat, i) => (
                    <div key={i} className="space-y-4 group cursor-pointer">
                      <div className="flex items-center gap-3">
                        <svg className="w-5 h-5 text-slate-300 group-hover:text-blue-600 transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d={stat.icon} strokeWidth="2.5" /></svg>
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{stat.label}</p>
                      </div>
                      <div className="flex items-baseline gap-3">
                        <span className="text-2xl font-black text-architect-obsidian">{stat.val}</span>
                        <span className="text-[10px] font-black text-emerald-600 uppercase tracking-tighter">{stat.inc}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Experience Node */}
              <div className="glass-card p-10 space-y-10">
                <div className="flex items-center justify-between border-b border-slate-100/50 pb-8">
                  <h3 className="text-[14px] font-black uppercase tracking-[0.4em] text-architect-obsidian">Professional Milestones</h3>
                  <button onClick={() => setActiveModal('experience')} className="w-10 h-10 rounded-full hover:bg-slate-50 flex items-center justify-center transition-colors">
                    <svg className="w-5 h-5 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M12 4v16m8-8H4" strokeWidth="4" /></svg>
                  </button>
                </div>
                <div className="space-y-12">
                  {experiences.map((exp: any, i: number) => (
                    <motion.div
                      whileHover={{ x: 10 }}
                      key={exp.id || i}
                      className="flex gap-8 group"
                    >
                      <div className="shrink-0 group-hover:rotate-6 transition-transform">
                        <BrandIcon src={exp.logo} fallbackName={exp.company || 'Work'} size={64} category="company" />
                      </div>
                      <div className="flex-1 space-y-2">
                        <h4 className="text-[15px] font-black text-architect-obsidian uppercase tracking-tight">{exp.title}</h4>
                        <p className="text-[11px] font-bold text-slate-400 uppercase tracking-widest">{exp.company} • {exp.employmentType}</p>
                        <div className="flex items-center gap-4 text-[10px] font-black text-slate-300 uppercase tracking-tighter">
                          <span>{exp.startMonth} {exp.startYear} — {exp.isCurrentlyWorking ? 'PRESENT' : `${exp.endMonth} ${exp.endYear}`}</span>
                          <span>•</span>
                          <span>{exp.location}</span>
                        </div>
                        {exp.description && <p className="text-[13px] text-slate-500 mt-4 leading-relaxed font-medium">{exp.description}</p>}
                        {exp.skills && exp.skills.length > 0 && (
                          <div className="mt-6 flex flex-wrap gap-2">
                            {exp.skills.map(s => <span key={s} className="px-4 py-1.5 bg-slate-50 border border-slate-100 rounded-xl text-[9px] font-black uppercase text-slate-400 tracking-widest"># {s}</span>)}
                          </div>
                        )}
                      </div>
                    </motion.div>
                  ))}
                </div>
              </div>

              {/* Education Node */}
              <div className="glass-card p-10 space-y-10">
                <div className="flex items-center justify-between border-b border-slate-100/50 pb-8">
                  <h3 className="text-[14px] font-black uppercase tracking-[0.4em] text-architect-obsidian">Academic Milestones</h3>
                  <button onClick={() => setActiveModal('education')} className="w-10 h-10 rounded-full hover:bg-slate-50 flex items-center justify-center transition-colors">
                    <svg className="w-5 h-5 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M12 4v16m8-8H4" strokeWidth="4" /></svg>
                  </button>
                </div>
                <div className="space-y-12">
                  {education.map((edu: any, i: number) => (
                    <motion.div
                      whileHover={{ x: 10 }}
                      key={edu.id || i}
                      className="flex gap-8 group"
                    >
                      <div className="shrink-0 group-hover:rotate-6 transition-transform">
                        <BrandIcon src={edu.logo} fallbackName={edu.institution || 'Education'} size={64} category="education" />
                      </div>
                      <div className="flex-1 space-y-2">
                        <h4 className="text-[15px] font-black text-architect-obsidian uppercase tracking-tight">{edu.institution}</h4>
                        <p className="text-[11px] font-bold text-slate-400 uppercase tracking-widest">{edu.degree} {edu.fieldOfStudy ? `• ${edu.fieldOfStudy}` : ''}</p>
                        <div className="flex items-center gap-4 text-[10px] font-black text-slate-300 uppercase tracking-tighter">
                          <span>{edu.startYear} — {edu.endYear || 'PRESENT'}</span>
                        </div>
                        {edu.description && <p className="text-[13px] text-slate-500 mt-4 leading-relaxed font-medium">{edu.description}</p>}
                      </div>
                    </motion.div>
                  ))}
                  {education.length === 0 && (
                    <p className="text-center text-slate-400 text-[10px] font-black uppercase tracking-widest py-10">No Academic Milestones Recorded</p>
                  )}
                </div>
              </div>

              {/* Custom Sections Node */}
              {customSections && customSections.length > 0 && customSections.map((section: any, idx: number) => (
                <div key={`custom-${idx}`} className="glass-card p-10 space-y-8">
                  <div className="flex items-center justify-between border-b border-slate-100/50 pb-8">
                    <div className="flex items-center gap-6">
                      <BrandIcon
                        fallbackName={section.sectionTitle || 'Section'}
                        size={48}
                        category={section.sectionTitle?.toLowerCase().includes('project') ? 'project' : section.sectionTitle?.toLowerCase().includes('publication') ? 'publication' : 'project'}
                      />
                      <h3 className="text-[14px] font-black uppercase tracking-[0.4em] text-architect-obsidian">{section.sectionTitle}</h3>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-[9px] font-black text-blue-600 bg-blue-50 px-3 py-1 rounded-lg uppercase tracking-widest">AI Extracted</span>
                    </div>
                  </div>
                  <div className="space-y-6">
                    {section.items && section.items.map((item: string, itemIdx: number) => (
                      <div key={itemIdx} className="relative pl-6 py-2 border-l-2 border-slate-200/50 hover:border-blue-500 transition-colors group">
                        <div className="absolute -left-[5px] top-4 w-2 h-2 rounded-full bg-slate-300 group-hover:bg-blue-600 ring-4 ring-white transition-colors" />
                        <p className="text-[13px] text-slate-600 font-medium leading-relaxed whitespace-pre-wrap">{item}</p>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            {/* Architectural Profile Sidebar */}
            <div className="md:col-span-4 sticky top-32 space-y-8">
              <motion.div
                initial={{ x: 30, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                className="glass-card p-10 space-y-8"
              >
                <h3 className="text-[11px] font-black uppercase tracking-[0.4em] text-architect-obsidian border-b border-slate-100/50 pb-6">Skills Portfolio</h3>
                <div className="space-y-8">
                  {allUniqueSkills.slice(0, 10).map(skill => (
                    <div key={skill} className="space-y-3">
                      <div className="flex justify-between items-center">
                        <h4 className="text-[12px] font-black text-architect-obsidian uppercase tracking-tight">{skill}</h4>
                        <span className="text-[9px] font-black text-blue-600 uppercase tracking-tighter">Verified</span>
                      </div>
                      <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${Math.floor(Math.random() * 40) + 60}%` }}
                          transition={{ duration: 1.5, delay: 0.5 }}
                          className="h-full bg-slate-900"
                        />
                      </div>
                    </div>
                  ))}
                </div>
                <button className="w-full py-3 border border-slate-100 text-slate-400 text-[9px] font-black uppercase tracking-widest rounded-xl hover:bg-slate-50 hover:text-slate-900 transition-all">
                  Show Detailed Portfolio
                </button>
              </motion.div>

              <motion.div
                initial={{ x: 30, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                transition={{ delay: 0.1 }}
                className="glass-card p-10 space-y-8"
              >
                <h3 className="text-[11px] font-black uppercase tracking-[0.4em] text-architect-obsidian border-b border-slate-100/50 pb-6">Linguistic Architecture</h3>
                <div className="flex flex-wrap gap-3">
                  {(userProfile?.languages || []).map(lang => (
                    <span key={lang} className="px-4 py-2 bg-slate-900/5 rounded-xl text-[9px] font-black uppercase tracking-widest text-slate-500 border border-slate-200/50">
                      {lang}
                    </span>
                  ))}
                </div>
              </motion.div>

              {/* People You May Know */}
              <motion.div
                initial={{ x: 30, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                transition={{ delay: 0.2 }}
                className="glass-card p-10 space-y-10"
              >
                <h3 className="text-[11px] font-black uppercase tracking-[0.4em] text-blue-600 border-b border-blue-100/30 pb-6">Suggested Nodes</h3>
                <div className="space-y-8">
                  {suggestedPeople.slice(0, 3).map(person => (
                    <div key={person.email} className="flex items-center gap-4 group cursor-pointer">
                      <div className="w-12 h-12 rounded-[14px] bg-slate-100 overflow-hidden shrink-0 border border-slate-200/50">
                        <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${person.seed}`} className="w-full h-full" alt="" />
                      </div>
                      <div className="flex-1 overflow-hidden">
                        <h4 className="text-[12px] font-black text-architect-obsidian group-hover:text-blue-600 transition-colors truncate uppercase tracking-tight">{person.name}</h4>
                        <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest truncate">{person.role}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </motion.div>
            </div>

            {/* Global Footer */}
            <footer className="md:col-span-12 py-20 border-t border-slate-100/50 flex flex-col items-center gap-10 mt-10 opacity-60">
              <Logo size={42} />
              <div className="flex flex-wrap justify-center gap-x-12 gap-y-4">
                {['About', 'Accessibility', 'Help Center', 'Privacy & Terms', 'Ad Choices', 'Business Services', 'Get App'].map(item => (
                  <button key={item} className="text-[9px] font-black uppercase tracking-[0.2em] text-slate-400 hover:text-blue-600 transition-colors">{item}</button>
                ))}
              </div>
              <p className="text-[9px] font-black uppercase tracking-[0.4em] text-slate-300">Rockskay Corporation © 2025 • Partners in Professional Excellence</p>
            </footer>
          </motion.div>
        )}

        {showAiModal && aiParsedData && (
          <AiConsentModal
            parsedData={aiParsedData}
            onClose={() => {
              setShowAiModal(false);
              setAiParsedData(null);
            }}
            onAcceptAll={(data) => handleAiSync(data, 'FULL')}
            onMergeMissing={(data) => handleAiSync(data, 'MISSING')}
          />
        )}
        {showFitter && fitterImage && (
          <MediaFitter
            image={fitterImage}
            aspect={fitterType === 'banner' ? 3 / 1 : 1 / 1}
            title={fitterType === 'banner' ? 'Finalize Banner Fitting' : 'Finalize Profile Picture'}
            onConfirm={handleCropConfirm}
            onCancel={() => {
              setShowFitter(false);
              setFitterImage(null);
            }}
          />
        )}
      </AnimatePresence >

      <div className="fixed inset-0 -z-50 pointer-events-none opacity-40">
        <motion.div animate={{ scale: [1, 1.2, 1] }} transition={{ duration: 30, repeat: Infinity }} className="absolute -top-1/4 -left-1/4 w-full h-full bg-[#1e4b8f]/5 rounded-full blur-[200px]" />
        <motion.div animate={{ scale: [1.2, 1, 1.2] }} transition={{ duration: 40, repeat: Infinity }} className="absolute -bottom-1/4 -right-1/4 w-full h-full bg-[#e5b64c]/5 rounded-full blur-[200px]" />
      </div>
    </motion.div >
  );
};
