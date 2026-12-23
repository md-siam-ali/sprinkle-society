import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import useEmblaCarousel from 'embla-carousel-react';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Clock,
  ShieldCheck,
  Sparkles,
  Star,
  Truck,
  RefreshCw,
  Instagram,
  Store,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { CURATED_COLLECTIONS } from '../data/categories';
import { ProductCard } from '../components/ProductCard';
import { EditorialImage } from '../components/EditorialImage';
import { EditorialCarousel } from '../components/EditorialCarousel';
import {
  EditorialReveal,
  EditorialStagger,
  EditorialStaggerItem,
  LUXURY_EASE,
} from '../components/MotionPrimitives';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { IMAGES } from '../data/images';

export const HomePage: React.FC = () => {
  const { categories, products, sellers, reviews, banners, siteSettings } = useStore();
  useDocumentTitle(siteSettings.seoTitle, siteSettings.seoDescription);

  const liveProducts = products.filter((p) => p.isActive && p.approvalStatus === 'approved');
  const newArrivals = liveProducts.filter((p) => p.collections.includes('new-arrivals')).slice(0, 10);
  const bestSellers = [...liveProducts].sort((a, b) => b.soldCount - a.soldCount).slice(0, 4);
  const flashSaleProducts = liveProducts.filter((p) => p.isFlashSale).slice(0, 4);
  const beautyProducts = liveProducts
    .filter((p) => ['beauty-makeup', 'skincare-hair', 'fragrance'].includes(p.categorySlug))
    .slice(0, 4);
  const featuredSellers = sellers.filter((s) => s.status === 'approved').slice(0, 6);
  const primaryHero = banners.find((b) => b.isActive) || banners[0];

  const heroSlides = [
    {
      eyebrow: primaryHero?.eyebrow || 'Autumn / Festive 2026',
      title: primaryHero?.title || 'Quiet Elegance, Woven for Her',
      subtitle:
        primaryHero?.subtitle ||
        'Discover curated dresses, handloom Dhakai Jamdani, fine pearls, and botanical beauty from Bangladesh’s finest women-led boutiques.',
      ctaLabel: primaryHero?.ctaLabel || 'Explore New Arrivals',
      ctaLink: primaryHero?.ctaLink || '/collection/new-arrivals',
      image: primaryHero?.image || IMAGES.heroMain,
      imagePos: 'object-center',
      badge: 'Made for Her, Loved by Her',
    },
    {
      eyebrow: 'Heritage Festive Edit',
      title: 'Effortless Silhouettes & Festive Grace',
      subtitle:
        'Handwoven blush Jamdani sarees, airy silk midis, zari-trimmed salwar sets, and artisanal rose attars crafted for celebration.',
      ctaLabel: 'Explore the Eid Edit',
      ctaLink: '/collection/eid-edit',
      image: IMAGES.heroSecond,
      imagePos: 'object-[center_22%]',
      badge: 'Artisanal Bangladesh',
    },
    {
      eyebrow: 'Bridal & Reception Couture',
      title: 'Timeless Blush Bridal Silhouettes',
      subtitle:
        'Hand-worked zardozi lehengas, freshwater pearl reception gowns, and kundan heirloom sets tailored for unforgettable evenings.',
      ctaLabel: 'Shop Wedding Edit',
      ctaLink: '/collection/wedding-edit',
      image: IMAGES.bannerWedding,
      imagePos: 'object-[center_20%]',
      badge: 'Atelier Couture',
    },
  ];

  const [heroRef, heroApi] = useEmblaCarousel({ loop: true });
  const [activeSlide, setActiveSlide] = useState(0);

  const onHeroSelect = useCallback(() => {
    if (!heroApi) return;
    setActiveSlide(heroApi.selectedScrollSnap());
  }, [heroApi]);

  useEffect(() => {
    if (!heroApi) return;
    onHeroSelect();
    heroApi.on('select', onHeroSelect);
    const auto = setInterval(() => heroApi.scrollNext(), 6500);
    return () => {
      clearInterval(auto);
      heroApi.off('select', onHeroSelect);
    };
  }, [heroApi, onHeroSelect]);

  // Live Flash Sale Countdown
  const [timeLeft, setTimeLeft] = useState({ hours: 7, minutes: 42, seconds: 19 });
  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev.seconds > 0) return { ...prev, seconds: prev.seconds - 1 };
        if (prev.minutes > 0) return { ...prev, minutes: prev.minutes - 1, seconds: 59 };
        if (prev.hours > 0) return { hours: prev.hours - 1, minutes: 59, seconds: 59 };
        return { hours: 11, minutes: 59, seconds: 59 };
      });
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const lookbookTiles = [
    { img: IMAGES.ethnic1, label: 'Dhakai Muslin Jamdani', link: '/product/dhakai-blush-muslin-jamdani-saree' },
    { img: IMAGES.dress1, label: 'Rosewood Organza Midi', link: '/product/rosewood-silk-draped-midi-dress' },
    { img: IMAGES.bags1, label: 'Margaux Handbag', link: '/product/margaux-structured-rosewood-handbag' },
    { img: IMAGES.jewellery1, label: 'Lumina Crescent Necklace', link: '/product/lumina-crescent-layered-gold-necklace' },
    { img: IMAGES.beauty1, label: 'Velvet Crimson Lip Duo', link: '/product/velvet-rosewood-matte-lipstick' },
    { img: IMAGES.shoes1, label: 'Camille Ivory Heels', link: '/product/camille-ivory-pointed-court-heels' },
  ];

  return (
    <div className="bg-white">
      {/* 1. Full-Bleed Background-Image Editorial Hero Carousel */}
      <section className="relative overflow-hidden bg-[#1A1A1A] border-b border-[#F1E3E6]">
        <div className="overflow-hidden" ref={heroRef}>
          <div className="flex">
            {heroSlides.map((slide, idx) => (
              <div
                key={idx}
                className="flex-[0_0_100%] min-w-0 relative h-[560px] sm:h-[640px] md:h-[700px] lg:h-[82vh] lg:min-h-[650px] lg:max-h-[860px] flex items-center"
              >
                {/* Full-Bleed Background Image (framed so subject never cuts off) */}
                <motion.div
                  key={`bg-${idx}-${activeSlide === idx}`}
                  initial={{ scale: 1.04 }}
                  animate={{ scale: 1 }}
                  transition={{ duration: 1.3, ease: LUXURY_EASE }}
                  className="absolute inset-0"
                >
                  <EditorialImage
                    src={slide.image}
                    alt={slide.title}
                    className={`w-full h-full object-cover ${slide.imagePos}`}
                  />
                </motion.div>

                {/* Refined Editorial Scrim for Crisp Typography Contrast */}
                <div className="absolute inset-0 bg-gradient-to-r from-[#1A1A1A]/70 via-[#1A1A1A]/32 to-transparent" />
                <div className="absolute inset-0 bg-gradient-to-t from-[#1A1A1A]/45 via-transparent to-[#1A1A1A]/10" />

                {/* Foreground Editorial Content */}
                <div className="relative z-10 max-w-7xl mx-auto w-full px-6 sm:px-10 lg:px-12 py-14 lg:py-20">
                  <motion.div
                    key={`content-${idx}-${activeSlide === idx}`}
                    initial={{ opacity: 0, y: 22 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.75, ease: LUXURY_EASE }}
                    className="max-w-2xl text-white"
                  >
                    <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-[8px] bg-white/12 backdrop-blur-md border border-white/25 text-[11px] uppercase tracking-[0.22em] text-white">
                      <Sparkles className="w-3.5 h-3.5 text-[#F1E3E6]" />
                      {slide.eyebrow}
                    </span>

                    <h1 className="font-serif text-4xl sm:text-5xl lg:text-[62px] leading-[1.08] text-white mt-5 drop-shadow-xs">
                      {slide.title}
                    </h1>

                    <p className="text-base sm:text-lg text-white/88 mt-5 max-w-xl leading-relaxed font-light">
                      {slide.subtitle}
                    </p>

                    <div className="mt-9 flex flex-wrap items-center gap-3.5">
                      <Link
                        to={slide.ctaLink}
                        className="btn-primary px-8 py-3.5 text-xs uppercase tracking-[0.18em] inline-flex items-center gap-2"
                      >
                        {slide.ctaLabel}
                        <ArrowRight className="w-4 h-4" />
                      </Link>
                      <Link
                        to="/shop"
                        className="px-8 py-3.5 rounded-[8px] border border-white/75 bg-white/10 backdrop-blur-sm text-white hover:bg-white hover:text-[#1A1A1A] transition-colors text-xs uppercase tracking-[0.18em]"
                      >
                        Shop All Collections
                      </Link>
                    </div>

                    <div className="mt-12 pt-7 border-t border-white/25 grid grid-cols-3 gap-6 max-w-md">
                      <div>
                        <p className="font-serif text-2xl sm:text-3xl text-white">100%</p>
                        <p className="text-[11px] uppercase tracking-[0.14em] text-white/75 mt-0.5">Women-Only</p>
                      </div>
                      <div>
                        <p className="font-serif text-2xl sm:text-3xl text-white">12</p>
                        <p className="text-[11px] uppercase tracking-[0.14em] text-white/75 mt-0.5">Departments</p>
                      </div>
                      <div>
                        <p className="font-serif text-2xl sm:text-3xl text-white">64</p>
                        <p className="text-[11px] uppercase tracking-[0.14em] text-white/75 mt-0.5">Districts Delivery</p>
                      </div>
                    </div>
                  </motion.div>
                </div>

                {/* Editorial Tagline Watermark Bottom-Left (Desktop) */}
                <div className="hidden lg:block absolute bottom-7 right-40 z-10 text-right text-white/80">
                  <p className="text-[10px] uppercase tracking-[0.24em] text-[#F1E3E6]">Sprinkle Society</p>
                  <p className="font-serif text-sm mt-0.5">{slide.badge}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Hero Controls */}
        <div className="absolute bottom-6 right-6 z-20 flex items-center gap-3">
          <div className="flex items-center gap-1.5 bg-black/35 backdrop-blur-md px-3 py-2 rounded-full border border-white/20">
            {heroSlides.map((_, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => heroApi?.scrollTo(idx)}
                aria-label={`Go to slide ${idx + 1}`}
                className={`h-1.5 rounded-full transition-all duration-300 ${
                  activeSlide === idx ? 'w-7 bg-white' : 'w-1.5 bg-white/45'
                }`}
              />
            ))}
          </div>
          <div className="hidden sm:flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => heroApi?.scrollPrev()}
              aria-label="Previous hero banner"
              className="w-9 h-9 rounded-full bg-white/15 backdrop-blur-md border border-white/30 flex items-center justify-center text-white hover:bg-[#B76E79] hover:border-[#B76E79] transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => heroApi?.scrollNext()}
              aria-label="Next hero banner"
              className="w-9 h-9 rounded-full bg-white/15 backdrop-blur-md border border-white/30 flex items-center justify-center text-white hover:bg-[#B76E79] hover:border-[#B76E79] transition-colors"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </section>

      {/* Subtle Editorial Trust Strip */}
      <section className="border-b border-[#F1E3E6] bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 grid grid-cols-2 lg:grid-cols-4 gap-6 text-xs">
          {[
            { icon: Truck, title: 'Free Delivery', sub: 'On orders over ৳3,000' },
            { icon: ShieldCheck, title: 'Verified Boutiques', sub: 'Curated women-led sellers' },
            { icon: RefreshCw, title: '7-Day Returns', sub: 'Seamless size exchange' },
            { icon: Sparkles, title: 'COD, bKash & Nagad', sub: 'Safe local & card payments' },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.title} className="flex items-center gap-3">
                <Icon className="w-5 h-5 text-[#B76E79] shrink-0" />
                <div>
                  <p className="font-medium text-[#1A1A1A] uppercase tracking-[0.1em]">{item.title}</p>
                  <p className="text-[#6B6B6B] mt-0.5">{item.sub}</p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 2. Shop by Category (12 Main Categories) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-20">
        <EditorialReveal className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <p className="editorial-label text-[#B76E79]">Departments</p>
            <h2 className="font-serif text-3xl sm:text-4xl text-[#1A1A1A] mt-1.5">Shop by Category</h2>
          </div>
          <Link
            to="/shop"
            className="text-xs uppercase tracking-[0.16em] text-[#B76E79] hover:text-[#9B5862] inline-flex items-center gap-1.5"
          >
            Browse All 12 Departments <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </EditorialReveal>

        <EditorialStagger className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-5" stagger={0.04}>
          {categories.map((cat) => (
            <EditorialStaggerItem key={cat.id}>
              <Link to={`/category/${cat.slug}`} className="group flex flex-col items-center text-center">
                <div className="w-full aspect-square rounded-full overflow-hidden border border-[#F1E3E6] p-1.5 bg-[#FFF8F9] group-hover:border-[#B76E79] transition-colors">
                  <div className="w-full h-full rounded-full overflow-hidden">
                    <EditorialImage
                      src={cat.thumbnailImage}
                      alt={cat.name}
                      className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                  </div>
                </div>
                <h3 className="font-serif text-sm sm:text-[15px] text-[#1A1A1A] group-hover:text-[#B76E79] mt-3 transition-colors">
                  {cat.name}
                </h3>
                <p className="text-[11px] text-[#6B6B6B] mt-0.5">{cat.subCategories.length} edits</p>
              </Link>
            </EditorialStaggerItem>
          ))}
        </EditorialStagger>
      </section>

      {/* 3. New Arrivals — Embla Swipeable Luxury Carousel */}
      <section className="bg-[#FFF8F9] border-y border-[#F1E3E6] py-16 lg:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <EditorialReveal className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <p className="editorial-label text-[#B76E79]">Just Landed · Swipe to Explore</p>
              <h2 className="font-serif text-3xl sm:text-4xl text-[#1A1A1A] mt-1.5">New Arrivals</h2>
            </div>
            <Link
              to="/collection/new-arrivals"
              className="text-xs uppercase tracking-[0.16em] text-[#B76E79] hover:text-[#9B5862] inline-flex items-center gap-1.5"
            >
              View All New In <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </EditorialReveal>

          <EditorialCarousel>
            {newArrivals.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </EditorialCarousel>
        </div>
      </section>

      {/* 4. Curated Collection Editorial Banners */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-20">
        <EditorialReveal className="text-center max-w-2xl mx-auto mb-12">
          <p className="editorial-label text-[#B76E79]">Curated Edits</p>
          <h2 className="font-serif text-3xl sm:text-4xl text-[#1A1A1A] mt-1.5">Dressed for Every Chapter</h2>
        </EditorialReveal>

        <EditorialStagger className="grid grid-cols-1 md:grid-cols-3 gap-6" stagger={0.1}>
          {[
            {
              slug: 'eid-edit',
              tag: 'Festive Heritage',
              title: 'The Eid Edit',
              desc: 'Handwoven Dhakai Jamdani, zari salwar sets & artisanal attars.',
              image: IMAGES.bannerEid,
            },
            {
              slug: 'wedding-edit',
              tag: 'Bridal & Guest',
              title: 'The Wedding Edit',
              desc: 'Blush couture lehengas, pearl reception gowns & kundan sets.',
              image: IMAGES.bannerWedding,
            },
            {
              slug: 'sale-clearance',
              tag: 'Private Privilege',
              title: 'Sale & Clearance',
              desc: 'Seasonal favourites up to 40% off for a limited time.',
              image: IMAGES.bannerSale,
            },
          ].map((banner) => (
            <EditorialStaggerItem key={banner.slug}>
              <Link
                to={`/collection/${banner.slug}`}
                className="group relative block aspect-[4/5] overflow-hidden rounded-[8px] border border-[#F1E3E6] bg-[#FFF8F9]"
              >
                <EditorialImage
                  src={banner.image}
                  alt={banner.title}
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-6 text-white">
                  <p className="text-[10.5px] uppercase tracking-[0.2em] text-white/85">{banner.tag}</p>
                  <h3 className="font-serif text-2xl sm:text-3xl mt-1">{banner.title}</h3>
                  <p className="text-xs text-white/85 mt-1.5 leading-relaxed">{banner.desc}</p>
                  <span className="mt-4 inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.16em] border-b border-white/70 pb-0.5">
                    Shop Edit <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </Link>
            </EditorialStaggerItem>
          ))}
        </EditorialStagger>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-2.5">
          {CURATED_COLLECTIONS.map((col) => (
            <Link
              key={col.id}
              to={`/collection/${col.slug}`}
              className="px-4 py-2 rounded-[8px] border border-[#F1E3E6] bg-white hover:bg-[#FFF8F9] hover:border-[#B76E79] text-xs uppercase tracking-[0.12em] text-[#1A1A1A] hover:text-[#B76E79] transition-colors"
            >
              {col.name}
            </Link>
          ))}
        </div>
      </section>

      {/* 5. Best Sellers Row */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16 lg:pb-20">
        <EditorialReveal className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <p className="editorial-label text-[#B76E79]">Most Coveted</p>
            <h2 className="font-serif text-3xl sm:text-4xl text-[#1A1A1A] mt-1.5">Best Sellers</h2>
          </div>
          <Link
            to="/collection/best-sellers"
            className="text-xs uppercase tracking-[0.16em] text-[#B76E79] hover:text-[#9B5862] inline-flex items-center gap-1.5"
          >
            Shop All Best Sellers <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </EditorialReveal>
        <EditorialStagger className="grid grid-cols-2 md:grid-cols-4 gap-x-5 gap-y-10">
          {bestSellers.map((product) => (
            <EditorialStaggerItem key={product.id}>
              <ProductCard product={product} />
            </EditorialStaggerItem>
          ))}
        </EditorialStagger>
      </section>

      {/* 6. Flash Sale with Countdown Timer */}
      <section className="bg-[#FFF8F9] border-y border-[#F1E3E6] py-16 lg:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <EditorialReveal className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-10">
            <div>
              <p className="editorial-label text-[#B76E79] inline-flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5" />
                Limited-Time Flash Edit
              </p>
              <h2 className="font-serif text-3xl sm:text-4xl text-[#1A1A1A] mt-1.5">Private Flash Sale</h2>
            </div>

            <div className="flex items-center gap-3">
              <span className="text-xs uppercase tracking-[0.16em] text-[#6B6B6B]">Ends in</span>
              {[
                { label: 'Hrs', val: timeLeft.hours },
                { label: 'Min', val: timeLeft.minutes },
                { label: 'Sec', val: timeLeft.seconds },
              ].map((unit) => (
                <div
                  key={unit.label}
                  className="bg-white border border-[#F1E3E6] rounded-[8px] px-3.5 py-2 text-center min-w-[58px]"
                >
                  <p className="font-serif text-xl text-[#B76E79] leading-none">
                    {String(unit.val).padStart(2, '0')}
                  </p>
                  <p className="text-[10px] uppercase tracking-[0.14em] text-[#6B6B6B] mt-1">{unit.label}</p>
                </div>
              ))}
            </div>
          </EditorialReveal>

          <EditorialStagger className="grid grid-cols-2 md:grid-cols-4 gap-x-5 gap-y-10">
            {flashSaleProducts.map((product) => (
              <EditorialStaggerItem key={product.id}>
                <ProductCard product={product} />
              </EditorialStaggerItem>
            ))}
          </EditorialStagger>
        </div>
      </section>

      {/* 7. Featured Sellers / Boutiques */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-20">
        <EditorialReveal className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <p className="editorial-label text-[#B76E79]">Our Multi-Vendor Ateliers</p>
            <h2 className="font-serif text-3xl sm:text-4xl text-[#1A1A1A] mt-1.5">Featured Women-Led Boutiques</h2>
          </div>
          <Link
            to="/become-a-seller"
            className="text-xs uppercase tracking-[0.16em] text-[#B76E79] hover:text-[#9B5862] inline-flex items-center gap-1.5"
          >
            Open Your Own Store <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </EditorialReveal>

        <EditorialStagger className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {featuredSellers.map((seller) => {
            const sellerProdCount = liveProducts.filter((p) => p.sellerId === seller.id).length;
            return (
              <EditorialStaggerItem key={seller.id}>
                <Link
                  to={`/store/${seller.slug}`}
                  className="group bg-white border border-[#F1E3E6] rounded-[8px] overflow-hidden hover:border-[#B76E79] transition-colors flex flex-col h-full"
                >
                  <div className="h-36 overflow-hidden relative bg-[#FFF8F9]">
                    <EditorialImage
                      src={seller.bannerImage}
                      alt={seller.name}
                      className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-black/20" />
                    <div className="absolute bottom-3 left-4 w-12 h-12 rounded-full bg-white border border-[#F1E3E6] flex items-center justify-center font-serif text-base text-[#B76E79] font-medium">
                      {seller.logoText}
                    </div>
                  </div>
                  <div className="p-5 flex-1 flex flex-col">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="font-serif text-lg text-[#1A1A1A] group-hover:text-[#B76E79] transition-colors inline-flex items-center gap-1.5">
                        {seller.name}
                        {seller.verified && <CheckCircle2 className="w-4 h-4 text-[#B76E79]" />}
                      </h3>
                      <span className="inline-flex items-center gap-1 text-xs text-[#1A1A1A]">
                        <Star className="w-3.5 h-3.5 fill-[#B76E79] text-[#B76E79]" />
                        {seller.rating.toFixed(1)}
                      </span>
                    </div>
                    <p className="text-xs text-[#6B6B6B] mt-2 line-clamp-2 leading-relaxed">{seller.description}</p>
                    <div className="mt-auto pt-4 flex items-center justify-between text-xs text-[#6B6B6B] border-t border-[#F1E3E6]/70">
                      <span>{sellerProdCount} curated pieces</span>
                      <span className="text-[#B76E79] uppercase tracking-[0.14em] inline-flex items-center gap-1 font-medium">
                        <Store className="w-3.5 h-3.5" /> Visit Store
                      </span>
                    </div>
                  </div>
                </Link>
              </EditorialStaggerItem>
            );
          })}
        </EditorialStagger>
      </section>

      {/* 8. Beauty & Rituals Spotlight */}
      <section className="bg-[#FFF8F9] border-y border-[#F1E3E6] py-16 lg:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <EditorialReveal className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center mb-12">
            <div className="lg:col-span-5">
              <p className="editorial-label text-[#B76E79]">The Beauty Atelier</p>
              <h2 className="font-serif text-3xl sm:text-4xl text-[#1A1A1A] mt-2">
                Luminous Skincare, Velvet Lip & Rose Fragrance
              </h2>
              <p className="text-sm text-[#6B6B6B] mt-3 leading-relaxed">
                Authentic dermatologist-loved serums, South-Asian-toned foundations, zero-white-cast SPF, and signature
                floral perfumes — guaranteed genuine from authorised boutiques.
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <Link to="/category/beauty-makeup" className="btn-primary px-5 py-2.5 text-xs uppercase tracking-[0.16em]">
                  Shop Makeup
                </Link>
                <Link to="/category/skincare-hair" className="btn-secondary px-5 py-2.5 text-xs uppercase tracking-[0.16em]">
                  Shop Skincare
                </Link>
                <Link to="/category/fragrance" className="btn-secondary px-5 py-2.5 text-xs uppercase tracking-[0.16em]">
                  Fragrance
                </Link>
              </div>
            </div>
            <div className="lg:col-span-7 aspect-[16/9] rounded-[8px] overflow-hidden border border-[#F1E3E6]">
              <EditorialImage
                src={IMAGES.bannerBeauty}
                alt="Sprinkle Society Beauty & Skincare Collection"
                className="w-full h-full object-cover"
              />
            </div>
          </EditorialReveal>

          <EditorialStagger className="grid grid-cols-2 md:grid-cols-4 gap-x-5 gap-y-10">
            {beautyProducts.map((product) => (
              <EditorialStaggerItem key={product.id}>
                <ProductCard product={product} />
              </EditorialStaggerItem>
            ))}
          </EditorialStagger>
        </div>
      </section>

      {/* 9. Verified Customer Reviews */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-20">
        <EditorialReveal className="text-center max-w-xl mx-auto mb-12">
          <p className="editorial-label text-[#B76E79]">Loved by Her</p>
          <h2 className="font-serif text-3xl sm:text-4xl text-[#1A1A1A] mt-1.5">Words from Our Society</h2>
        </EditorialReveal>

        <EditorialStagger className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {reviews
            .filter((r) => r.status === 'approved')
            .slice(0, 3)
            .map((rev) => {
              const prod = products.find((p) => p.id === rev.productId);
              return (
                <EditorialStaggerItem key={rev.id}>
                  <div className="bg-white border border-[#F1E3E6] rounded-[8px] p-7 flex flex-col justify-between h-full">
                    <div>
                      <div className="flex items-center gap-1 text-[#B76E79] mb-4">
                        {Array.from({ length: rev.rating }).map((_, i) => (
                          <Star key={i} className="w-4 h-4 fill-[#B76E79]" />
                        ))}
                      </div>
                      <h3 className="font-serif text-lg text-[#1A1A1A]">“{rev.title}”</h3>
                      <p className="text-sm text-[#6B6B6B] mt-2.5 leading-relaxed">{rev.comment}</p>
                    </div>
                    <div className="mt-6 pt-4 border-t border-[#F1E3E6] flex items-center justify-between text-xs">
                      <div>
                        <p className="font-medium text-[#1A1A1A]">{rev.userName}</p>
                        <p className="text-[#B76E79]">Verified Buyer</p>
                      </div>
                      {prod && (
                        <Link to={`/product/${prod.slug}`} className="text-[#6B6B6B] hover:text-[#B76E79] truncate max-w-[140px]">
                          {prod.name}
                        </Link>
                      )}
                    </div>
                  </div>
                </EditorialStaggerItem>
              );
            })}
        </EditorialStagger>
      </section>

      {/* 10. Instagram-Style Lookbook Gallery */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-20">
        <EditorialReveal className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-8">
          <div>
            <p className="editorial-label text-[#B76E79] inline-flex items-center gap-1.5">
              <Instagram className="w-3.5 h-3.5" />
              @sprinklesociety
            </p>
            <h2 className="font-serif text-2xl sm:text-3xl text-[#1A1A1A] mt-1">Styled by the Society</h2>
          </div>
          <Link to="/collection/trending-now" className="text-xs uppercase tracking-[0.16em] text-[#B76E79] hover:underline">
            Shop the Lookbook →
          </Link>
        </EditorialReveal>

        <EditorialStagger className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3" stagger={0.05}>
          {lookbookTiles.map((tile) => (
            <EditorialStaggerItem key={tile.label}>
              <Link
                to={tile.link}
                className="group relative block aspect-square rounded-[8px] overflow-hidden border border-[#F1E3E6] bg-[#FFF8F9]"
              >
                <EditorialImage
                  src={tile.img}
                  alt={tile.label}
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-black/0 group-hover:bg-black/40 transition-colors flex items-end p-3">
                  <span className="text-[11px] text-white opacity-0 group-hover:opacity-100 transition-opacity font-medium">
                    {tile.label} →
                  </span>
                </div>
              </Link>
            </EditorialStaggerItem>
          ))}
        </EditorialStagger>
      </section>
    </div>
  );
};
