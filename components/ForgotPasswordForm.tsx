import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { authApi } from '../api';

interface ForgotPasswordFormProps {
  onBack: () => void;
}

export const ForgotPasswordForm: React.FC<ForgotPasswordFormProps> = ({ onBack }) => {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [sent, setSent] = useState(false);

  const inputClasses = "w-full h-14 px-6 rounded-2xl bg-slate-50 border border-slate-200 focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/5 transition-all outline-none text-slate-700 text-sm";
  const labelClasses = "text-xs font-bold text-slate-500 ml-1 uppercase tracking-wider";

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      await authApi.initiatePasswordReset(email);
      setSent(true);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to send reset link. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (sent) {
    return (
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center space-y-6">
        <div className="w-20 h-20 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-6">
          <svg className="w-10 h-10 text-emerald-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7" />
          </svg>
        </div>
        <h3 className="text-2xl font-black text-slate-800 uppercase tracking-tighter">Reset Link Sent</h3>
        <p className="text-slate-500">Please check your inbox for instructions to reset your password.</p>
        <button
          onClick={onBack}
          className="text-blue-600 font-black uppercase tracking-widest text-xs hover:underline"
        >
          Return to Login
        </button>
      </motion.div>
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
        <label className={labelClasses}>Recovery Email</label>
        <input
          type="email"
          placeholder="enter your registered email"
          className={inputClasses}
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
      </div>

      <motion.button
        whileHover={{ scale: 1.01 }}
        whileTap={{ scale: 0.99 }}
        disabled={loading}
        type="submit"
        className="w-full h-14 bg-[#1e4b8f] text-white font-black uppercase tracking-widest rounded-2xl shadow-xl shadow-blue-900/20 hover:bg-[#163a70] transition-all disabled:opacity-50"
      >
        {loading ? 'Sending...' : 'Send Reset Link'}
      </motion.button>

      <div className="text-center">
        <button
          type="button"
          onClick={onBack}
          className="text-xs font-bold text-slate-400 hover:text-slate-600 transition-colors uppercase tracking-widest"
        >
          Never mind, I remembered
        </button>
      </div>
    </motion.form>
  );
};

