import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Eye, EyeOff, Lock, Mail, ShieldCheck, ShoppingBag, Store, ArrowRight } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { IMAGES } from '../data/images';
import { BrandLogo } from '../components/BrandLogo';
import { EditorialImage } from '../components/EditorialImage';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { getLoginLockoutRemainingMs } from '../utils/security';

export const LoginPage: React.FC = () => {
  const { login, currentUser } = useStore();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  useDocumentTitle('Sign In');

  const redirectParam = searchParams.get('redirect') || '';
  const portalParam = searchParams.get('portal') || '';

  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [lockoutSecs, setLockoutSecs] = useState(() => Math.ceil(getLoginLockoutRemainingMs() / 1000));

  useEffect(() => {
    if (lockoutSecs <= 0) return;
    const timer = setInterval(() => {
      const rem = Math.ceil(getLoginLockoutRemainingMs() / 1000);
      setLockoutSecs(rem);
    }, 1000);
    return () => clearInterval(timer);
  }, [lockoutSecs]);

  const getDestination = (role: 'customer' | 'seller' | 'admin') => {
    const defaultDest = role === 'admin' ? '/admin' : role === 'seller' ? '/seller' : '/account';
    if (!redirectParam || !redirectParam.startsWith('/')) return defaultDest;
    // Only honour redirect if the authenticated role is permitted for that path
    if (redirectParam.startsWith('/admin') && role !== 'admin') return defaultDest;
    if (redirectParam.startsWith('/seller') && role !== 'seller') return defaultDest;
    if (redirectParam.startsWith('/account') && role !== 'customer') return defaultDest;
    return redirectParam;
  };

  useEffect(() => {
    if (currentUser) {
      navigate(getDestination(currentUser.role), { replace: true });
    }
  }, [currentUser, navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const trimmedId = identifier.trim();
    if (!trimmedId || !password) {
      setError('Please enter both your email or phone number and password.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await login(trimmedId, password, rememberMe);
      if (!res.ok) {
        setError(res.error || 'Authentication failed.');
        const rem = Math.ceil(getLoginLockoutRemainingMs() / 1000);
        if (rem > 0) setLockoutSecs(rem);
        return;
      }
      if (res.user) {
        navigate(getDestination(res.user.role), { replace: true });
      }
    } finally {
      setSubmitting(false);
    }
  };

  const portalNotice =
    portalParam === 'seller'
      ? 'Please sign in with your verified Seller account to access your Boutique Dashboard.'
      : portalParam === 'admin'
        ? 'Administrator authentication is required to access the Admin Console.'
        : portalParam === 'customer'
          ? 'Please sign in to access your Sprinkle Society account, orders, and wishlist.'
          : '';

  return (
    <div className="relative min-h-[84vh] flex items-center justify-center py-14 px-4 overflow-hidden bg-[#1A1A1A]">
      <EditorialImage
        src={IMAGES.heroMain}
        alt="Sprinkle Society Editorial Backdrop"
        className="absolute inset-0 w-full h-full object-cover object-center"
      />
      <div className="absolute inset-0 bg-[#1A1A1A]/55 backdrop-blur-[2px]" />
      <div className="relative z-10 w-full max-w-md mx-auto bg-white/97 backdrop-blur border border-[#F1E3E6] rounded-[10px] shadow-2xl p-8 sm:p-10">
        <div className="text-center mb-7">
          <div className="flex justify-center mb-4">
            <BrandLogo variant="icon" tone="rose" />
          </div>
          <p className="editorial-label text-[#B76E79]">Secure Sign In</p>
          <h1 className="font-serif text-3xl text-[#1A1A1A] mt-1">Sign In to Sprinkle Society</h1>
          <p className="text-xs text-[#6B6B6B] mt-2">
            Enter your registered credentials to access your personal dashboard.
          </p>
        </div>

        {portalNotice && (
          <div className="mb-5 p-3.5 rounded-[8px] bg-[#FFF8F9] border border-[#B76E79]/40 text-xs text-[#1A1A1A] flex items-start gap-2.5">
            <ShieldCheck className="w-4 h-4 text-[#B76E79] shrink-0 mt-0.5" />
            <span>{portalNotice}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <div>
            <label htmlFor="login-identifier" className="block text-xs uppercase tracking-[0.12em] text-[#6B6B6B] mb-1.5">
              Email or Phone
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-[#6B6B6B] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                id="login-identifier"
                type="text"
                autoComplete="username"
                required
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder="name@example.com or +880 17XX..."
                className="w-full border border-[#F1E3E6] rounded-[8px] pl-10 pr-4 py-2.5 text-sm focus:border-[#B76E79] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label htmlFor="login-password" className="block text-xs uppercase tracking-[0.12em] text-[#6B6B6B] mb-1.5">
              Password
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-[#6B6B6B] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                id="login-password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                className="w-full border border-[#F1E3E6] rounded-[8px] pl-10 pr-10 py-2.5 text-sm focus:border-[#B76E79] focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#6B6B6B] hover:text-[#1A1A1A]"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between text-xs">
            <label className="flex items-center gap-2 text-[#6B6B6B] cursor-pointer">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="accent-[#B76E79]"
              />
              Keep me signed in
            </label>
            <Link to="/forgot-password" className="text-[#B76E79] hover:underline">
              Forgot Password?
            </Link>
          </div>

          {error && (
            <div role="alert" className="text-xs text-rose-700 bg-rose-50 border border-rose-200 rounded-[6px] p-3">
              {error}
            </div>
          )}

          {lockoutSecs > 0 && (
            <p className="text-xs text-rose-700 text-center">
              Sign-in temporarily paused for security. Try again in {lockoutSecs}s.
            </p>
          )}

          <button
            type="submit"
            disabled={submitting || lockoutSecs > 0}
            className="w-full btn-primary py-3 text-xs uppercase tracking-[0.18em]"
          >
            {submitting ? 'Verifying...' : 'Sign In'}
          </button>
        </form>

        {/* Registration Portals — Direct to Sign-Up Forms, Never Dashboards */}
        <div className="mt-8 pt-6 border-t border-[#F1E3E6]">
          <p className="editorial-label text-[#B76E79] mb-3 text-center">New to Sprinkle Society?</p>
          <div className="space-y-2.5 text-xs">
            <Link
              to="/signup?role=customer"
              className="w-full flex items-center justify-between p-3.5 rounded-[8px] bg-[#FFF8F9] border border-[#F1E3E6] hover:border-[#B76E79] transition-colors"
            >
              <span className="flex items-center gap-2.5">
                <ShoppingBag className="w-4 h-4 text-[#B76E79] shrink-0" />
                <span>
                  <strong className="text-[#1A1A1A] block">Create Customer Account</strong>
                  <span className="text-[11px] text-[#6B6B6B]">Shop, track orders & earn reward points</span>
                </span>
              </span>
              <span className="text-[11px] text-[#B76E79] font-medium inline-flex items-center gap-1 shrink-0">
                Register <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </Link>

            <Link
              to="/signup?role=seller"
              className="w-full flex items-center justify-between p-3.5 rounded-[8px] bg-[#FFF8F9] border border-[#F1E3E6] hover:border-[#B76E79] transition-colors"
            >
              <span className="flex items-center gap-2.5">
                <Store className="w-4 h-4 text-[#B76E79] shrink-0" />
                <span>
                  <strong className="text-[#1A1A1A] block">Register as a Seller</strong>
                  <span className="text-[11px] text-[#6B6B6B]">Apply to open your women’s boutique</span>
                </span>
              </span>
              <span className="text-[11px] text-[#B76E79] font-medium inline-flex items-center gap-1 shrink-0">
                Apply <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};
