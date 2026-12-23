import React, { useState, useRef, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Search,
  Heart,
  ShoppingBag,
  User,
  Menu,
  X,
  ChevronDown,
  ChevronRight,
  Home,
  LayoutGrid,
  Sparkles,
  Store,
  ShieldCheck,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { useUI } from '../context/UIContext';
import { CURATED_COLLECTIONS } from '../data/categories';
import { AnimatePresence, motion } from 'framer-motion';
import { LUXURY_EASE } from './MotionPrimitives';
import { BrandLogo } from './BrandLogo';
import { formatBDT, getEffectivePrice } from '../utils/format';

export const Header: React.FC = () => {
  const {
    categories,
    products,
    cart,
    wishlist,
    currentUser,
    siteSettings,
  } = useStore();
  const { openMiniCart } = useUI();
  const navigate = useNavigate();
  const location = useLocation();

  const [megaOpen, setMegaOpen] = useState(false);
  const [activeMegaCat, setActiveMegaCat] = useState(categories[0]?.slug || 'dresses');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const searchRef = useRef<HTMLDivElement>(null);

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const accountLink =
    currentUser?.role === 'admin'
      ? '/admin'
      : currentUser?.role === 'seller'
        ? '/seller'
        : currentUser
          ? '/account'
          : '/login';

  const liveSuggestions =
    searchQuery.trim().length >= 2
      ? products
          .filter(
            (p) =>
              p.isActive &&
              p.approvalStatus === 'approved' &&
              (p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                p.categorySlug.toLowerCase().includes(searchQuery.toLowerCase()) ||
                p.subCategorySlug.toLowerCase().includes(searchQuery.toLowerCase()))
          )
          .slice(0, 5)
      : [];

  useEffect(() => {
    setMegaOpen(false);
    setMobileMenuOpen(false);
    setSearchOpen(false);
  }, [location.pathname, location.search]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setSearchOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    navigate(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
    setSearchOpen(false);
  };

  const selectedMegaCategory = categories.find((c) => c.slug === activeMegaCat) || categories[0];

  return (
    <>
      {/* Top Announcement Bar */}
      <div className="bg-[#B76E79] text-white text-[11px] sm:text-xs tracking-[0.14em] uppercase py-2 px-4 text-center">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
          <span className="hidden md:inline text-white/85">Women-Only Curated Marketplace</span>
          <p className="mx-auto font-normal">{siteSettings.announcementText}</p>
          <div className="hidden md:flex items-center gap-4 text-[11px]">
            <Link to="/track-order" className="hover:underline underline-offset-4">
              Track Order
            </Link>
            <Link to="/become-a-seller" className="hover:underline underline-offset-4">
              Sell With Us
            </Link>
          </div>
        </div>
      </div>

      {/* Main Sticky Header */}
      <header
        className="sticky top-0 z-50 bg-white/95 backdrop-blur border-b border-[#F1E3E6]"
        onMouseLeave={() => setMegaOpen(false)}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="h-[74px] flex items-center justify-between gap-4">
            {/* Mobile Menu Button */}
            <div className="flex items-center gap-2 lg:hidden">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                className="p-2 -ml-2 text-[#1A1A1A] hover:text-[#B76E79]"
                aria-label="Open navigation menu"
              >
                <Menu className="w-5 h-5" />
              </button>
            </div>

            {/* Logo */}
            <Link to="/" className="shrink-0" aria-label="Sprinkle Society Home">
              <span className="hidden sm:inline-flex">
                <BrandLogo variant="full" tone="rose" />
              </span>
              <span className="inline-flex sm:hidden items-center gap-2">
                <BrandLogo variant="icon" tone="rose" />
                <span className="font-serif text-sm tracking-[0.18em] uppercase text-[#1A1A1A]">
                  SPRINKLE
                </span>
              </span>
            </Link>

            {/* Desktop Primary Navigation */}
            <nav className="hidden lg:flex items-center gap-7 text-[12.5px] tracking-[0.16em] uppercase text-[#1A1A1A]">
              <button
                type="button"
                onMouseEnter={() => setMegaOpen(true)}
                onClick={() => setMegaOpen((o) => !o)}
                className={`inline-flex items-center gap-1 py-6 transition-colors ${
                  megaOpen ? 'text-[#B76E79]' : 'hover:text-[#B76E79]'
                }`}
              >
                Categories
                <ChevronDown className={`w-3.5 h-3.5 transition-transform ${megaOpen ? 'rotate-180' : ''}`} />
              </button>
              <Link to="/shop" className="py-6 hover:text-[#B76E79] transition-colors">
                Shop All
              </Link>
              <Link to="/collection/new-arrivals" className="py-6 hover:text-[#B76E79] transition-colors">
                New In
              </Link>
              <Link to="/collection/eid-edit" className="py-6 hover:text-[#B76E79] transition-colors">
                Eid Edit
              </Link>
              <Link to="/collection/wedding-edit" className="py-6 hover:text-[#B76E79] transition-colors">
                Wedding
              </Link>
              <Link to="/collection/sale-clearance" className="py-6 text-[#B76E79] font-medium hover:text-[#9B5862]">
                Sale
              </Link>
              <Link to="/blog" className="py-6 hover:text-[#B76E79] transition-colors">
                Journal
              </Link>
            </nav>

            {/* Action Icons */}
            <div className="flex items-center gap-1.5 sm:gap-3">
              {/* Live Search */}
              <div ref={searchRef} className="relative">
                <button
                  type="button"
                  onClick={() => setSearchOpen((v) => !v)}
                  className="p-2 text-[#1A1A1A] hover:text-[#B76E79] transition-colors"
                  aria-label="Search products"
                >
                  <Search className="w-[19px] h-[19px]" />
                </button>

                {searchOpen && (
                  <div className="absolute right-0 mt-2 w-[300px] sm:w-[390px] bg-white border border-[#F1E3E6] rounded-[8px] shadow-lg p-3.5 z-50">
                    <form onSubmit={handleSearchSubmit} className="flex items-center gap-2">
                      <input
                        type="search"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Search dresses, Jamdani, serum, bags..."
                        autoFocus
                        className="flex-1 text-sm border border-[#F1E3E6] rounded-[8px] px-3 py-2 focus:border-[#B76E79] focus:outline-none"
                      />
                      <button type="submit" className="btn-primary px-3.5 py-2 text-xs uppercase tracking-wider">
                        Go
                      </button>
                    </form>

                    {liveSuggestions.length > 0 && (
                      <div className="mt-3 border-t border-[#F1E3E6] pt-2.5 space-y-2">
                        <p className="text-[10px] uppercase tracking-[0.16em] text-[#6B6B6B]">Suggestions</p>
                        {liveSuggestions.map((p) => (
                          <Link
                            key={p.id}
                            to={`/product/${p.slug}`}
                            className="flex items-center gap-3 p-1.5 rounded-[6px] hover:bg-[#FFF8F9]"
                          >
                            <img
                              src={p.images[0]}
                              alt={p.name}
                              className="w-10 h-12 object-cover rounded-[4px] bg-[#FFF8F9]"
                            />
                            <div className="min-w-0 flex-1">
                              <p className="text-xs font-medium text-[#1A1A1A] truncate">{p.name}</p>
                              <p className="text-xs text-[#B76E79]">{formatBDT(getEffectivePrice(p.price, p.discountPrice))}</p>
                            </div>
                          </Link>
                        ))}
                      </div>
                    )}

                    {searchQuery.trim().length < 2 && (
                      <div className="mt-3 pt-2 border-t border-[#F1E3E6]">
                        <p className="text-[10px] uppercase tracking-[0.16em] text-[#6B6B6B] mb-2">Popular Searches</p>
                        <div className="flex flex-wrap gap-1.5">
                          {['Jamdani', 'Silk Dress', 'Pearl', 'Serum', 'Heels', 'Abaya'].map((term) => (
                            <button
                              key={term}
                              type="button"
                              onClick={() => navigate(`/search?q=${encodeURIComponent(term)}`)}
                              className="text-xs px-2.5 py-1 rounded-[6px] bg-[#FFF8F9] border border-[#F1E3E6] text-[#1A1A1A] hover:border-[#B76E79]"
                            >
                              {term}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>

              <Link
                to="/wishlist"
                className="relative p-2 text-[#1A1A1A] hover:text-[#B76E79] transition-colors"
                aria-label="Wishlist"
              >
                <Heart className="w-[19px] h-[19px]" />
                {wishlist.length > 0 && (
                  <span className="absolute top-0.5 right-0.5 min-w-[16px] h-4 px-1 rounded-full bg-[#B76E79] text-white text-[10px] flex items-center justify-center">
                    {wishlist.length}
                  </span>
                )}
              </Link>

              <button
                type="button"
                onClick={openMiniCart}
                className="relative p-2 text-[#1A1A1A] hover:text-[#B76E79] transition-colors"
                aria-label="Open Shopping Bag"
              >
                <ShoppingBag className="w-[19px] h-[19px]" />
                {cartCount > 0 && (
                  <motion.span
                    key={cartCount}
                    initial={{ scale: 0.6 }}
                    animate={{ scale: 1 }}
                    transition={{ type: 'spring', stiffness: 450, damping: 18 }}
                    className="absolute top-0.5 right-0.5 min-w-[16px] h-4 px-1 rounded-full bg-[#B76E79] text-white text-[10px] flex items-center justify-center"
                  >
                    {cartCount}
                  </motion.span>
                )}
              </button>

              <Link
                to={accountLink}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-[8px] border border-transparent hover:border-[#F1E3E6] hover:bg-[#FFF8F9] text-[#1A1A1A] hover:text-[#B76E79] transition-colors"
                aria-label="Account"
              >
                {currentUser?.role === 'admin' ? (
                  <ShieldCheck className="w-[18px] h-[18px] text-[#B76E79]" />
                ) : currentUser?.role === 'seller' ? (
                  <Store className="w-[18px] h-[18px] text-[#B76E79]" />
                ) : (
                  <User className="w-[18px] h-[18px]" />
                )}
                <span className="hidden xl:inline text-xs font-medium max-w-[96px] truncate">
                  {currentUser
                    ? currentUser.role === 'admin'
                      ? 'Admin'
                      : currentUser.role === 'seller'
                        ? 'Seller Hub'
                        : currentUser.name.split(' ')[0]
                    : 'Sign In'}
                </span>
              </Link>
            </div>
          </div>
        </div>

        {/* Desktop 12-Category Editorial Mega Menu */}
        <AnimatePresence>
        {megaOpen && (
          <motion.div
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.22, ease: LUXURY_EASE }}
            className="hidden lg:block absolute left-0 right-0 top-full bg-white border-b border-[#F1E3E6] shadow-lg"
          >
            <div className="max-w-7xl mx-auto px-8 py-8 grid grid-cols-12 gap-8">
              {/* Left Column: 12 Main Categories */}
              <div className="col-span-3 border-r border-[#F1E3E6] pr-4 max-h-[420px] overflow-y-auto">
                <p className="editorial-label text-[#B76E79] mb-3">12 Women’s Departments</p>
                <ul className="space-y-1">
                  {categories.map((cat) => (
                    <li key={cat.id}>
                      <Link
                        to={`/category/${cat.slug}`}
                        onMouseEnter={() => setActiveMegaCat(cat.slug)}
                        className={`flex items-center justify-between px-3 py-2 rounded-[6px] text-sm transition-colors ${
                          activeMegaCat === cat.slug
                            ? 'bg-[#FFF8F9] text-[#B76E79] font-medium'
                            : 'text-[#1A1A1A] hover:bg-[#FFF8F9]'
                        }`}
                      >
                        <span>{cat.name}</span>
                        <ChevronRight className="w-3.5 h-3.5 opacity-60" />
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Middle Column: Sub-categories */}
              <div className="col-span-5">
                {selectedMegaCategory && (
                  <>
                    <div className="flex items-baseline justify-between mb-4">
                      <h3 className="font-serif text-xl text-[#1A1A1A]">{selectedMegaCategory.name}</h3>
                      <Link
                        to={`/category/${selectedMegaCategory.slug}`}
                        className="text-xs uppercase tracking-[0.14em] text-[#B76E79] hover:underline"
                      >
                        View All →
                      </Link>
                    </div>
                    <p className="text-xs text-[#6B6B6B] mb-5 leading-relaxed">{selectedMegaCategory.description}</p>
                    <div className="grid grid-cols-2 gap-2.5">
                      {selectedMegaCategory.subCategories.map((sub) => (
                        <Link
                          key={sub.id}
                          to={`/category/${selectedMegaCategory.slug}?sub=${sub.slug}`}
                          className="text-sm text-[#1A1A1A] hover:text-[#B76E79] py-1.5 border-b border-[#F1E3E6]/60 transition-colors"
                        >
                          {sub.name}
                        </Link>
                      ))}
                    </div>
                  </>
                )}
              </div>

              {/* Right Column: Curated Edits */}
              <div className="col-span-4 bg-[#FFF8F9] rounded-[8px] p-5 border border-[#F1E3E6]">
                <p className="editorial-label text-[#B76E79] flex items-center gap-1.5 mb-3">
                  <Sparkles className="w-3.5 h-3.5" />
                  Curated Collections
                </p>
                <div className="grid grid-cols-2 gap-x-4 gap-y-2 text-xs">
                  {CURATED_COLLECTIONS.map((col) => (
                    <Link
                      key={col.id}
                      to={`/collection/${col.slug}`}
                      className="text-[#1A1A1A] hover:text-[#B76E79] py-1 transition-colors"
                    >
                      {col.name}
                    </Link>
                  ))}
                </div>
                <div className="mt-5 pt-4 border-t border-[#F1E3E6] flex items-center justify-between">
                  <Link to="/become-a-seller" className="text-xs font-medium text-[#B76E79] hover:underline">
                    Open Your Boutique →
                  </Link>
                  <Link to="/size-guide" className="text-xs text-[#6B6B6B] hover:text-[#1A1A1A]">
                    Size Guide
                  </Link>
                </div>
              </div>
            </div>
          </motion.div>
        )}
        </AnimatePresence>
      </header>

      {/* Mobile Slide-Over Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-[80] lg:hidden">
          <div className="fixed inset-0 bg-black/40" onClick={() => setMobileMenuOpen(false)} />
          <div className="fixed inset-y-0 left-0 w-[86%] max-w-sm bg-white shadow-xl flex flex-col">
            <div className="p-4 border-b border-[#F1E3E6] flex items-center justify-between">
              <BrandLogo variant="full" tone="rose" />
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                className="p-2 text-[#6B6B6B]"
                aria-label="Close menu"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-5 space-y-6">
              <div>
                <p className="editorial-label text-[#B76E79] mb-3">Shop by Department</p>
                <div className="space-y-1">
                  {categories.map((cat) => (
                    <Link
                      key={cat.id}
                      to={`/category/${cat.slug}`}
                      className="flex items-center justify-between py-2 text-sm text-[#1A1A1A] border-b border-[#F1E3E6]/60"
                    >
                      <span>{cat.name}</span>
                      <ChevronRight className="w-4 h-4 text-[#B76E79]" />
                    </Link>
                  ))}
                </div>
              </div>

              <div>
                <p className="editorial-label text-[#B76E79] mb-3">Curated Edits</p>
                <div className="flex flex-wrap gap-2">
                  {CURATED_COLLECTIONS.map((c) => (
                    <Link
                      key={c.id}
                      to={`/collection/${c.slug}`}
                      className="text-xs px-3 py-1.5 rounded-[6px] bg-[#FFF8F9] border border-[#F1E3E6] text-[#1A1A1A]"
                    >
                      {c.name}
                    </Link>
                  ))}
                </div>
              </div>

              <div className="pt-2 space-y-2 text-sm">
                <Link to="/track-order" className="block py-1.5 text-[#1A1A1A]">
                  Track Order
                </Link>
                <Link to="/become-a-seller" className="block py-1.5 text-[#B76E79] font-medium">
                  Become a Seller
                </Link>
                <Link to="/blog" className="block py-1.5 text-[#1A1A1A]">
                  The Journal
                </Link>
                <Link to="/faq" className="block py-1.5 text-[#1A1A1A]">
                  FAQ & Help
                </Link>
                <Link to="/contact" className="block py-1.5 text-[#1A1A1A]">
                  Contact Concierge
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Mobile Bottom Navigation Bar */}
      <nav
        aria-label="Mobile quick navigation"
        className="lg:hidden fixed bottom-0 inset-x-0 z-50 bg-white border-t border-[#F1E3E6] px-2 py-1.5"
      >
        <div className="grid grid-cols-5 text-[10.5px]">
          {[
            { to: '/', label: 'Home', icon: Home },
            { to: '/shop', label: 'Shop', icon: LayoutGrid },
            { to: '/wishlist', label: 'Wishlist', icon: Heart, badge: wishlist.length },
            { to: '/cart', label: 'Cart', icon: ShoppingBag, badge: cartCount },
            { to: accountLink, label: 'Account', icon: User },
          ].map((item) => {
            const active =
              item.to === '/'
                ? location.pathname === '/'
                : location.pathname.startsWith(item.to);
            const Icon = item.icon;
            return (
              <Link
                key={item.label}
                to={item.to}
                className={`relative flex flex-col items-center justify-center py-1 gap-0.5 ${
                  active ? 'text-[#B76E79] font-medium' : 'text-[#6B6B6B]'
                }`}
              >
                <span className="relative">
                  <Icon className="w-5 h-5" />
                  {item.badge ? (
                    <span className="absolute -top-1.5 -right-2 min-w-[15px] h-[15px] px-1 rounded-full bg-[#B76E79] text-white text-[9px] flex items-center justify-center">
                      {item.badge}
                    </span>
                  ) : null}
                </span>
                <span>{item.label}</span>
              </Link>
            );
          })}
        </div>
      </nav>
    </>
  );
};
