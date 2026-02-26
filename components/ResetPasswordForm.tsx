
import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { authApi } from '../api';

interface ResetPasswordFormProps {
    token: string;
    onSuccess: () => void;
    onBack: () => void;
}

export const ResetPasswordForm: React.FC<ResetPasswordFormProps> = ({ token, onSuccess, onBack }) => {
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState(false);

    const inputClasses = "w-full h-14 px-6 rounded-2xl bg-slate-50 border border-slate-200 focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/5 transition-all outline-none text-slate-700 text-sm";
    const labelClasses = "text-xs font-bold text-slate-500 ml-1 uppercase tracking-wider";

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (password !== confirmPassword) {
            setError('Passwords do not match');
            return;
        }
        setLoading(true);
        setError('');
        try {
            const response = await authApi.resetPassword({ token, newPassword: password });
            if (response.data.success) {
                setSuccess(true);
            } else {
                setError(response.data.message || 'Reset failed');
            }
        } catch (err: any) {
            setError(err.response?.data?.message || 'Something went wrong. Link might be expired.');
        } finally {
            setLoading(false);
        }
    };

    if (success) {
        return (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center space-y-6">
                <div className="w-20 h-20 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-6">
                    <svg className="w-10 h-10 text-emerald-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7" />
                    </svg>
                </div>
                <h3 className="text-2xl font-black text-slate-800 uppercase tracking-tighter">Password Updated</h3>
                <p className="text-slate-500">Your password has been reset successfully. You can now use your new password to sign in.</p>
                <button
                    onClick={onBack}
                    className="w-full h-14 bg-[#1e4b8f] text-white font-black uppercase tracking-widest rounded-2xl shadow-xl shadow-blue-900/20 hover:bg-[#163a70] transition-all"
                >
                    Sign In Now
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
            <div className="space-y-2 text-center mb-8">
                <h2 className="text-2xl font-black text-slate-800 uppercase tracking-tight">Create New Password</h2>
                <p className="text-slate-500 text-sm">Please enter your new strong password below.</p>
            </div>

            {error && (
                <div className="p-3 bg-red-50 border border-red-100 text-red-600 text-xs font-bold rounded-xl text-center">
                    {error}
                </div>
            )}

            <div className="space-y-2">
                <label className={labelClasses}>New Password</label>
                <input
                    type="password"
                    placeholder="••••••••••••"
                    className={inputClasses}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                />
            </div>

            <div className="space-y-2">
                <label className={labelClasses}>Confirm Password</label>
                <input
                    type="password"
                    placeholder="••••••••••••"
                    className={inputClasses}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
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
                {loading ? 'Updating...' : 'Update Password'}
            </motion.button>
        </motion.form>
    );
};
