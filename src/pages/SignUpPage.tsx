import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { ShoppingBag, Store, CheckCircle2, ArrowLeft } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { BrandLogo } from '../components/BrandLogo';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

export const SignUpPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const initialRole = searchParams.get('role') === 'seller' ? 'seller' : 'customer';
  const { registerCustomer, registerSeller, showToast } = useStore();
  const navigate = useNavigate();
  useDocumentTitle('Create Account');

  const [step, setStep] = useState<'role' | 'form' | 'otp'>(searchParams.get('role') ? 'form' : 'role');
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
  const [otp, setOtp] = useState('');
  const [error, setError] = useState('');

  const handleFormNext = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (accountType === 'seller' && !storeName.trim()) return setError('Store name is required.');
    if (!name.trim()) return setError(accountType === 'seller' ? 'Owner name is required.' : 'Full name is required.');
    if (!email.includes('@')) return setError('Please enter a valid email address.');
    if (phone.trim().length < 10) return setError('Please enter a valid phone number.');
    if (accountType === 'seller' && !address.trim()) return setError('Business address is required.');
    if (password.length < 6) return setError('Password must be at least 6 characters.');
    if (password !== confirmPassword) return setError('Passwords do not match.');

    showToast('Verification OTP sent! Use demo code 123456.', 'info');
    setStep('otp');
  };

  const handleVerifyOtp = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (otp.trim() !== '123456') {
      return setError('Invalid OTP code. For demo verification, enter 123456.');
    }

    if (accountType === 'customer') {
      const res = registerCustomer({ name, email, phone, password });
      if (!res.ok) return setError(res.error || 'Could not create account.');
      navigate('/account');
    } else {
      const res = registerSeller({
        storeName,
        ownerName: name,
        email,
        phone,
        address,
        tradeLicense,
        password,
      });
      if (!res.ok) return setError(res.error || 'Could not submit seller application.');
      navigate('/seller');
    }
  };

  return (
    <div className="min-h-[80vh] bg-[#FFF8F9] py-14 px-4">
      <div className="max-w-lg mx-auto bg-white border border-[#F1E3E6] rounded-[8px] p-8 sm:p-10">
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
                  Open your women’s fashion or beauty boutique, reach thousands of shoppers nationwide, and manage payouts.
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
                  Note: Seller boutiques enter <strong>Pending Approval</strong> status until verified by Sprinkle Society Admin.
                </p>
              </>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs uppercase tracking-[0.12em] text-[#6B6B6B] mb-1">Password *</label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Min. 6 characters"
                  className="w-full border border-[#F1E3E6] rounded-[8px] px-3.5 py-2.5 text-sm focus:border-[#B76E79] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs uppercase tracking-[0.12em] text-[#6B6B6B] mb-1">Confirm Password *</label>
                <input
                  type="password"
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

            {accountType === 'customer' && (
              <div className="pt-2 grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => showToast('Google Sign-Up UI ready — complete the form to register locally.', 'info')}
                  className="btn-secondary py-2 text-xs"
                >
                  Continue with Google
                </button>
                <button
                  type="button"
                  onClick={() => showToast('Facebook Sign-Up UI ready — complete the form to register locally.', 'info')}
                  className="btn-secondary py-2 text-xs"
                >
                  Continue with Facebook
                </button>
              </div>
            )}
          </form>
        )}

        {/* STEP 3: OTP Verification */}
        {step === 'otp' && (
          <form onSubmit={handleVerifyOtp} className="space-y-5 text-center">
            <div className="w-12 h-12 rounded-full bg-[#FFF8F9] border border-[#F1E3E6] flex items-center justify-center mx-auto text-[#B76E79]">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <p className="text-sm text-[#6B6B6B]">
              We sent a 6-digit verification code to <strong className="text-[#1A1A1A]">{email}</strong> and{' '}
              <strong className="text-[#1A1A1A]">{phone}</strong>.
            </p>
            <p className="text-xs text-[#B76E79] bg-[#FFF8F9] border border-[#F1E3E6] rounded-[6px] py-2">
              Demo Verification OTP: <strong>123456</strong>
            </p>
            <input
              type="text"
              maxLength={6}
              value={otp}
              onChange={(e) => setOtp(e.target.value)}
              placeholder="Enter 6-digit OTP"
              className="w-48 mx-auto text-center tracking-[0.4em] font-medium text-lg border border-[#F1E3E6] rounded-[8px] px-4 py-3 focus:border-[#B76E79] focus:outline-none"
            />
            {error && <p className="text-xs text-rose-700">{error}</p>}
            <button type="submit" className="w-full btn-primary py-3 text-xs uppercase tracking-[0.18em]">
              Verify & Complete Registration
            </button>
            <button type="button" onClick={() => setStep('form')} className="text-xs text-[#6B6B6B] hover:underline">
              Back to details
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
