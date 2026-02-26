
import React, { useState, useEffect } from 'react';
import { AnimatePresence } from 'framer-motion';
import { AuthCard } from './components/AuthCard';
import { LoadingScreen } from './components/LoadingScreen';
import { LandingPage } from './components/LandingPage';
import { AuthMode, UserProfile } from './types';
import { profileApi } from './api';

const App: React.FC = () => {
  const [isLoading, setIsLoading] = useState(true);
  const [mode, setMode] = useState<AuthMode>('landing');
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);

  const refreshProfile = async () => {
    const token = localStorage.getItem('token');
    if (token) {
      try {
        const response = await profileApi.getProfile();
        if (response.data) {
          const data = response.data;
          try { if (typeof data.experience?.[0] === 'string') data.experience = JSON.parse(data.experience[0]); } catch (e) { }
          try { if (typeof data.education?.[0] === 'string') data.education = JSON.parse(data.education[0]); } catch (e) { }
          try { if (typeof data.certifications?.[0] === 'string') data.certifications = JSON.parse(data.certifications[0]); } catch (e) { }

          setUserProfile(data);
          return data;
        }
      } catch (err) {
        console.error("Profile refresh failed:", err);
      }
    }
    return null;
  };

  useEffect(() => {
    const initAuth = async () => {
      const data = await refreshProfile();
      const urlParams = new URLSearchParams(window.location.search);
      const urlMode = urlParams.get('mode');

      if (urlMode === 'reset-password') {
        setMode('reset-password');
      } else if (data) {
        if (!data.onboardingDone) {
          setMode('onboarding');
        } else {
          setMode('dashboard');
        }
      }

      setIsLoading(false);
    };
    initAuth();
  }, []);

  const handleLoginSuccess = async (onboardingDone: boolean) => {
    await refreshProfile();
    if (!onboardingDone) {
      setMode('onboarding');
    } else {
      setMode('dashboard');
    }
  };

  const handleModeChange = (newMode: AuthMode) => {
    setMode(newMode);
  };

  const handleOnboardingComplete = async (profile: UserProfile) => {
    try {
      const payload = {
        ...profile,
        experience: JSON.stringify(profile.experience || []),
        education: JSON.stringify(profile.education || []),
        certifications: JSON.stringify(profile.certifications || [])
      };
      await profileApi.completeOnboarding(payload);
      await refreshProfile();
      setMode('cinematic-splash');
    } catch (err) {
      console.error("Failed to save onboarding:", err);
      setUserProfile(profile);
      setMode('cinematic-splash');
    }
  };

  const toggleMode = () => {
    setMode(prev => prev === 'signup' ? 'login' : 'signup');
  };

  const handleSignOut = () => {
    localStorage.removeItem('token');
    setUserProfile(null);
    setMode('landing');
  };

  return (
    <>
      <AnimatePresence>
        {isLoading && (
          <LoadingScreen key="loader" onComplete={() => setIsLoading(false)} />
        )}
      </AnimatePresence>

      <div className="min-h-screen w-full relative overflow-hidden bg-[#fafafa]">
        {/* Architectural Atmospheric Background */}
        <div className="fixed inset-0 -z-10 overflow-hidden pointer-events-none">
          <div className="absolute -top-[10%] -left-[5%] w-[40%] h-[40%] bg-blue-100/40 rounded-full blur-[120px] animate-atmospheric"></div>
          <div className="absolute top-[20%] -right-[10%] w-[35%] h-[35%] bg-emerald-50/50 rounded-full blur-[100px] animate-atmospheric" style={{ animationDelay: '-5s' }}></div>
          <div className="absolute -bottom-[10%] left-[10%] w-[45%] h-[45%] bg-slate-100/60 rounded-full blur-[140px] animate-atmospheric" style={{ animationDelay: '-10s' }}></div>

          {/* Noise/Texture Overlay */}
          <div className="absolute inset-0 opacity-[0.03] pointer-events-none mix-blend-overlay" style={{ backgroundImage: `url("https://www.transparenttextures.com/patterns/cubes.png")` }}></div>
        </div>

        <AnimatePresence mode="wait">
          {!isLoading && mode === 'landing' && (
            <LandingPage
              key="landing"
              onJoinNow={() => setMode('signup')}
              onLogin={() => setMode('login')}
            />
          )}

          {!isLoading && mode !== 'landing' && (
            <div key="auth-container" className="min-h-screen w-full flex items-center justify-center p-0 relative">
              <AuthCard
                mode={mode}
                onToggleMode={toggleMode}
                setMode={handleModeChange}
                onLoginSuccess={handleLoginSuccess}
                onOnboardingComplete={handleOnboardingComplete}
                userProfile={userProfile}
                onSignOut={handleSignOut}
              />
            </div>
          )}
        </AnimatePresence>
      </div>
    </>
  );
};

export default App;
