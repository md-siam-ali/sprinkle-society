import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { KeyRound } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { IMAGES } from '../data/images';
import { EditorialImage } from '../components/EditorialImage';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { isStrongPassword } from '../utils/security';

function generateSixDigitCode(): string {
  const arr = new Uint32Array(1);
  if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
    crypto.getRandomValues(arr);
    return String(100000 + (arr[0] % 900000));
  }
  return String(Math.floor(100000 + Math.random() * 900000));
}

export const ForgotPasswordPage: React.FC = () => {
  const { users, resetPasswordByEmail, showToast } = useStore();
  const navigate = useNavigate();
  useDocumentTitle('Reset Password');

  const [step, setStep] = useState<'email' | 'otp' | 'reset'>('email');
  const [email, setEmail] = useState('');
  const [issuedCode, setIssuedCode] = useState('');
  const [otp, setOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');

  const handleSendCode = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const clean = email.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(clean)) return setError('Please enter a valid account email.');
    const exists = users.some((u) => u.email.toLowerCase() === clean);
    if (!exists) return setError('No registered account found with this email address.');

    const code = generateSixDigitCode();
    setIssuedCode(code);
    showToast(`Password reset verification code: ${code}`, 'info');
    setStep('otp');
  };

  const handleVerifyCode = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!issuedCode || otp.trim() !== issuedCode) {
      return setError('Invalid verification code. Please check the 6-digit code sent to you.');
    }
    setStep('reset');
  };

  const handleReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const pwdCheck = isStrongPassword(newPassword);
    if (!pwdCheck.ok) return setError(pwdCheck.error || 'Choose a stronger password.');
    if (newPassword !== confirmPassword) return setError('Passwords do not match.');
    const res = await resetPasswordByEmail(email, newPassword);
    if (!res.ok) return setError(res.error || 'Reset failed.');
    navigate('/login');
  };

  return (
    <div className="relative min-h-[78vh] flex items-center justify-center py-16 px-4 overflow-hidden bg-[#1A1A1A]">
      <EditorialImage
        src={IMAGES.bannerWedding}
        alt="Sprinkle Society Password Reset"
        className="absolute inset-0 w-full h-full object-cover object-[center_20%]"
      />
      <div className="absolute inset-0 bg-[#1A1A1A]/55 backdrop-blur-[2px]" />
      <div className="relative z-10 w-full max-w-md mx-auto bg-white/97 backdrop-blur border border-[#F1E3E6] rounded-[10px] shadow-2xl p-8 sm:p-10">
        <div className="text-center mb-7">
          <div className="w-12 h-12 rounded-full bg-[#FFF8F9] border border-[#F1E3E6] flex items-center justify-center mx-auto text-[#B76E79]">
            <KeyRound className="w-5 h-5" />
          </div>
          <h1 className="font-serif text-3xl text-[#1A1A1A] mt-4">Reset Password</h1>
          <p className="text-xs text-[#6B6B6B] mt-1">
            {step === 'email'
              ? 'Enter your registered email address to receive a 6-digit reset code.'
              : step === 'otp'
                ? 'Enter the 6-digit verification code sent to your account.'
                : 'Choose a strong new password (8+ characters with letters & numbers).'}
          </p>
        </div>

        {step === 'email' && (
          <form onSubmit={handleSendCode} className="space-y-4">
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your registered email"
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
              inputMode="numeric"
              maxLength={6}
              value={otp}
              onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
              placeholder="000000"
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
              required
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="New password (8+ chars, letters & numbers)"
              className="w-full border border-[#F1E3E6] rounded-[8px] px-3.5 py-2.5 text-sm focus:border-[#B76E79] focus:outline-none"
            />
            <input
              type="password"
              required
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
