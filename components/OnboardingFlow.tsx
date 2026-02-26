
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { OnboardingState, UserProfile } from '../types';
import { Logo } from '../constants';

const STEPS = ['Identity', 'Professional Attributes', 'Preferences'];

const SKILLS_LIST = [
  'React', 'Next.js', 'TypeScript', 'JavaScript', 'HTML5', 'CSS3', 'Tailwind', 'Node.js',
  'Express', 'Spring Boot', 'Java', 'Python', 'Django', 'Flask', 'PostgreSQL', 'MongoDB',
  'MySQL', 'Redis', 'Docker', 'Kubernetes', 'AWS', 'Azure', 'Google Cloud', 'Terraform',
  'CI/CD', 'Git', 'GitHub', 'REST API', 'GraphQL', 'Swift', 'Kotlin', 'React Native',
  'Flutter', 'Redux', 'Zustand', 'Go', 'Rust', 'C++', 'C#', '.NET', 'PHP', 'Laravel',
  'Vue.js', 'Angular', 'Machine Learning', 'Data Science', 'PyTorch', 'TensorFlow',
  'UI/UX', 'Figma', 'Agile', 'Jira'
];

const DOMAINS = ['Software Development', 'Data Science', 'AI & Machine Learning', 'Cloud Computing', 'Cybersecurity', 'Product Management', 'UI/UX Design', 'FinTech', 'E-commerce', 'HealthTech', 'Other'];
const LOCATIONS = ['Bangalore', 'Hyderabad', 'Delhi', 'Mumbai', 'Pune', 'Chennai', 'Gurgaon', 'Remote', 'Worldwide', 'Other'];
const ROLES = ['Software Engineer', 'Full Stack Developer', 'Backend Developer', 'Frontend Developer', 'Mobile Developer', 'Data Scientist', 'DevOps Engineer', 'Product Manager', 'Other'];

