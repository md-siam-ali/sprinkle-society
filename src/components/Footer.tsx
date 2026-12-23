import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Mail, MapPin, Phone, ArrowRight } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { BrandLogo } from './BrandLogo';

export const Footer: React.FC = () => {
  const { categories, siteSettings, subscribeNewsletter } = useStore();
  const [email, setEmail] = useState('');
  const [feedback, setFeedback] = useState<string | null>(null);

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    const res = subscribeNewsletter(email);
    setFeedback(res.message);
    if (res.ok) setEmail('');
  };

  return (
    <footer className="bg-[#FFF8F9] border-t border-[#F1E3E6] pb-20 lg:pb-0">
      {/* Newsletter Band */}
      <div className="border-b border-[#F1E3E6]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
          <div className="max-w-xl">
            <p className="editorial-label text-[#B76E79]">Join the Society</p>
            <h3 className="font-serif text-2xl sm:text-3xl text-[#1A1A1A] mt-1.5">
              Receive 15% Off Your First Order & Early Access to Edits
            </h3>
            <p className="text-sm text-[#6B6B6B] mt-2">
              Curated seasonal arrivals, private sales, and stories from women-led ateliers across Bangladesh.
            </p>
          </div>
          <form onSubmit={handleSubscribe} className="w-full lg:w-auto flex flex-col sm:flex-row gap-2.5">
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email address"
              aria-label="Email address for newsletter"
              className="sm:w-72 bg-white border border-[#F1E3E6] rounded-[8px] px-4 py-3 text-sm focus:border-[#B76E79] focus:outline-none"
            />
            <button
              type="submit"
              className="btn-primary px-6 py-3 text-xs uppercase tracking-[0.16em] inline-flex items-center justify-center gap-2 shrink-0"
            >
              Subscribe <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </form>
        </div>
        {feedback && (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-6 -mt-4">
            <p className="text-xs text-[#B76E79] font-medium">{feedback}</p>
          </div>
        )}
      </div>

      {/* Main Footer Grid */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10">
        {/* Brand Column */}
        <div className="lg:col-span-4 space-y-4">
          <BrandLogo variant="full" tone="rose" showTagline />
          <p className="text-sm text-[#6B6B6B] leading-relaxed max-w-sm">
            Bangladesh’s premier women-only luxury fashion and lifestyle multi-vendor marketplace. Celebrating refined
            taste, authentic craft, and women-led boutiques.
          </p>
          <div className="space-y-2 text-xs text-[#6B6B6B] pt-1">
            <p className="flex items-start gap-2">
              <MapPin className="w-4 h-4 text-[#B76E79] shrink-0 mt-0.5" />
              <span>{siteSettings.address}</span>
            </p>
            <p className="flex items-center gap-2">
              <Phone className="w-4 h-4 text-[#B76E79] shrink-0" />
              <span>{siteSettings.contactPhone}</span>
            </p>
            <p className="flex items-center gap-2">
              <Mail className="w-4 h-4 text-[#B76E79] shrink-0" />
              <span>{siteSettings.contactEmail}</span>
            </p>
          </div>
        </div>

        {/* Shop Categories */}
        <div className="lg:col-span-3">
          <h4 className="editorial-label text-[#1A1A1A] mb-4">Departments</h4>
          <ul className="grid grid-cols-2 gap-x-4 gap-y-2 text-sm text-[#6B6B6B]">
            {categories.map((cat) => (
              <li key={cat.id}>
                <Link to={`/category/${cat.slug}`} className="hover:text-[#B76E79] transition-colors">
                  {cat.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Client Care */}
        <div className="lg:col-span-2">
          <h4 className="editorial-label text-[#1A1A1A] mb-4">Client Care</h4>
          <ul className="space-y-2.5 text-sm text-[#6B6B6B]">
            <li>
              <Link to="/track-order" className="hover:text-[#B76E79]">
                Track Your Order
              </Link>
            </li>
            <li>
              <Link to="/size-guide" className="hover:text-[#B76E79]">
                Size Guide
              </Link>
            </li>
            <li>
              <Link to="/shipping-returns" className="hover:text-[#B76E79]">
                Shipping & Returns
              </Link>
            </li>
            <li>
              <Link to="/faq" className="hover:text-[#B76E79]">
                FAQ
              </Link>
            </li>
            <li>
              <Link to="/contact" className="hover:text-[#B76E79]">
                Contact Us
              </Link>
            </li>
          </ul>
        </div>

        {/* The Society & Legal */}
        <div className="lg:col-span-3">
          <h4 className="editorial-label text-[#1A1A1A] mb-4">The Society</h4>
          <ul className="space-y-2.5 text-sm text-[#6B6B6B]">
            <li>
              <Link to="/about" className="hover:text-[#B76E79]">
                About Sprinkle Society
              </Link>
            </li>
            <li>
              <Link to="/become-a-seller" className="text-[#B76E79] font-medium hover:underline">
                Become a Seller
              </Link>
            </li>
            <li>
              <Link to="/blog" className="hover:text-[#B76E79]">
                The Style Journal
              </Link>
            </li>
            <li>
              <Link to="/privacy-policy" className="hover:text-[#B76E79]">
                Privacy Policy
              </Link>
            </li>
            <li>
              <Link to="/terms" className="hover:text-[#B76E79]">
                Terms & Conditions
              </Link>
            </li>
            <li>
              <Link to="/refund-policy" className="hover:text-[#B76E79]">
                Refund Policy
              </Link>
            </li>
          </ul>
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="border-t border-[#F1E3E6] bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#6B6B6B]">
          <p>© {new Date().getFullYear()} Sprinkle Society. Made for Her, Loved by Her. All rights reserved.</p>
          <div className="flex flex-wrap items-center gap-2">
            {['Cash on Delivery', 'bKash', 'Nagad', 'Visa / Mastercard'].map((pm) => (
              <span
                key={pm}
                className="px-2.5 py-1 rounded-[6px] border border-[#F1E3E6] bg-[#FFF8F9] text-[11px] text-[#1A1A1A]"
              >
                {pm}
              </span>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
};
