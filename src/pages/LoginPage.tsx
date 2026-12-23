import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Lock, Mail, ShieldCheck, Store, User } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { BrandLogo } from '../components/BrandLogo';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

export const LoginPage: React.FC = () => {
  const { login, currentUser, showToast } = useStore();
  const navigate = useNavigate();
  useDocumentTitle('Sign In');

  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [remember, setRemember] = useState(true);
  const [error, setError] = useState('');

  React.useEffect(() => {
    if (currentUser) {
      navigate(
        currentUser.role === 'admin' ? '/admin' : currentUser.role === 'seller' ? '/seller' : '/account',
        { replace: true }
      );
    }
  }, [currentUser, navigate]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!identifier.trim() || !password) {
      setError('Please enter both your email/phone and password.');
      return;
    }
    const res = login(identifier, password);
    if (!res.ok) {
      setError(res.error || 'Sign in failed.');
      return;
    }
    if (res.user) {
      navigate(res.user.role === 'admin' ? '/admin' : res.user.role === 'seller' ? '/seller' : '/account');
    }
  };

  const quickDemoLogin = (email: string, pwd: string) => {
    setIdentifier(email);
    setPassword(pwd);
    const res = login(email, pwd);
    if (res.ok && res.user) {
      navigate(res.user.role === 'admin' ? '/admin' : res.user.role === 'seller' ? '/seller' : '/account');
    }
  };

  return (
    <div className="min-h-[80vh] bg-[#FFF8F9] py-14 px-4">
      <div className="max-w-md mx-auto bg-white border border-[#F1E3E6] rounded-[8px] p-8 sm:p-10">
        <div className="text-center mb-8">
          <div className="flex justify-center mb-4">
            <BrandLogo variant="icon" tone="rose" />
          </div>
          <p className="editorial-label text-[#B76E79]">Welcome Back</p>
          <h1 className="font-serif text-3xl text-[#1A1A1A] mt-1">Sign In to Sprinkle Society</h1>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs uppercase tracking-[0.12em] text-[#6B6B6B] mb-1.5">
              Email or Phone
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-[#6B6B6B] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder="name@example.com or +880 17XX..."
                className="w-full border border-[#F1E3E6] rounded-[8px] pl-10 pr-4 py-2.5 text-sm focus:border-[#B76E79] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs uppercase tracking-[0.12em] text-[#6B6B6B] mb-1.5">Password</label>
            <div className="relative">
              <Lock className="w-4 h-4 text-[#6B6B6B] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full border border-[#F1E3E6] rounded-[8px] pl-10 pr-4 py-2.5 text-sm focus:border-[#B76E79] focus:outline-none"
              />
            </div>
          </div>

          <div className="flex items-center justify-between text-xs">
            <label className="flex items-center gap-2 text-[#6B6B6B] cursor-pointer">
              <input
                type="checkbox"
                checked={remember}
                onChange={(e) => setRemember(e.target.checked)}
                className="accent-[#B76E79]"
              />
              Remember me
            </label>
            <Link to="/forgot-password" className="text-[#B76E79] hover:underline">
              Forgot Password?
            </Link>
          </div>

          {error && <p className="text-xs text-rose-700 bg-rose-50 border border-rose-200 rounded-[6px] p-2.5">{error}</p>}

          <button type="submit" className="w-full btn-primary py-3 text-xs uppercase tracking-[0.18em]">
            Sign In
          </button>
        </form>

        {/* Social Login UI */}
        <div className="mt-6">
          <div className="relative text-center text-[11px] uppercase tracking-[0.16em] text-[#6B6B6B] my-4">
            <span className="bg-white px-3 relative z-10">Or continue with</span>
            <span className="absolute inset-x-0 top-1/2 h-px bg-[#F1E3E6]" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => showToast('Google OAuth UI ready — use a demo account below to test immediately.', 'info')}
              className="btn-secondary py-2.5 text-xs font-medium"
            >
              Google
            </button>
            <button
              type="button"
              onClick={() => showToast('Facebook Login UI ready — use a demo account below to test immediately.', 'info')}
              className="btn-secondary py-2.5 text-xs font-medium"
            >
              Facebook
            </button>
          </div>
        </div>

        {/* Demo Accounts Panel */}
        <div className="mt-7 pt-6 border-t border-[#F1E3E6]">
          <p className="editorial-label text-[#B76E79] mb-3 text-center">Demo Testing Accounts (Click to Sign In)</p>
          <div className="space-y-2 text-xs">
            {[
              {
                role: 'Customer',
                email: 'customer@sprinklesociety.com',
                pwd: 'demo1234',
                icon: User,
                dest: 'My Account',
              },
              {
                role: 'Seller',
                email: 'seller@sprinklesociety.com',
                pwd: 'demo1234',
                icon: Store,
                dest: 'Seller Dashboard',
              },
              {
                role: 'Admin',
                email: 'admin@sprinklesociety.com',
                pwd: 'admin1234',
                icon: ShieldCheck,
                dest: 'Admin Dashboard',
              },
            ].map((acc) => {
              const Icon = acc.icon;
              return (
                <button
                  key={acc.role}
                  type="button"
                  onClick={() => quickDemoLogin(acc.email, acc.pwd)}
                  className="w-full flex items-center justify-between p-3 rounded-[8px] bg-[#FFF8F9] border border-[#F1E3E6] hover:border-[#B76E79] transition-colors text-left"
                >
                  <span className="flex items-center gap-2.5">
                    <Icon className="w-4 h-4 text-[#B76E79] shrink-0" />
                    <span>
                      <strong className="text-[#1A1A1A]">{acc.role}</strong>
                      <span className="block text-[11px] text-[#6B6B6B]">
                        {acc.email} / {acc.pwd}
                      </span>
                    </span>
                  </span>
                  <span className="text-[11px] text-[#B76E79] font-medium shrink-0">{acc.dest} →</span>
                </button>
              );
            })}
          </div>
        </div>

        <p className="mt-6 text-center text-xs text-[#6B6B6B]">
          New to Sprinkle Society?{' '}
          <Link to="/signup" className="text-[#B76E79] font-medium hover:underline">
            Create an Account
          </Link>
        </p>
      </div>
    </div>
  );
};
