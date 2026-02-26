
import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { authApi } from '../api';

interface LoginFormProps {
  onForgotPassword: () => void;
  onLoginSuccess: (onboardingDone: boolean) => void;
}

export const LoginForm: React.FC<LoginFormProps> = ({ onForgotPassword, onLoginSuccess }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [mfaRequired, setMfaRequired] = useState(false);
  const [totpCode, setTotpCode] = useState("");

  const inputClasses = "w-full h-14 px-6 rounded-2xl bg-slate-50 border border-slate-200 focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/5 transition-all outline-none text-slate-700 text-sm";
  const labelClasses = "text-xs font-bold text-slate-500 ml-1 uppercase tracking-wider";

  const handleMfaSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const response = await authApi.loginVerify2fa(email, totpCode);
      if (response.data.success) {
        localStorage.setItem('token', response.data.token);
        onLoginSuccess(response.data.onboardingDone);
      } else {
        setError(response.data.message || 'Verification failed');
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'Invalid 2FA code');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const trimmedPassword = password.trim();
      const response = await authApi.login({ email, password: trimmedPassword });
      if (response.data.mfaRequired) {
        setMfaRequired(true);
      } else if (response.data.success) {
        localStorage.setItem('token', response.data.token);
        onLoginSuccess(response.data.onboardingDone);
      } else {
        setError(response.data.message || 'Login failed');
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'Invalid credentials or server error.');
    } finally {
      setLoading(false);
    }
  };

  if (mfaRequired) {
    return (
      <motion.form
        initial={{ opacity: 0, x: 20 }}
        animate={{ opacity: 1, x: 0 }}
        className="space-y-8 text-center"
        onSubmit={handleMfaSubmit}
      >
        <div className="space-y-4">
          <div className="w-16 h-16 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center mx-auto">
            <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" /></svg>
          </div>
          <h2 className="text-2xl font-black text-slate-800 uppercase tracking-tight">Authenticator Required</h2>
          <p className="text-slate-500 text-sm font-medium">Enter the 6-digit code from your authenticator app to complete your secure login.</p>
        </div>

        {error && (
          <div className="p-3 bg-red-50 border border-red-100 text-red-600 text-xs font-bold rounded-xl text-center">
            {error}
          </div>
        )}

        <div className="space-y-4">
          <input
            type="text"
            maxLength={6}
            placeholder="000 000"
            value={totpCode}
            onChange={(e) => setTotpCode(e.target.value.replace(/\D/g, ''))}
            className="w-full h-20 bg-slate-50 rounded-3xl border-2 border-slate-100 text-center text-4xl font-black tracking-[0.4em] text-slate-800 focus:border-blue-600 focus:ring-0 transition-all placeholder:text-slate-200"
          />
          <motion.button
            whileHover={{ scale: 1.01 }}
            whileTap={{ scale: 0.99 }}
            disabled={loading || totpCode.length !== 6}
            type="submit"
            className="w-full h-16 bg-[#1e4b8f] text-white font-black uppercase tracking-widest rounded-2xl shadow-xl shadow-blue-900/20 hover:bg-[#163a70] transition-all disabled:opacity-50"
          >
            {loading ? 'Verifying...' : 'Verify Shield'}
          </motion.button>
          <button type="button" onClick={() => setMfaRequired(false)} className="text-[10px] font-black uppercase tracking-widest text-slate-400 hover:text-slate-600 py-2">Back to Login</button>
        </div>
      </motion.form>
    );
  }

  return (
    <motion.form
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="space-y-6"
      onSubmit={handleSubmit}
    >
      {error && (
        <div className="p-3 bg-red-50 border border-red-100 text-red-600 text-xs font-bold rounded-xl text-center">
          {error}
        </div>
      )}

      <div className="space-y-2">
        <label className={labelClasses}>Email</label>
        <input
          type="email"
          placeholder="email@rockskay.com"
          className={inputClasses}
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
      </div>

      <div className="space-y-2">
        <label className={labelClasses}>Password</label>
        <input
          type="password"
          placeholder="••••••••••••"
          className={inputClasses}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />
      </div>

      <div className="flex justify-end">
        <button
          type="button"
          onClick={onForgotPassword}
          className="text-xs font-bold text-blue-600 hover:text-blue-800 transition-colors uppercase tracking-widest"
        >
          Forgot password?
        </button>
      </div>

      <motion.button
        whileHover={{ scale: 1.01 }}
        whileTap={{ scale: 0.99 }}
        disabled={loading}
        type="submit"
        className="w-full h-14 bg-[#1e4b8f] text-white font-black uppercase tracking-widest rounded-2xl shadow-xl shadow-blue-900/20 hover:bg-[#163a70] transition-all disabled:opacity-50"
      >
        {loading ? 'Signing In...' : 'Sign In'}
      </motion.button>

      <div className="flex items-center gap-4 py-2">
        <div className="h-px bg-slate-100 flex-1"></div>
        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">or social login</span>
        <div className="h-px bg-slate-100 flex-1"></div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <button className="h-14 flex items-center justify-center gap-3 border border-slate-200 rounded-2xl hover:bg-slate-50 transition-colors font-bold text-slate-700 text-xs uppercase tracking-wider">
          <img src="https://www.svgrepo.com/show/475656/google-color.svg" className="w-5 h-5" alt="Google" />
          Google
        </button>
        <button className="h-14 flex items-center justify-center gap-3 border border-slate-200 rounded-2xl hover:bg-slate-50 transition-colors font-bold text-slate-700 text-xs uppercase tracking-wider">
          <img src="https://www.svgrepo.com/show/303108/apple-black-logo.svg" className="w-5 h-5" alt="Apple" />
          Apple
        </button>
      </div>
    </motion.form>
  );
};