export const OnboardingFlow: React.FC<{ onComplete: (profile: UserProfile) => void; onSignOut?: () => void }> = ({ onComplete, onSignOut }) => {
  const [currentStep, setCurrentStep] = useState(0);
  const [onboarding, setOnboarding] = useState<OnboardingState>({
    fullName: '',
    title: '',
    bio: '',
    dob: '',
    age: '',
    profilePic: null,
    currentOrg: '',
    city: '',
    country: '',
    languages: '',
    preferredJobTitles: '',
    preferredLocations: '',
    interestedDomain: '',
    interestedCompanies: '',
    skills: []
  });

  const [customRole, setCustomRole] = useState('');
  const [customLocation, setCustomLocation] = useState('');
  const [customDomain, setCustomDomain] = useState('');

  useEffect(() => {
    if (onboarding.dob) {
      const birthDate = new Date(onboarding.dob);
      const today = new Date();
      let age = today.getFullYear() - birthDate.getFullYear();
      const m = today.getMonth() - birthDate.getMonth();
      if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
        age--;
      }
      setOnboarding(prev => ({ ...prev, age: age >= 0 ? age.toString() : '' }));
    }
  }, [onboarding.dob]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setOnboarding(prev => ({ ...prev, [name]: value }));
  };

  const handleSkillToggle = (skill: string) => {
    setOnboarding(prev => {
      const skills = prev.skills || [];
      if (skills.includes(skill)) {
        return { ...prev, skills: skills.filter(s => s !== skill) };
      }
      if (skills.length >= 10) return prev;
      return { ...prev, skills: [...skills, skill] };
    });
  };

  const nextStep = () => setCurrentStep(prev => Math.min(prev + 1, STEPS.length - 1));
  const prevStep = () => setCurrentStep(prev => Math.max(prev - 1, 0));

  const handleFinish = () => {
    const finalRole = onboarding.preferredJobTitles === 'Other' ? customRole : onboarding.preferredJobTitles;
    const finalLocation = onboarding.city === 'Other' ? customLocation : onboarding.city;
    const finalDomain = onboarding.interestedDomain === 'Other' ? customDomain : onboarding.interestedDomain;

    onComplete({
      fullName: onboarding.fullName || 'Professional',
      profilePic: onboarding.profilePic,
      title: finalRole || 'Peak Talent',
      bio: `Professional in ${finalDomain}. Skilled in ${onboarding.skills.join(', ')}.`,
      currentOrg: onboarding.interestedCompanies || 'Not specified',
      city: finalLocation || 'Remote',
      country: onboarding.country || 'India',
      languages: onboarding.languages.split(',').map(l => l.trim()).filter(l => l !== ''),
      status: 'None',
      education: [],
      experience: [],
      certifications: [],
      onboardingDone: true,
      preferredJobTitles: finalRole,
      preferredLocations: onboarding.preferredLocations || finalLocation,
      dob: onboarding.dob,
      age: parseInt(onboarding.age) || 0,
      interestedDomain: finalDomain,
      interestedCompanies: onboarding.interestedCompanies
    });
  };

  const handleSkip = () => {
    onComplete({
      fullName: 'Professional',
      profilePic: null,
      title: 'Peak Talent',
      bio: 'Architecting digital ecosystems.',
      currentOrg: 'Not specified',
      city: 'Not specified',
      country: 'Not specified',
      languages: [],
      status: 'None',
      education: [],
      experience: [],
      certifications: [],
      onboardingDone: true,
      preferredJobTitles: '',
      preferredLocations: '',
      dob: '',
      age: 0,
      interestedDomain: '',
      interestedCompanies: ''
    });
  };

  const inputClasses = "w-full h-12 px-4 rounded-xl bg-slate-50 border border-slate-100 focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/5 transition-all outline-none text-slate-700 text-sm placeholder:text-slate-300";
  const selectClasses = "w-full h-12 px-4 rounded-xl bg-slate-50 border border-slate-100 focus:border-blue-500 focus:bg-white transition-all outline-none text-slate-700 text-sm";
  const labelClasses = "text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1 block";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#020617] overflow-hidden font-inter">
      <div className="absolute inset-0 -z-10 bg-slate-950" />
      <motion.div animate={{ scale: [1, 1.2, 1], opacity: [0.1, 0.2, 0.1] }} transition={{ duration: 15, repeat: Infinity }} className="absolute top-[-10%] left-[-5%] w-[80%] h-[80%] bg-blue-900 rounded-full blur-[160px]" />

      <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="w-full max-w-5xl bg-white rounded-[40px] shadow-[0_64px_128px_-32px_rgba(0,0,0,0.5)] border border-white/20 p-8 lg:p-14 max-h-[90vh] flex flex-col relative overflow-hidden">
        <div className="flex items-center justify-between mb-10 relative z-10">
          <div className="flex items-center gap-4">
            <Logo size={42} />
            {onSignOut && (
              <button
                onClick={onSignOut}
                className="px-4 py-2 bg-slate-50 border border-slate-100 rounded-xl text-[10px] font-black uppercase tracking-widest text-slate-400 hover:text-red-500 hover:bg-red-50 transition-all"
              >
                Sign Out
              </button>
            )}
          </div>
          <div className="flex items-center gap-6">
            {STEPS.map((step, i) => (
              <div key={step} className="flex flex-col items-center gap-2">
                <div className={`h-1.5 transition-all duration-700 rounded-full ${i <= currentStep ? 'w-10 bg-blue-600' : 'w-3 bg-slate-100'}`} />
                <span className={`text-[8px] font-black uppercase tracking-widest ${i <= currentStep ? 'text-blue-600' : 'text-slate-200'}`}>{step === 'Professional Attributes' ? 'Professional' : step}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="flex-1 overflow-y-auto custom-scrollbar pr-6 -mr-6">
          <AnimatePresence mode="wait">
            {currentStep === 0 && (
              <motion.div key="s1" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-8">
                <h2 className="text-3xl font-black text-slate-800 tracking-tighter uppercase">Personal Identity</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-1"><label className={labelClasses}>Full Name</label><input name="fullName" value={onboarding.fullName} onChange={handleChange} type="text" className={inputClasses} placeholder="Aditya Sai Teja B" /></div>
                  <div className="space-y-1"><label className={labelClasses}>Date of Birth</label><input name="dob" value={onboarding.dob} onChange={handleChange} type="date" className={inputClasses} /></div>
                  <div className="space-y-1"><label className={labelClasses}>Calculated Age</label><input name="age" value={onboarding.age} readOnly className={`${inputClasses} bg-slate-100 font-bold`} placeholder="Age" /></div>
                  <div className="space-y-1">
                    <label className={labelClasses}>Current Location</label>
                    <select name="city" value={onboarding.city} onChange={handleChange} className={selectClasses}>
                      <option value="">Select Location</option>
                      {LOCATIONS.map(loc => <option key={loc} value={loc}>{loc}</option>)}
                    </select>
                    {onboarding.city === 'Other' && (
                      <input value={customLocation} onChange={(e) => setCustomLocation(e.target.value)} placeholder="Enter your city" className={`${inputClasses} mt-2`} />
                    )}
                  </div>
                </div>
              </motion.div>
            )}

            {currentStep === 1 && (
              <motion.div key="s2" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="space-y-8">
                <h2 className="text-3xl font-black text-slate-800 tracking-tighter uppercase">Professional Attributes</h2>
                <div className="space-y-6">
                  <div className="space-y-3">
                    <label className={labelClasses}>Select Skills (Max 10: {onboarding.skills.length}/10)</label>
                    <div className="flex flex-wrap gap-2 p-4 bg-slate-50 rounded-2xl border border-slate-100 max-h-48 overflow-y-auto custom-scrollbar">
                      {SKILLS_LIST.map(skill => (
                        <button
                          key={skill}
                          onClick={() => handleSkillToggle(skill)}
                          className={`px-4 py-2 rounded-full text-[10px] font-bold uppercase tracking-wider transition-all border ${onboarding.skills.includes(skill)
                            ? 'bg-blue-600 border-blue-600 text-white shadow-md shadow-blue-500/20'
                            : 'bg-white border-slate-200 text-slate-500 hover:border-blue-300'
                            }`}
                        >
                          {skill}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="space-y-1">
                    <label className={labelClasses}>Interested Domain</label>
                    <select name="interestedDomain" value={onboarding.interestedDomain} onChange={handleChange} className={selectClasses}>
                      <option value="">Select Domain</option>
                      {DOMAINS.map(d => <option key={d} value={d}>{d}</option>)}
                    </select>
                    {onboarding.interestedDomain === 'Other' && (
                      <input value={customDomain} onChange={(e) => setCustomDomain(e.target.value)} placeholder="Enter your domain" className={`${inputClasses} mt-2`} />
                    )}
                  </div>
                </div>
              </motion.div>
            )}

            {currentStep === 2 && (
              <motion.div key="s3" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="space-y-8">
                <h2 className="text-3xl font-black text-slate-800 tracking-tighter uppercase">Job Preferences</h2>
                <div className="grid grid-cols-1 gap-6">
                  <div className="space-y-1">
                    <label className={labelClasses}>Preferred Job Roles</label>
                    <select name="preferredJobTitles" value={onboarding.preferredJobTitles} onChange={handleChange} className={selectClasses}>
                      <option value="">Select Role</option>
                      {ROLES.map(role => <option key={role} value={role}>{role}</option>)}
                    </select>
                    {onboarding.preferredJobTitles === 'Other' && (
                      <input value={customRole} onChange={(e) => setCustomRole(e.target.value)} placeholder="Enter your preferred role" className={`${inputClasses} mt-2`} />
                    )}
                  </div>
                  <div className="space-y-1">
                    <label className={labelClasses}>Preferred Locations (Multi-select, comma separated)</label>
                    <input name="preferredLocations" value={onboarding.preferredLocations} onChange={handleChange} className={inputClasses} placeholder="Bangalore, London, Remote" />
                  </div>
                  <div className="space-y-1">
                    <label className={labelClasses}>Interested Companies</label>
                    <textarea name="interestedCompanies" value={onboarding.interestedCompanies} onChange={handleChange} className={`${inputClasses} h-24 py-3 resize-none`} placeholder="Google, Microsoft, Meta..." />
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <div className="mt-10 pt-8 border-t border-slate-100 flex items-center justify-between relative z-10">
          <div className="flex gap-4">
            <button onClick={handleSkip} className="px-8 h-12 font-black uppercase tracking-widest text-[9px] rounded-xl text-slate-400 hover:text-red-500 hover:bg-red-50 transition-all border border-transparent">Not Interested</button>
            <button onClick={prevStep} className={`px-8 h-12 font-black uppercase tracking-widest text-[9px] rounded-xl border border-slate-100 ${currentStep === 0 ? 'opacity-0 pointer-events-none' : 'text-slate-400 hover:text-slate-600'}`}>Previous</button>
          </div>
          <button onClick={currentStep === STEPS.length - 1 ? handleFinish : nextStep} className="px-10 h-14 bg-blue-600 text-white font-black uppercase tracking-widest text-[10px] rounded-2xl shadow-lg shadow-blue-500/20 hover:scale-[1.02] transition-all">
            {currentStep === STEPS.length - 1 ? 'Launch Ecosystem' : 'Next Phase'}
          </button>
        </div>
      </motion.div>
    </div>
  );
};
