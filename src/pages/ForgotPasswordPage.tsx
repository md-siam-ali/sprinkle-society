import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { KeyRound } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

export const ForgotPasswordPage: React.FC = () => {
  const { resetPasswordByEmail, showToast } = useStore();
  const navigate = useNavigate();
  useDocumentTitle('Reset Password');

  const [step, setStep] = useState<'email' | 'otp' | 'reset'>('email');
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');

  const handleSendCode = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!email.includes('@')) return setError('Please enter a valid account email.');
    showToast('Verification code sent! Use demo code 123456.', 'info');
    setStep('otp');
  };

  const handleVerifyCode = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (otp.trim() !== '123456') return setError('Please enter demo code 123456.');
    setStep('reset');
  };

  const handleReset = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (newPassword.length < 6) return setError('Password must be at least 6 characters.');
    if (newPassword !== confirmPassword) return setError('Passwords do not match.');
    const res = resetPasswordByEmail(email, newPassword);
    if (!res.ok) return setError(res.error || 'Reset failed.');
    navigate('/login');
  };

  return (
    <div className="min-h-[75vh] bg-[#FFF8F9] py-16 px-4">
      <div className="max-w-md mx-auto bg-white border border-[#F1E3E6] rounded-[8px] p-8 sm:p-10">
        <div className="text-center mb-7">
          <div className="w-12 h-12 rounded-full bg-[#FFF8F9] border border-[#F1E3E6] flex items-center justify-center mx-auto text-[#B76E79]">
            <KeyRound className="w-5 h-5" />
          </div>
          <h1 className="font-serif text-3xl text-[#1A1A1A] mt-4">Reset Password</h1>
          <p className="text-xs text-[#6B6B6B] mt-1">
            {step === 'email'
              ? 'Enter your account email to receive a verification code.'
              : step === 'otp'
                ? 'Enter the 6-digit code sent to your email (Demo: 123456).'
                : 'Choose a strong new password for your account.'}
          </p>
        </div>

        {step === 'email' && (
          <form onSubmit={handleSendCode} className="space-y-4">
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="customer@sprinklesociety.com"
              className="w-full border border-[#F1E3E6] rounded-[8px] px-3.5 py-2.5 text-sm focus:border-[#B76E79] focus:outline-none"
            />
            {error && <p className="text-xs text-rose-700">{error}</p>}
            <button type="submit" className="w-full btn-primary py-3 text-xs uppercase tracking-[0.18em]">
              Send Verification Code
            </button>
          </form>
        )}

        {step === 'otp' && (
          <form onSubmit={handleVerifyCode} className="space-y-4">
            <input
              type="text"
              maxLength={6}
              value={otp}
              onChange={(e) => setOtp(e.target.value)}
              placeholder="123456"
              className="w-full text-center tracking-[0.4em] border border-[#F1E3E6] rounded-[8px] px-3.5 py-2.5 text-base focus:border-[#B76E79] focus:outline-none"
            />
            {error && <p className="text-xs text-rose-700">{error}</p>}
            <button type="submit" className="w-full btn-primary py-3 text-xs uppercase tracking-[0.18em]">
              Verify Code
            </button>
          </form>
        )}

        {step === 'reset' && (
          <form onSubmit={handleReset} className="space-y-4">
            <input
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="New password"
              className="w-full border border-[#F1E3E6] rounded-[8px] px-3.5 py-2.5 text-sm focus:border-[#B76E79] focus:outline-none"
            />
            <input
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Confirm new password"
              className="w-full border border-[#F1E3E6] rounded-[8px] px-3.5 py-2.5 text-sm focus:border-[#B76E79] focus:outline-none"
            />
            {error && <p className="text-xs text-rose-700">{error}</p>}
            <button type="submit" className="w-full btn-primary py-3 text-xs uppercase tracking-[0.18em]">
              Update Password
            </button>
          </form>
        )}

        <p className="mt-6 text-center text-xs text-[#6B6B6B]">
          Remembered your password?{' '}
          <Link to="/login" className="text-[#B76E79] hover:underline">
            Return to Sign In
          </Link>
        </p>
      </div>
    </div>
  );
};
