import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { ShoppingBag, Store, CheckCircle2, ArrowLeft, Eye, EyeOff } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { IMAGES } from '../data/images';
import { BrandLogo } from '../components/BrandLogo';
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

export const SignUpPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const roleParam = searchParams.get('role');
  const initialRole = roleParam === 'seller' ? 'seller' : 'customer';
  const { registerCustomer, registerSeller, currentUser, showToast } = useStore();
  const navigate = useNavigate();
  useDocumentTitle('Create Account');

  const [step, setStep] = useState<'role' | 'form' | 'otp'>(roleParam ? 'form' : 'role');
  const [accountType, setAccountType] = useState<'customer' | 'seller'>(initialRole);

  // Common fields
  const [name, setName] = useState('');
  const [storeName, setStoreName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [tradeLicense, setTradeLicense] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [otpInput, setOtpInput] = useState('');
  const [issuedOtp, setIssuedOtp] = useState('');
  const [resendCooldown, setResendCooldown] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (currentUser) {
      navigate(
        currentUser.role === 'admin' ? '/admin' : currentUser.role === 'seller' ? '/seller' : '/account',
        { replace: true }
      );
    }
  }, [currentUser, navigate]);

  useEffect(() => {
    if (resendCooldown <= 0) return;
    const t = setInterval(() => setResendCooldown((c) => Math.max(0, c - 1)), 1000);
    return () => clearInterval(t);
  }, [resendCooldown]);

  const issueVerificationCode = () => {
    const code = generateSixDigitCode();
    setIssuedOtp(code);
    setResendCooldown(30);
    showToast(`Your Sprinkle Society verification code is ${code}`, 'info');
  };

  const handleFormNext = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (accountType === 'seller' && !storeName.trim()) return setError('Store name is required.');
    if (!name.trim()) return setError(accountType === 'seller' ? 'Owner name is required.' : 'Full name is required.');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) return setError('Please enter a valid email address.');
    if (phone.replace(/\D/g, '').length < 10) return setError('Please enter a valid phone number.');
    if (accountType === 'seller' && !address.trim()) return setError('Business address is required.');

    const pwdCheck = isStrongPassword(password);
    if (!pwdCheck.ok) return setError(pwdCheck.error || 'Please choose a stronger password.');
    if (password !== confirmPassword) return setError('Passwords do not match.');

    issueVerificationCode();
    setStep('otp');
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!issuedOtp || otpInput.trim() !== issuedOtp) {
      return setError('Incorrect verification code. Please check the 6-digit code sent to you or resend a new one.');
    }

    setSubmitting(true);
    try {
      if (accountType === 'customer') {
        const res = await registerCustomer({ name, email, phone, password });
        if (!res.ok) return setError(res.error || 'Could not create account.');
        navigate('/account', { replace: true });
      } else {
        const res = await registerSeller({
          storeName,
          ownerName: name,
          email,
          phone,
          address,
          tradeLicense,
          password,
        });
        if (!res.ok) return setError(res.error || 'Could not submit seller application.');
        navigate('/seller', { replace: true });
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="relative min-h-[84vh] flex items-center justify-center py-14 px-4 overflow-hidden bg-[#1A1A1A]">
      <EditorialImage
        src={IMAGES.heroSecond}
        alt="Join Sprinkle Society"
        className="absolute inset-0 w-full h-full object-cover object-[center_20%]"
      />
      <div className="absolute inset-0 bg-[#1A1A1A]/55 backdrop-blur-[2px]" />
      <div className="relative z-10 w-full max-w-lg mx-auto bg-white/97 backdrop-blur border border-[#F1E3E6] rounded-[10px] shadow-2xl p-8 sm:p-10">
        <div className="text-center mb-8">
          <div className="flex justify-center mb-4">
            <BrandLogo variant="icon" tone="rose" />
          </div>
          <p className="editorial-label text-[#B76E79]">Join the Society</p>
          <h1 className="font-serif text-3xl text-[#1A1A1A] mt-1">
            {step === 'role'
              ? 'Choose Your Account Type'
              : step === 'otp'
                ? 'Verify Your Contact'
                : accountType === 'seller'
                  ? 'Seller Boutique Registration'
                  : 'Create Customer Account'}
          </h1>
        </div>

        {/* STEP 1: Role Selection */}
        {step === 'role' && (
          <div className="space-y-4">
            <button
              type="button"
              onClick={() => { setAccountType('customer'); setStep('form'); }}
              className="w-full text-left p-5 rounded-[8px] border border-[#F1E3E6] hover:border-[#B76E79] hover:bg-[#FFF8F9] transition-colors flex items-start gap-4"
            >
              <div className="w-11 h-11 rounded-full bg-[#FFF8F9] border border-[#F1E3E6] flex items-center justify-center text-[#B76E79] shrink-0">
                <ShoppingBag className="w-5 h-5" />
              </div>
              <div>
                <h2 className="font-serif text-xl text-[#1A1A1A]">I am a Customer</h2>
                <p className="text-xs text-[#6B6B6B] mt-1">
                  Shop curated women’s fashion, beauty & lifestyle, save wishlists, earn reward points, and track orders.
                </p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => { setAccountType('seller'); setStep('form'); }}
              className="w-full text-left p-5 rounded-[8px] border border-[#F1E3E6] hover:border-[#B76E79] hover:bg-[#FFF8F9] transition-colors flex items-start gap-4"
            >
              <div className="w-11 h-11 rounded-full bg-[#FFF8F9] border border-[#F1E3E6] flex items-center justify-center text-[#B76E79] shrink-0">
                <Store className="w-5 h-5" />
              </div>
              <div>
                <h2 className="font-serif text-xl text-[#1A1A1A]">I am a Seller</h2>
                <p className="text-xs text-[#6B6B6B] mt-1">
                  Open your women’s fashion or beauty boutique, reach shoppers nationwide, and manage payouts.
                </p>
              </div>
            </button>

            <p className="text-center text-xs text-[#6B6B6B] pt-4">
              Already have an account?{' '}
              <Link to="/login" className="text-[#B76E79] font-medium hover:underline">
                Sign In
              </Link>
            </p>
          </div>
        )}

        {/* STEP 2: Details Form */}
        {step === 'form' && (
          <form onSubmit={handleFormNext} className="space-y-4">
            <button
              type="button"
              onClick={() => setStep('role')}
              className="text-xs text-[#6B6B6B] hover:text-[#B76E79] inline-flex items-center gap-1"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Change account type
            </button>

            {accountType === 'seller' && (
              <div>
                <label className="block text-xs uppercase tracking-[0.12em] text-[#6B6B6B] mb-1">Store / Boutique Name *</label>
                <input
                  type="text"
                  required
                  value={storeName}
                  onChange={(e) => setStoreName(e.target.value)}
                  placeholder="e.g. Nila Rose Atelier"
                  className="w-full border border-[#F1E3E6] rounded-[8px] px-3.5 py-2.5 text-sm focus:border-[#B76E79] focus:outline-none"
                />
              </div>
            )}

            <div>
              <label className="block text-xs uppercase tracking-[0.12em] text-[#6B6B6B] mb-1">
                {accountType === 'seller' ? 'Owner Full Name *' : 'Full Name *'}
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Sadia Afrin"
                className="w-full border border-[#F1E3E6] rounded-[8px] px-3.5 py-2.5 text-sm focus:border-[#B76E79] focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs uppercase tracking-[0.12em] text-[#6B6B6B] mb-1">Email *</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full border border-[#F1E3E6] rounded-[8px] px-3.5 py-2.5 text-sm focus:border-[#B76E79] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs uppercase tracking-[0.12em] text-[#6B6B6B] mb-1">Phone *</label>
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+880 17XX-XXXXXX"
                  className="w-full border border-[#F1E3E6] rounded-[8px] px-3.5 py-2.5 text-sm focus:border-[#B76E79] focus:outline-none"
                />
              </div>
            </div>

            {accountType === 'seller' && (
              <>
                <div>
                  <label className="block text-xs uppercase tracking-[0.12em] text-[#6B6B6B] mb-1">Business Address *</label>
                  <input
                    type="text"
                    required
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="House, Road, Area, City"
                    className="w-full border border-[#F1E3E6] rounded-[8px] px-3.5 py-2.5 text-sm focus:border-[#B76E79] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs uppercase tracking-[0.12em] text-[#6B6B6B] mb-1">
                    Trade Licence / NID (Optional)
                  </label>
                  <input
                    type="text"
                    value={tradeLicense}
                    onChange={(e) => setTradeLicense(e.target.value)}
                    placeholder="Optional for faster verification"
                    className="w-full border border-[#F1E3E6] rounded-[8px] px-3.5 py-2.5 text-sm focus:border-[#B76E79] focus:outline-none"
                  />
                </div>
                <p className="text-xs text-[#6B6B6B] bg-[#FFF8F9] border border-[#F1E3E6] rounded-[6px] p-3">
                  Seller accounts start in <strong>Pending Approval</strong> status until verified by Sprinkle Society curation.
                </p>
              </>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs uppercase tracking-[0.12em] text-[#6B6B6B] mb-1">Password *</label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="8+ chars, letters & numbers"
                    className="w-full border border-[#F1E3E6] rounded-[8px] pl-3.5 pr-9 py-2.5 text-sm focus:border-[#B76E79] focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#6B6B6B]"
                    aria-label="Toggle password visibility"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>
              <div>
                <label className="block text-xs uppercase tracking-[0.12em] text-[#6B6B6B] mb-1">Confirm Password *</label>
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Repeat password"
                  className="w-full border border-[#F1E3E6] rounded-[8px] px-3.5 py-2.5 text-sm focus:border-[#B76E79] focus:outline-none"
                />
              </div>
            </div>

            {error && <p className="text-xs text-rose-700 bg-rose-50 border border-rose-200 rounded-[6px] p-2.5">{error}</p>}

            <button type="submit" className="w-full btn-primary py-3 text-xs uppercase tracking-[0.18em]">
              Continue to Verification
            </button>

            <p className="text-center text-xs text-[#6B6B6B] pt-2">
              Already registered?{' '}
              <Link to="/login" className="text-[#B76E79] font-medium hover:underline">
                Sign In
              </Link>
            </p>
          </form>
        )}

        {/* STEP 3: OTP Verification */}
        {step === 'otp' && (
          <form onSubmit={handleVerifyOtp} className="space-y-5 text-center">
            <div className="w-12 h-12 rounded-full bg-[#FFF8F9] border border-[#F1E3E6] flex items-center justify-center mx-auto text-[#B76E79]">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <p className="text-sm text-[#6B6B6B]">
              Enter the 6-digit verification code sent to <strong className="text-[#1A1A1A]">{email}</strong> and{' '}
              <strong className="text-[#1A1A1A]">{phone}</strong>.
            </p>
            <input
              type="text"
              inputMode="numeric"
              maxLength={6}
              value={otpInput}
              onChange={(e) => setOtpInput(e.target.value.replace(/\D/g, ''))}
              placeholder="000000"
              className="w-48 mx-auto text-center tracking-[0.4em] font-medium text-lg border border-[#F1E3E6] rounded-[8px] px-4 py-3 focus:border-[#B76E79] focus:outline-none"
            />
            {error && <p className="text-xs text-rose-700">{error}</p>}
            <button
              type="submit"
              disabled={submitting}
              className="w-full btn-primary py-3 text-xs uppercase tracking-[0.18em]"
            >
              {submitting ? 'Creating Account...' : 'Verify & Complete Registration'}
            </button>
            <div className="flex items-center justify-center gap-4 text-xs">
              <button
                type="button"
                disabled={resendCooldown > 0}
                onClick={issueVerificationCode}
                className="text-[#B76E79] hover:underline disabled:opacity-50"
              >
                {resendCooldown > 0 ? `Resend code in ${resendCooldown}s` : 'Resend Code'}
              </button>
              <span className="text-[#F1E3E6]">|</span>
              <button type="button" onClick={() => setStep('form')} className="text-[#6B6B6B] hover:underline">
                Edit details
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
