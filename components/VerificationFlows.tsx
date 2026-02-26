import React, { useState, useRef, useEffect } from 'react';
import { motion } from 'framer-motion';
import { authApi } from '../api';

const inputClasses = "w-full h-16 px-6 rounded-2xl bg-slate-50 border border-slate-200 focus:border-blue-500 focus:bg-white focus:ring-8 focus:ring-blue-500/5 transition-all outline-none text-slate-800 text-3xl text-center font-black tracking-[0.5em]";

interface VerificationProps {
  onSuccess: () => void;
  type: 'email' | 'mobile';
}

export const VerificationScreen: React.FC<VerificationProps> = ({ onSuccess, type }) => {
  const [digits, setDigits] = useState(['', '', '', '', '', '']);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [shuffledKeys, setShuffledKeys] = useState<number[]>([]);
  const [resendStatus, setResendStatus] = useState('');
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  useEffect(() => {
    const keys = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];
    setShuffledKeys([...keys].sort(() => Math.random() - 0.5));
    if (inputRefs.current[0]) inputRefs.current[0].focus();
  }, []);

  const handleChange = (index: number, value: string) => {
    if (!/^\d?$/.test(value)) return;
    updateDigit(index, value);
  };

  const updateDigit = (index: number, value: string) => {
    const newDigits = [...digits];
    newDigits[index] = value;
    setDigits(newDigits);
    if (value && index < 5) inputRefs.current[index + 1]?.focus();
  };

  const handleVirtualClick = (num: number) => {
    const firstEmpty = digits.findIndex(d => d === '');
    if (firstEmpty !== -1) updateDigit(firstEmpty, num.toString());
  };

  const handleBackspace = () => {
    const lastFilled = [...digits].reverse().findIndex(d => d !== '');
    if (lastFilled !== -1) {
      const realIndex = 5 - lastFilled;
      const newDigits = [...digits];
      newDigits[realIndex] = '';
      setDigits(newDigits);
      inputRefs.current[realIndex]?.focus();
    }
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent) => {
    if (e.key === 'Backspace' && !digits[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handlePaste = (e: React.ClipboardEvent) => {
    e.preventDefault();
    const pasteData = e.clipboardData.getData('text').slice(0, 6).split('');
    const newDigits = [...digits];
    pasteData.forEach((char, i) => { if (/^\d$/.test(char)) newDigits[i] = char; });
    setDigits(newDigits);
    const nextIndex = Math.min(pasteData.length, 5);
    inputRefs.current[nextIndex]?.focus();
  };

  const startMobileVerification = async () => {
    setLoading(true);
    setError('');
    try {
      const email = localStorage.getItem('pendingEmail');
      if (!email) throw new Error('Session expired. Please sign up again.');

      const response = await authApi.sendMobileOtp(email);
      if (response.data.success) {
        setResendStatus('Twilio SMS sent successfully!');
        setTimeout(() => setResendStatus(''), 5000);
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to send Twilio SMS');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e?: React.FormEvent) => {
    e?.preventDefault();
    const code = digits.join('');
    if (code.length === 6) {
      setLoading(true);
      setError('');
      try {
        const email = localStorage.getItem('pendingEmail');
        if (!email) throw new Error('Session expired. Please sign up again.');

        const response = type === 'email'
          ? await authApi.verifyOtp({ email, otp: code })
          : await authApi.verifyMobileOtp({ email, otp: code });

        if (response.data.success) {
          if (response.data.token) localStorage.setItem('token', response.data.token);
          onSuccess();
        } else {
          setError(response.data.message || 'Invalid OTP');
        }
      } catch (err: any) {
        setError(err.response?.data?.message || 'Verification failed. Try again.');
      } finally {
        setLoading(false);
      }
    }
  };

  const handleResend = async () => {
    setLoading(true);
    setResendStatus('');
    setError('');
    try {
      const email = localStorage.getItem('pendingEmail');
      if (!email) throw new Error('Session expired. Please sign up again.');

      const response = await authApi.resendOtp(email);
      if (response.data.success) {
        setResendStatus('A new code has been sent!');
        setTimeout(() => setResendStatus(''), 5000);
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to resend code.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-md mx-auto space-y-8"
    >
      <div className="text-center space-y-2">
        <div className="inline-flex items-center gap-2 px-3 py-1 bg-amber-100 text-amber-700 rounded-full text-[10px] font-black uppercase tracking-widest mb-2 border border-amber-200">
          <span className="w-2 h-2 bg-amber-500 rounded-full animate-pulse" />
          Military Grade Security Active
        </div>
        <h3 className="text-3xl font-black text-slate-800 uppercase tracking-tighter">
          {type === 'email' ? 'Confirm Email' : 'Safe Access'}
        </h3>
        <p className="text-slate-500 font-medium">
          Enter 6-digit code for <b>{type.toUpperCase()}</b>
        </p>
        {type === 'mobile' && !loading && (
          <motion.button
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            onClick={startMobileVerification}
            className="mt-4 px-6 py-2 bg-blue-50 text-blue-600 rounded-xl font-bold text-xs uppercase tracking-widest border border-blue-100"
          >
            Click to send SMS code
          </motion.button>
        )}
      </div>

      <div className="space-y-6">
        {error && (
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="p-4 bg-red-50 border-2 border-red-100 text-red-600 text-xs font-bold rounded-2xl text-center shadow-lg shadow-red-500/5"
          >
            {error}
          </motion.div>
        )}

        {resendStatus && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            className="p-4 bg-emerald-50 border-2 border-emerald-100 text-emerald-600 text-xs font-bold rounded-2xl text-center shadow-lg shadow-emerald-500/5"
          >
            {resendStatus}
          </motion.div>
        )}

        <div className="flex justify-between gap-2" onPaste={handlePaste}>
          {digits.map((digit, index) => (
            <input
              key={index}
              ref={el => inputRefs.current[index] = el}
              type="text"
              maxLength={1}
              value={digit}
              onChange={(e) => handleChange(index, e.target.value)}
              onKeyDown={(e) => handleKeyDown(index, e)}
              className="w-full h-16 rounded-2xl bg-white border-2 border-slate-100 focus:border-blue-500 focus:ring-8 focus:ring-blue-500/5 transition-all outline-none text-slate-800 text-3xl text-center font-black shadow-sm"
              required
            />
          ))}
        </div>

        {/* Secure Virtual Keyboard */}
        <div className="bg-slate-50 p-6 rounded-[2.5rem] border-2 border-slate-100 shadow-inner">
          <div className="grid grid-cols-3 gap-3">
            {shuffledKeys.map((num) => (
              <motion.button
                key={num}
                whileHover={{ scale: 1.05, backgroundColor: '#fff' }}
                whileTap={{ scale: 0.95 }}
                type="button"
                onClick={() => handleVirtualClick(num)}
                className="h-14 rounded-2xl bg-slate-100/50 border border-slate-200 text-xl font-bold text-slate-700 shadow-sm transition-colors hover:border-blue-200 hover:text-blue-600"
              >
                {num}
              </motion.button>
            ))}
            <button
              onClick={handleBackspace}
              type="button"
              className="h-14 rounded-2xl bg-red-50 border border-red-100 text-sm font-bold text-red-500 flex items-center justify-center hover:bg-red-100 transition-colors"
            >
              DEL
            </button>
            <button
              onClick={() => handleSubmit()}
              disabled={loading || digits.some(d => !d)}
              type="button"
              className="h-14 rounded-2xl bg-[#1e4b8f] text-white font-bold text-sm shadow-lg shadow-blue-500/20 disabled:opacity-50"
            >
              OK
            </button>
          </div>
          <p className="text-[10px] text-slate-400 text-center mt-4 font-bold uppercase tracking-widest">
            Keys Shuffled for Anti-Keylogger Protection
          </p>
        </div>

        <div className="flex flex-col gap-2">
          <button
            className="w-full text-center text-xs font-bold text-slate-400 hover:text-[#1e4b8f] transition-colors py-2 uppercase tracking-widest"
            onClick={handleResend}
            disabled={loading}
          >
            Didn't get the code? <span className="text-blue-600">Resend OTP</span>
          </button>

          <button
            className="w-full text-center text-[10px] font-bold text-slate-300 hover:text-slate-500 transition-colors uppercase tracking-widest"
            onClick={() => {
              // Re-shuffle manually
              setShuffledKeys([...shuffledKeys].sort(() => Math.random() - 0.5));
            }}
          >
            Refresh Keyboard Layout
          </button>
        </div>
      </div>
    </motion.div>
  );
};

export const SuccessScreen: React.FC<{ onFinish: () => void }> = ({ onFinish }) => (
  <motion.div
    initial={{ opacity: 0, scale: 0.9 }}
    animate={{ opacity: 1, scale: 1 }}
    className="text-center space-y-8 py-10"
  >
    <div className="w-24 h-24 bg-emerald-100 rounded-full flex items-center justify-center mx-auto shadow-inner relative">
      <motion.div
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ delay: 0.3, type: 'spring' }}
      >
        <svg className="w-12 h-12 text-emerald-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="4" d="M5 13l4 4L19 7" />
        </svg>
      </motion.div>
      <motion.div
        animate={{ scale: [1, 1.2, 1], opacity: [0.5, 0, 0.5] }}
        transition={{ duration: 2, repeat: Infinity }}
        className="absolute inset-0 rounded-full border-4 border-emerald-500/20"
      />
    </div>
    <div className="space-y-2">
      <h3 className="text-3xl font-black text-slate-800 uppercase tracking-tighter">Verification Complete</h3>
      <p className="text-slate-500 font-medium">Your account is now fully active and secured.</p>
    </div>
    <motion.button
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.95 }}
      onClick={onFinish}
      className="w-full h-14 bg-[#e5b64c] text-slate-900 font-black uppercase tracking-widest rounded-2xl shadow-xl shadow-amber-500/20 hover:bg-[#d4a137] transition-all"
    >
      Enter Dashboard
    </motion.button>
  </motion.div>
);
