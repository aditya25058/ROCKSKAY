
import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { AuthMode, UserProfile } from '../types';
import { LoginForm } from './LoginForm';
import { SignUpForm } from './SignUpForm';
import { ForgotPasswordForm } from './ForgotPasswordForm';
import { ResetPasswordForm } from './ResetPasswordForm';

import { VerificationScreen, SuccessScreen } from './VerificationFlows';

import { OnboardingFlow } from './OnboardingFlow';
import { CinematicSplash } from './CinematicSplash';
import { DashboardPlaceholder } from './DashboardPlaceholder';
import { ImageSection } from './ImageSection';
import { Logo } from '../constants';

interface AuthCardProps {
  mode: AuthMode;
  onToggleMode: () => void;
  setMode: (mode: AuthMode) => void;
  onOnboardingComplete: (profile: UserProfile) => void;
  onLoginSuccess: (onboardingDone: boolean) => void;
  userProfile: UserProfile | null;
  onSignOut: () => void;
}

export const AuthCard: React.FC<AuthCardProps> = ({ mode, onToggleMode, setMode, onOnboardingComplete, onLoginSuccess, userProfile, onSignOut }) => {
  const isVerificationStep = mode === 'verify-email' || mode === 'verify-mobile' || mode === 'success';

  if (mode === 'cinematic-splash') {
    return <CinematicSplash onComplete={() => setMode('dashboard')} />;
  }

  if (mode === 'dashboard') {
    return <DashboardPlaceholder profile={userProfile} onSignOut={onSignOut} />;
  }

  if (mode === 'onboarding') {
    return <OnboardingFlow onComplete={onOnboardingComplete} onSignOut={onSignOut} />;
  }

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95, y: 20 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 1.05, y: -20 }}
      transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
      className="bg-white w-full max-w-[1200px] min-h-[850px] rounded-[48px] shadow-[0_32px_64px_-16px_rgba(0,0,0,0.1)] overflow-hidden flex flex-col lg:flex-row relative border border-slate-100"
    >
      {/* Form Side */}
      <div className="w-full lg:w-1/2 p-10 lg:p-20 flex flex-col bg-white overflow-y-auto custom-scrollbar">
        <div className="mb-14 flex items-center justify-between">
          <button onClick={() => setMode('landing')}>
            <Logo size={64} />
          </button>
          {mode !== 'signup' && mode !== 'login' && !isVerificationStep && (
            <button onClick={() => setMode('login')} className="text-[10px] font-black uppercase tracking-widest text-slate-400 hover:text-blue-600 transition-colors">
              Back to Login
            </button>
          )}
        </div>

        <div className="flex-1">
          <AnimatePresence mode="wait">
            {!isVerificationStep && (
              <motion.div
                key={mode}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                transition={{ duration: 0.5, ease: "anticipate" }}
              >
                <h1 className="text-4xl lg:text-5xl font-black text-slate-800 tracking-tight mb-4">
                  {mode === 'signup' && 'Elevate Your Career'}
                  {mode === 'login' && 'Welcome Professional'}
                  {mode === 'forgot-password' && 'Password Recovery'}
                </h1>
                <p className="text-slate-500 font-medium text-lg max-w-md leading-relaxed">
                  {mode === 'signup' && 'Join the network where top-tier talent meets visionary leadership.'}
                  {mode === 'login' && 'Access your curated dashboard and take the next leap.'}
                  {mode === 'forgot-password' && "Don't worry, we'll help you get back into your account."}
                </p>
              </motion.div>
            )}
          </AnimatePresence>

          <div className="mt-12 max-w-md">
            <AnimatePresence mode="wait">
              {mode === 'signup' && (
                <SignUpForm key="signup" onSignUpSuccess={() => setMode('verify-email')} />
              )}
              {mode === 'login' && (
                <LoginForm
                  key="login"
                  onForgotPassword={() => setMode('forgot-password')}
                  onLoginSuccess={onLoginSuccess}
                />
              )}
              {mode === 'forgot-password' && (
                <ForgotPasswordForm key="forgot" onBack={() => setMode('login')} />
              )}
              {mode === 'reset-password' && (
                <ResetPasswordForm
                  key="reset"
                  token={new URLSearchParams(window.location.search).get('token') || ''}
                  onSuccess={() => setMode('login')}
                  onBack={() => setMode('login')}
                />
              )}
              {mode === 'verify-email' && (

                <VerificationScreen key="vemail" type="email" onSuccess={() => setMode('verify-mobile')} />
              )}
              {mode === 'verify-mobile' && (
                <VerificationScreen key="vmobile" type="mobile" onSuccess={() => setMode('success')} />
              )}
              {mode === 'success' && (
                <SuccessScreen key="vsuccess" onFinish={() => setMode('onboarding')} />
              )}
            </AnimatePresence>
          </div>
        </div>

        {!isVerificationStep && mode !== 'forgot-password' && (
          <div className="mt-12 pt-8 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-4">
            <p className="text-slate-500 text-sm font-semibold">
              {mode === 'signup' ? 'Already a member?' : "New to Rockskay?"}{' '}
              <button
                onClick={onToggleMode}
                className="text-blue-600 font-black hover:text-blue-800 transition-colors uppercase tracking-widest text-xs"
              >
                {mode === 'signup' ? 'Sign In Now' : 'Create Free Account'}
              </button>
            </p>
            <div className="flex gap-6">
              <a href="#" className="text-slate-400 hover:text-slate-600 text-[10px] font-bold uppercase tracking-widest transition-colors">Support</a>
              <a href="#" className="text-slate-400 hover:text-slate-600 text-[10px] font-bold uppercase tracking-widest transition-colors">Privacy</a>
            </div>
          </div>
        )}
      </div>

      {/* Image Side */}
      <div className="hidden lg:block w-1/2 relative bg-[#0f172a] p-10">
        <ImageSection />
      </div>
    </motion.div>
  );
};
