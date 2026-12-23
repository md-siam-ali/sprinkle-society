import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CheckCircle2, Sparkles, TrendingUp, ShieldCheck, Wallet } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { isStrongPassword } from '../utils/security';

export const BecomeSellerPage: React.FC = () => {
  const { registerSeller } = useStore();
  const navigate = useNavigate();
  useDocumentTitle('Become a Seller');

  const [storeName, setStoreName] = useState('');
  const [ownerName, setOwnerName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [tradeLicense, setTradeLicense] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!storeName.trim() || !ownerName.trim() || !email.includes('@') || phone.length < 10 || !address.trim()) {
      return setError('Please complete all required boutique details.');
    }
    const pwdCheck = isStrongPassword(password);
    if (!pwdCheck.ok) return setError(pwdCheck.error || 'Please choose a stronger password.');

    const res = await registerSeller({
      storeName,
      ownerName,
      email,
      phone,
      address,
      tradeLicense,
      password,
    });
    if (!res.ok) return setError(res.error || 'Registration failed.');
    navigate('/seller');
  };

  return (
    <div>
      {/* Editorial Hero */}
      <section className="bg-[#FFF8F9] border-b border-[#F1E3E6] py-16 lg:py-20">
        <div className="max-w-5xl mx-auto px-4 text-center">
          <p className="editorial-label text-[#B76E79]">Partner With Us</p>
          <h1 className="font-serif text-4xl sm:text-5xl text-[#1A1A1A] mt-2">
            Elevate Your Women’s Brand on Sprinkle Society
          </h1>
          <p className="text-base text-[#6B6B6B] mt-4 max-w-2xl mx-auto leading-relaxed">
            Join Bangladesh’s premier curated women-only fashion, beauty, and lifestyle marketplace. Zero monthly listing
            fees, nationwide logistics, and dedicated editorial spotlights.
          </p>
        </div>
      </section>

      {/* Benefits */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          {[
            { icon: Sparkles, title: '100% Targeted Audience', desc: 'Every visitor shops exclusively for women’s fashion, beauty & lifestyle.' },
            { icon: TrendingUp, title: '10%–14% Fair Commission', desc: 'Pay only when you sell — zero setup charges or monthly storefront rent.' },
            { icon: Wallet, title: 'Fast Local Payouts', desc: 'Withdraw earnings straight to bKash, Nagad, or local bank accounts.' },
            { icon: ShieldCheck, title: 'Dedicated Seller Hub', desc: 'Manage variants, store coupons, invoices, reviews, and live analytics.' },
          ].map((b) => {
            const Icon = b.icon;
            return (
              <div key={b.title} className="bg-white border border-[#F1E3E6] rounded-[8px] p-6">
                <Icon className="w-6 h-6 text-[#B76E79]" />
                <h2 className="font-serif text-xl text-[#1A1A1A] mt-4">{b.title}</h2>
                <p className="text-xs text-[#6B6B6B] mt-2 leading-relaxed">{b.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* How it Works in 4 Steps */}
      <section className="bg-[#FFF8F9] border-y border-[#F1E3E6] py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <p className="editorial-label text-[#B76E79]">Simple Onboarding</p>
            <h2 className="font-serif text-3xl text-[#1A1A1A] mt-1.5">How Selling Works in 4 Steps</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { step: '01', title: 'Apply Online', desc: 'Submit your boutique name, contact, and optional trade licence below.' },
              { step: '02', title: 'Curation Approval', desc: 'Our quality team verifies your women-only brand within 24–48 hours.' },
              { step: '03', title: 'List Collections', desc: 'Upload lookbook photos, BDT pricing, sizes, colours, and stock.' },
              { step: '04', title: 'Ship & Earn', desc: 'Fulfil nationwide orders and request seamless payouts anytime.' },
            ].map((s) => (
              <div key={s.step} className="bg-white border border-[#F1E3E6] rounded-[8px] p-6">
                <span className="font-serif text-3xl text-[#B76E79]">{s.step}</span>
                <h3 className="font-serif text-lg text-[#1A1A1A] mt-2">{s.title}</h3>
                <p className="text-xs text-[#6B6B6B] mt-1.5 leading-relaxed">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Registration Form */}
      <section className="max-w-2xl mx-auto px-4 py-16">
        <div className="bg-white border border-[#F1E3E6] rounded-[8px] p-8 sm:p-10">
          <div className="text-center mb-8">
            <p className="editorial-label text-[#B76E79]">Boutique Application</p>
            <h2 className="font-serif text-3xl text-[#1A1A1A] mt-1">Register Your Store</h2>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs uppercase tracking-[0.12em] text-[#6B6B6B] mb-1">Boutique / Brand Name *</label>
                <input required value={storeName} onChange={(e) => setStoreName(e.target.value)} className="w-full border border-[#F1E3E6] rounded-[8px] px-3.5 py-2.5 text-sm" />
              </div>
              <div>
                <label className="block text-xs uppercase tracking-[0.12em] text-[#6B6B6B] mb-1">Founder / Owner Name *</label>
                <input required value={ownerName} onChange={(e) => setOwnerName(e.target.value)} className="w-full border border-[#F1E3E6] rounded-[8px] px-3.5 py-2.5 text-sm" />
              </div>
              <div>
                <label className="block text-xs uppercase tracking-[0.12em] text-[#6B6B6B] mb-1">Business Email *</label>
                <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="w-full border border-[#F1E3E6] rounded-[8px] px-3.5 py-2.5 text-sm" />
              </div>
              <div>
                <label className="block text-xs uppercase tracking-[0.12em] text-[#6B6B6B] mb-1">Phone Number *</label>
                <input type="tel" required value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+880 17XX-XXXXXX" className="w-full border border-[#F1E3E6] rounded-[8px] px-3.5 py-2.5 text-sm" />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs uppercase tracking-[0.12em] text-[#6B6B6B] mb-1">Studio / Business Address *</label>
                <input required value={address} onChange={(e) => setAddress(e.target.value)} className="w-full border border-[#F1E3E6] rounded-[8px] px-3.5 py-2.5 text-sm" />
              </div>
              <div>
                <label className="block text-xs uppercase tracking-[0.12em] text-[#6B6B6B] mb-1">Trade Licence / NID (Optional)</label>
                <input value={tradeLicense} onChange={(e) => setTradeLicense(e.target.value)} className="w-full border border-[#F1E3E6] rounded-[8px] px-3.5 py-2.5 text-sm" />
              </div>
              <div>
                <label className="block text-xs uppercase tracking-[0.12em] text-[#6B6B6B] mb-1">Account Password *</label>
                <input type="password" required value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Min. 6 characters" className="w-full border border-[#F1E3E6] rounded-[8px] px-3.5 py-2.5 text-sm" />
              </div>
            </div>
            {error && <p className="text-xs text-rose-700">{error}</p>}
            <button type="submit" className="w-full btn-primary py-3.5 text-xs uppercase tracking-[0.18em] inline-flex items-center justify-center gap-2">
              <CheckCircle2 className="w-4 h-4" /> Submit Boutique Application
            </button>
          </form>
        </div>
      </section>
    </div>
  );
};
