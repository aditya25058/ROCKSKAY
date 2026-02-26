
import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { authApi } from '../api';

interface SignUpFormProps {
  onSignUpSuccess: () => void;
}

export const SignUpForm: React.FC<SignUpFormProps> = ({ onSignUpSuccess }) => {
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    phoneNumber: '',
    role: 'REGULAR_USER'
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const inputClasses = "w-full h-12 px-5 rounded-xl bg-slate-50 border border-slate-200 focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/5 transition-all outline-none text-slate-700 text-sm";
  const labelClasses = "text-xs font-bold text-slate-500 ml-1 uppercase tracking-wider";

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const payload = {
        ...formData,
        password: formData.password.trim()
      };
      await authApi.register(payload);
      localStorage.setItem('pendingEmail', formData.email);
      localStorage.setItem('pendingPhone', formData.phoneNumber);
      onSignUpSuccess();
    } catch (err: any) {
      setError(err.response?.data?.message || 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.form
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="space-y-4"
      onSubmit={handleSubmit}
    >
      {error && (
        <div className="p-3 bg-red-50 border border-red-100 text-red-600 text-xs font-bold rounded-xl">
          {error}
        </div>
      )}

      <div className="space-y-1.5">
        <label className={labelClasses}>Email Address</label>
        <input
          type="email"
          placeholder="john@example.com"
          className={inputClasses}
          value={formData.email}
          onChange={(e) => setFormData({ ...formData, email: e.target.value })}
          required
        />
      </div>

      <div className="space-y-1.5">
        <label className={labelClasses}>Mobile Number</label>
        <input
          type="tel"
          placeholder="+1 234 567 890"
          className={inputClasses}
          value={formData.phoneNumber}
          onChange={(e) => setFormData({ ...formData, phoneNumber: e.target.value })}
          required
        />
      </div>

      <div className="space-y-1.5">
        <label className={labelClasses}>Password</label>
        <input
          type="password"
          placeholder="••••••••"
          className={inputClasses}
          value={formData.password}
          onChange={(e) => setFormData({ ...formData, password: e.target.value })}
          required
        />
      </div>

      <div className="space-y-1.5">
        <label className={labelClasses}>I am a</label>
        <select
          className={inputClasses}
          value={formData.role}
          onChange={(e) => setFormData({ ...formData, role: e.target.value })}
        >
          <option value="REGULAR_USER">Job Seeker</option>
          <option value="RECRUITER">Recruiter</option>
        </select>
      </div>

      <motion.button
        whileHover={{ scale: 1.01 }}
        whileTap={{ scale: 0.99 }}
        type="submit"
        disabled={loading}
        className="w-full h-14 bg-[#e5b64c] text-slate-900 font-black uppercase tracking-widest rounded-2xl shadow-xl shadow-amber-500/20 hover:bg-[#d4a137] transition-all mt-4 disabled:opacity-50"
      >
        {loading ? 'Creating Account...' : 'Create Account'}
      </motion.button>

      <div className="flex items-center gap-4 py-2">
        <div className="h-px bg-slate-100 flex-1"></div>
        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">or sign up with</span>
        <div className="h-px bg-slate-100 flex-1"></div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <button type="button" className="h-12 flex items-center justify-center gap-3 border border-slate-200 rounded-2xl hover:bg-slate-50 transition-colors font-bold text-slate-700 text-xs uppercase tracking-wider">
          <img src="https://www.svgrepo.com/show/475656/google-color.svg" className="w-5 h-5" alt="Google" />
          Google
        </button>
        <button type="button" className="h-12 flex items-center justify-center gap-3 border border-slate-200 rounded-2xl hover:bg-slate-50 transition-colors font-bold text-slate-700 text-xs uppercase tracking-wider">
          <img src="https://www.svgrepo.com/show/303108/apple-black-logo.svg" className="w-5 h-5" alt="Apple" />
          Apple
        </button>
      </div>
    </motion.form>
  );
};
