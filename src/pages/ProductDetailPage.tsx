import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import useEmblaCarousel from 'embla-carousel-react';
import { motion } from 'framer-motion';
import {
  Heart,
  ShoppingBag,
  Star,
  Truck,
  RefreshCw,
  ShieldCheck,
  Store,
  Ruler,
  X,
  ZoomIn,
  Check,
  Minus,
  Plus,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { useUI } from '../context/UIContext';
import { ProductCard } from '../components/ProductCard';
import { EditorialImage } from '../components/EditorialImage';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { formatBDT, formatDate, getDiscountPercent, getEffectivePrice } from '../utils/format';

export const ProductDetailPage: React.FC = () => {
  const { slug } = useParams();
  const navigate = useNavigate();
  const {
    products,
    categories,
    sellers,
    reviews,
    wishlist,
    recentlyViewed,
    toggleWishlist,
    addToCart,
    trackProductView,
    canUserReviewProduct,
    addReview,
    currentUser,
  } = useStore();
  const { openMiniCart } = useUI();

  const product = products.find((p) => p.slug === slug);

  useDocumentTitle(product ? product.name : 'Piece Not Found', product?.description);

  const [activeImage, setActiveImage] = useState(0);
  const [galleryRef, galleryApi] = useEmblaCarousel({ loop: true });
  const [selectedColor, setSelectedColor] = useState('');
  const [selectedSize, setSelectedSize] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [activeTab, setActiveTab] = useState<'description' | 'details' | 'size' | 'reviews'>('description');
  const [sizeGuideOpen, setSizeGuideOpen] = useState(false);
  const [zoomOpen, setZoomOpen] = useState(false);

  // Review form state
  const [revRating, setRevRating] = useState(5);
  const [revTitle, setRevTitle] = useState('');
  const [revComment, setRevComment] = useState('');
  const [revError, setRevError] = useState('');

  useEffect(() => {
    if (!galleryApi) return;
    const onSelect = () => setActiveImage(galleryApi.selectedScrollSnap());
    galleryApi.on('select', onSelect);
    return () => {
      galleryApi.off('select', onSelect);
    };
  }, [galleryApi]);

  useEffect(() => {
    if (product) {
      setActiveImage(0);
      galleryApi?.scrollTo(0, true);
      const firstAvail = product.variants.find((v) => v.stock > 0);
      setSelectedColor(firstAvail?.color || product.colors[0]?.name || '');
      setSelectedSize(firstAvail?.size || product.sizes[0] || '');
      setQuantity(1);
      trackProductView(product.id);
    }
  }, [product?.id, trackProductView, galleryApi]);

  if (!product) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-24 text-center">
        <p className="editorial-label text-[#B76E79]">Unavailable</p>
        <h1 className="font-serif text-3xl text-[#1A1A1A] mt-2">This piece could not be found</h1>
        <Link to="/shop" className="mt-6 inline-block btn-primary px-6 py-3 text-xs uppercase tracking-[0.16em]">
          Return to Shop
        </Link>
      </div>
    );
  }

  const category = categories.find((c) => c.slug === product.categorySlug);
  const seller = sellers.find((s) => s.id === product.sellerId);
  const isWishlisted = wishlist.includes(product.id);
  const discountPct = getDiscountPercent(product.price, product.discountPrice);
  const effectivePrice = getEffectivePrice(product.price, product.discountPrice);

  const currentVariant = product.variants.find((v) => v.size === selectedSize && v.color === selectedColor);
  const variantStock = currentVariant ? currentVariant.stock : product.stock;

  const productReviews = reviews.filter((r) => r.productId === product.id && r.status === 'approved');
  const canReview = canUserReviewProduct(product.id);

  const relatedProducts = products
    .filter((p) => p.id !== product.id && p.isActive && p.approvalStatus === 'approved' && p.categorySlug === product.categorySlug)
    .slice(0, 4);

  const alsoBoughtProducts = products
    .filter((p) => p.id !== product.id && p.isActive && p.approvalStatus === 'approved' && p.categorySlug !== product.categorySlug)
    .sort((a, b) => b.soldCount - a.soldCount)
    .slice(0, 4);

  const recentlyViewedProducts = recentlyViewed
    .filter((id) => id !== product.id)
    .map((id) => products.find((p) => p.id === id))
    .filter((p): p is NonNullable<typeof p> => Boolean(p))
    .slice(0, 4);

  const handleAddToCart = () => {
    addToCart(product.id, selectedSize, selectedColor, quantity);
    openMiniCart();
  };

  const handleBuyNow = () => {
    addToCart(product.id, selectedSize, selectedColor, quantity);
    navigate('/checkout');
  };

  const handleSubmitReview = (e: React.FormEvent) => {
    e.preventDefault();
    setRevError('');
    if (!revTitle.trim() || !revComment.trim()) {
      setRevError('Please provide both a headline and your review comments.');
      return;
    }
    const res = addReview({ productId: product.id, rating: revRating, title: revTitle, comment: revComment });
    if (!res.ok) {
      setRevError(res.error || 'Could not submit review.');
    } else {
      setRevTitle('');
      setRevComment('');
      setRevRating(5);
    }
  };

  return (
    <div className="bg-white">
      {/* Breadcrumb */}
      <div className="border-b border-[#F1E3E6] bg-[#FFF8F9]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 text-xs text-[#6B6B6B] flex flex-wrap items-center gap-2">
          <Link to="/" className="hover:text-[#B76E79]">Home</Link>
          <span>/</span>
          <Link to="/shop" className="hover:text-[#B76E79]">Shop</Link>
          {category && (
            <>
              <span>/</span>
              <Link to={`/category/${category.slug}`} className="hover:text-[#B76E79]">{category.name}</Link>
            </>
          )}
          <span>/</span>
          <span className="text-[#1A1A1A]">{product.name}</span>
        </div>
      </div>

      {/* Main Product Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-14 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14">
        {/* Embla Swipeable Image Gallery */}
        <div className="lg:col-span-6 space-y-4">
          <div className="group relative aspect-[3/4] rounded-[8px] overflow-hidden border border-[#F1E3E6] bg-[#FFF8F9]">
            <div className="overflow-hidden h-full cursor-zoom-in" ref={galleryRef} onClick={() => setZoomOpen(true)}>
              <div className="flex h-full">
                {product.images.map((img, idx) => (
                  <div key={idx} className="flex-[0_0_100%] min-w-0 h-full">
                    <EditorialImage
                      src={img}
                      alt={`${product.name} view ${idx + 1}`}
                      className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                  </div>
                ))}
              </div>
            </div>
            {discountPct > 0 && (
              <span className="absolute top-4 left-4 bg-[#B76E79] text-white text-xs uppercase tracking-[0.14em] px-2.5 py-1 rounded-[6px] pointer-events-none">
                Save {discountPct}%
              </span>
            )}
            {product.images.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={(e) => { e.stopPropagation(); galleryApi?.scrollPrev(); }}
                  aria-label="Previous photo"
                  className="absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white/90 border border-[#F1E3E6] flex items-center justify-center text-[#1A1A1A] hover:text-[#B76E79]"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={(e) => { e.stopPropagation(); galleryApi?.scrollNext(); }}
                  aria-label="Next photo"
                  className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white/90 border border-[#F1E3E6] flex items-center justify-center text-[#1A1A1A] hover:text-[#B76E79]"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </>
            )}
            <button
              type="button"
              onClick={() => setZoomOpen(true)}
              aria-label="Zoom product image"
              className="absolute bottom-4 right-4 bg-white/90 border border-[#F1E3E6] rounded-full p-2 text-[#1A1A1A] hover:text-[#B76E79]"
            >
              <ZoomIn className="w-4 h-4" />
            </button>
          </div>

          {product.images.length > 1 && (
            <div className="grid grid-cols-4 gap-3">
              {product.images.map((img, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => {
                    setActiveImage(idx);
                    galleryApi?.scrollTo(idx);
                  }}
                  className={`aspect-[3/4] rounded-[6px] overflow-hidden border transition-all ${
                    activeImage === idx ? 'border-[#B76E79] ring-1 ring-[#B76E79]' : 'border-[#F1E3E6] opacity-75 hover:opacity-100'
                  }`}
                >
                  <EditorialImage src={img} alt={`${product.name} view ${idx + 1}`} className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Product Details & Buy Box */}
        <div className="lg:col-span-6 flex flex-col">
          <div className="flex items-center justify-between gap-2">
            <span className="editorial-label text-[#B76E79]">{category?.name || product.categorySlug}</span>
            <button
              type="button"
              onClick={() => toggleWishlist(product.id)}
              className="inline-flex items-center gap-1.5 text-xs text-[#6B6B6B] hover:text-[#B76E79]"
            >
              <Heart className={`w-4 h-4 ${isWishlisted ? 'fill-[#B76E79] text-[#B76E79]' : ''}`} />
              {isWishlisted ? 'Saved' : 'Save to Wishlist'}
            </button>
          </div>

          <h1 className="font-serif text-3xl sm:text-4xl text-[#1A1A1A] mt-2 leading-tight">{product.name}</h1>

          {/* Rating Summary */}
          <div className="mt-3 flex items-center gap-3 text-xs">
            <div className="flex items-center gap-1 text-[#B76E79]">
              {Array.from({ length: 5 }).map((_, i) => (
                <Star
                  key={i}
                  className={`w-4 h-4 ${i < Math.round(product.rating || 5) ? 'fill-[#B76E79]' : 'text-[#F1E3E6]'}`}
                />
              ))}
            </div>
            <span className="font-medium text-[#1A1A1A]">{product.rating ? product.rating.toFixed(1) : 'New'}</span>
            <button
              type="button"
              onClick={() => setActiveTab('reviews')}
              className="text-[#6B6B6B] hover:text-[#B76E79] underline underline-offset-4"
            >
              {productReviews.length || product.reviewCount} reviews
            </button>
            <span className="text-[#F1E3E6]">|</span>
            <span className="text-[#6B6B6B]">{product.soldCount} sold</span>
          </div>

          {/* Price */}
          <div className="mt-5 flex items-baseline gap-3 pb-5 border-b border-[#F1E3E6]">
            <span className="text-2xl sm:text-3xl font-medium text-[#1A1A1A]">{formatBDT(effectivePrice)}</span>
            {discountPct > 0 && (
              <>
                <span className="text-base text-[#6B6B6B] line-through">{formatBDT(product.price)}</span>
                <span className="text-xs font-medium text-[#B76E79] bg-[#FFF8F9] border border-[#F1E3E6] px-2.5 py-0.5 rounded-[4px]">
                  {discountPct}% OFF
                </span>
              </>
            )}
          </div>

          {/* Color Selector */}
          <div className="mt-6">
            <div className="flex items-center justify-between text-xs mb-2.5">
              <span className="uppercase tracking-[0.14em] text-[#6B6B6B]">
                Colour: <strong className="text-[#1A1A1A]">{selectedColor}</strong>
              </span>
            </div>
            <div className="flex flex-wrap gap-2.5">
              {product.colors.map((c) => (
                <button
                  key={c.name}
                  type="button"
                  onClick={() => setSelectedColor(c.name)}
                  className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-[8px] border text-xs transition-colors ${
                    selectedColor === c.name
                      ? 'border-[#B76E79] bg-[#FFF8F9] text-[#1A1A1A] font-medium'
                      : 'border-[#F1E3E6] text-[#6B6B6B] hover:border-[#B76E79]'
                  }`}
                >
                  <span
                    className="w-4 h-4 rounded-full border border-black/10"
                    style={{ backgroundColor: c.hex }}
                  />
                  {c.name}
                </button>
              ))}
            </div>
          </div>

          {/* Size Selector */}
          <div className="mt-6">
            <div className="flex items-center justify-between text-xs mb-2.5">
              <span className="uppercase tracking-[0.14em] text-[#6B6B6B]">
                Size: <strong className="text-[#1A1A1A]">{selectedSize}</strong>
              </span>
              <button
                type="button"
                onClick={() => setSizeGuideOpen(true)}
                className="text-[#B76E79] hover:underline inline-flex items-center gap-1"
              >
                <Ruler className="w-3.5 h-3.5" /> Size Guide
              </button>
            </div>
            <div className="flex flex-wrap gap-2">
              {product.sizes.map((sz) => {
                const v = product.variants.find((item) => item.size === sz && item.color === selectedColor);
                const out = v ? v.stock <= 0 : false;
                return (
                  <button
                    key={sz}
                    type="button"
                    disabled={out}
                    onClick={() => setSelectedSize(sz)}
                    className={`min-w-[46px] px-3.5 py-2 rounded-[8px] border text-xs transition-colors ${
                      selectedSize === sz
                        ? 'bg-[#B76E79] text-white border-[#B76E79]'
                        : out
                          ? 'border-[#F1E3E6] text-[#6B6B6B]/40 line-through cursor-not-allowed bg-neutral-50'
                          : 'border-[#F1E3E6] text-[#1A1A1A] hover:border-[#B76E79]'
                    }`}
                  >
                    {sz}
                  </button>
                );
              })}
            </div>
            <p className="mt-2.5 text-xs">
              {variantStock <= 0 ? (
                <span className="text-rose-700 font-medium">This size & colour is currently sold out.</span>
              ) : variantStock <= 4 ? (
                <span className="text-[#B76E79] font-medium">Only {variantStock} left in this size — order soon.</span>
              ) : (
                <span className="text-[#6B6B6B] inline-flex items-center gap-1">
                  <Check className="w-3.5 h-3.5 text-[#B76E79]" /> In stock ({variantStock} available)
                </span>
              )}
            </p>
          </div>

          {/* Quantity + CTA Buttons */}
          <div className="mt-7 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <div className="inline-flex items-center justify-between border border-[#F1E3E6] rounded-[8px] px-2 py-1.5 sm:w-32">
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                className="p-1.5 text-[#6B6B6B] hover:text-[#1A1A1A]"
                aria-label="Decrease quantity"
              >
                <Minus className="w-4 h-4" />
              </button>
              <span className="text-sm font-medium">{quantity}</span>
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.min(Math.max(1, variantStock), q + 1))}
                className="p-1.5 text-[#6B6B6B] hover:text-[#1A1A1A]"
                aria-label="Increase quantity"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>

            <button
              type="button"
              disabled={variantStock <= 0}
              onClick={handleAddToCart}
              className="flex-1 btn-primary py-3.5 px-6 text-xs uppercase tracking-[0.18em] inline-flex items-center justify-center gap-2"
            >
              <ShoppingBag className="w-4 h-4" />
              {variantStock <= 0 ? 'Out of Stock' : 'Add to Bag'}
            </button>

            <button
              type="button"
              disabled={variantStock <= 0}
              onClick={handleBuyNow}
              className="sm:w-40 btn-secondary py-3.5 px-5 text-xs uppercase tracking-[0.18em]"
            >
              Buy Now
            </button>
          </div>

          {/* Seller / Store Box */}
          {seller && (
            <div className="mt-7 p-4 rounded-[8px] bg-[#FFF8F9] border border-[#F1E3E6] flex items-center justify-between gap-4">
              <div className="flex items-center gap-3.5">
                <div className="w-11 h-11 rounded-full bg-white border border-[#F1E3E6] flex items-center justify-center font-serif text-sm text-[#B76E79] font-medium shrink-0">
                  {seller.logoText}
                </div>
                <div>
                  <p className="text-[11px] uppercase tracking-[0.14em] text-[#6B6B6B]">Curated Boutique</p>
                  <Link to={`/store/${seller.slug}`} className="font-serif text-base text-[#1A1A1A] hover:text-[#B76E79]">
                    {seller.name}
                  </Link>
                  <p className="text-xs text-[#6B6B6B]">
                    ★ {seller.rating.toFixed(1)} · {seller.followers.toLocaleString()} followers
                  </p>
                </div>
              </div>
              <Link
                to={`/store/${seller.slug}`}
                className="btn-secondary px-4 py-2 text-xs uppercase tracking-[0.12em] inline-flex items-center gap-1.5 shrink-0"
              >
                <Store className="w-3.5 h-3.5" /> Visit Store
              </Link>
            </div>
          )}

          {/* Delivery & Returns Info */}
          <div className="mt-6 space-y-3 text-xs text-[#6B6B6B] border-t border-[#F1E3E6] pt-5">
            <div className="flex items-start gap-3">
              <Truck className="w-4 h-4 text-[#B76E79] shrink-0 mt-0.5" />
              <p>{product.deliveryInfo}</p>
            </div>
            <div className="flex items-start gap-3">
              <RefreshCw className="w-4 h-4 text-[#B76E79] shrink-0 mt-0.5" />
              <p>{seller?.returnPolicy || '7-day easy return and size exchange on unworn items with tags.'}</p>
            </div>
            <div className="flex items-start gap-3">
              <ShieldCheck className="w-4 h-4 text-[#B76E79] shrink-0 mt-0.5" />
              <p>100% Authentic & Women-Exclusive Curation Guaranteed by Sprinkle Society.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Tabs: Description, Details & Fabric, Size Guide, Reviews */}
      <section className="border-t border-[#F1E3E6] bg-[#FFF8F9]/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="flex flex-wrap gap-6 border-b border-[#F1E3E6]">
            {[
              { id: 'description', label: 'Description' },
              { id: 'details', label: 'Details & Fabric' },
              { id: 'size', label: 'Size Guide' },
              { id: 'reviews', label: `Reviews (${productReviews.length})` },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id as typeof activeTab)}
                className={`relative pb-3.5 text-xs uppercase tracking-[0.18em] transition-colors ${
                  activeTab === tab.id ? 'text-[#B76E79] font-medium' : 'text-[#6B6B6B] hover:text-[#1A1A1A]'
                }`}
              >
                {tab.label}
                {activeTab === tab.id && (
                  <motion.span
                    layoutId="pdp-tab-underline"
                    className="absolute left-0 right-0 bottom-0 h-[2px] bg-[#B76E79]"
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                  />
                )}
              </button>
            ))}
          </div>

          <div className="pt-8 max-w-3xl">
            {activeTab === 'description' && (
              <div className="space-y-4 text-sm text-[#1A1A1A] leading-relaxed">
                <p>{product.description}</p>
                <p className="text-[#6B6B6B]">
                  Thoughtfully selected for the Sprinkle Society woman — balancing modern ease with heirloom finish.
                </p>
              </div>
            )}

            {activeTab === 'details' && (
              <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                <div className="p-4 bg-white border border-[#F1E3E6] rounded-[8px]">
                  <dt className="text-xs uppercase tracking-[0.14em] text-[#B76E79]">Material & Fabric</dt>
                  <dd className="mt-1 text-[#1A1A1A]">{product.fabric}</dd>
                </div>
                <div className="p-4 bg-white border border-[#F1E3E6] rounded-[8px]">
                  <dt className="text-xs uppercase tracking-[0.14em] text-[#B76E79]">Care Instructions</dt>
                  <dd className="mt-1 text-[#1A1A1A]">{product.careInstructions}</dd>
                </div>
                <div className="p-4 bg-white border border-[#F1E3E6] rounded-[8px]">
                  <dt className="text-xs uppercase tracking-[0.14em] text-[#B76E79]">Available Colours</dt>
                  <dd className="mt-1 text-[#1A1A1A]">{product.colors.map((c) => c.name).join(', ')}</dd>
                </div>
                <div className="p-4 bg-white border border-[#F1E3E6] rounded-[8px]">
                  <dt className="text-xs uppercase tracking-[0.14em] text-[#B76E79]">Boutique Origin</dt>
                  <dd className="mt-1 text-[#1A1A1A]">{seller?.address || 'Dhaka, Bangladesh'}</dd>
                </div>
              </dl>
            )}

            {activeTab === 'size' && (
              <div className="overflow-x-auto bg-white border border-[#F1E3E6] rounded-[8px] p-5">
                <table className="w-full text-xs text-left">
                  <thead className="border-b border-[#F1E3E6] text-[#B76E79] uppercase tracking-wider">
                    <tr>
                      <th className="py-2 pr-4">Size</th>
                      <th className="py-2 pr-4">Bust (in)</th>
                      <th className="py-2 pr-4">Waist (in)</th>
                      <th className="py-2">Hip (in)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F1E3E6]/60 text-[#1A1A1A]">
                    {[
                      ['XS', '32–33', '25–26', '35–36'],
                      ['S', '34–35', '27–28', '37–38'],
                      ['M', '36–37', '29–30', '39–40'],
                      ['L', '38–40', '31–33', '41–43'],
                      ['XL', '41–43', '34–36', '44–46'],
                    ].map((row) => (
                      <tr key={row[0]}>
                        <td className="py-2.5 pr-4 font-medium">{row[0]}</td>
                        <td className="py-2.5 pr-4">{row[1]}</td>
                        <td className="py-2.5 pr-4">{row[2]}</td>
                        <td className="py-2.5">{row[3]}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                <Link to="/size-guide" className="mt-4 inline-block text-xs text-[#B76E79] hover:underline">
                  View Complete Women’s Size Guide (Apparel, Shoes & Abayas) →
                </Link>
              </div>
            )}

            {activeTab === 'reviews' && (
              <div className="space-y-6">
                {productReviews.length === 0 ? (
                  <p className="text-sm text-[#6B6B6B]">No written reviews yet for this piece.</p>
                ) : (
                  productReviews.map((rev) => (
                    <div key={rev.id} className="bg-white border border-[#F1E3E6] rounded-[8px] p-5">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-1 text-[#B76E79]">
                          {Array.from({ length: rev.rating }).map((_, i) => (
                            <Star key={i} className="w-3.5 h-3.5 fill-[#B76E79]" />
                          ))}
                        </div>
                        <span className="text-xs text-[#6B6B6B]">{formatDate(rev.createdAt)}</span>
                      </div>
                      <h4 className="font-serif text-base text-[#1A1A1A] mt-2">{rev.title}</h4>
                      <p className="text-sm text-[#6B6B6B] mt-1.5 leading-relaxed">{rev.comment}</p>
                      <p className="text-xs text-[#1A1A1A] mt-3 font-medium">
                        {rev.userName}{' '}
                        {rev.verifiedPurchase && <span className="text-[#B76E79] font-normal">· Verified Purchase</span>}
                      </p>
                      {rev.sellerReply && (
                        <div className="mt-3 pl-4 border-l-2 border-[#B76E79] text-xs text-[#6B6B6B]">
                          <p className="font-medium text-[#1A1A1A]">{seller?.name} replied:</p>
                          <p className="mt-0.5">{rev.sellerReply}</p>
                        </div>
                      )}
                    </div>
                  ))
                )}

                {/* Verified Buyer Review Form */}
                <div className="bg-white border border-[#F1E3E6] rounded-[8px] p-6">
                  <h4 className="font-serif text-lg text-[#1A1A1A]">Write a Review</h4>
                  {!currentUser ? (
                    <p className="text-xs text-[#6B6B6B] mt-2">
                      Please <Link to="/login" className="text-[#B76E79] underline">sign in</Link> with an account that
                      purchased this piece to leave a verified review.
                    </p>
                  ) : !canReview ? (
                    <p className="text-xs text-[#6B6B6B] mt-2">
                      To keep ratings trustworthy, only verified customers who have purchased this item can submit a review.
                    </p>
                  ) : (
                    <form onSubmit={handleSubmitReview} className="mt-4 space-y-4">
                      <div>
                        <label className="block text-xs uppercase tracking-[0.14em] text-[#6B6B6B] mb-1.5">Rating</label>
                        <div className="flex gap-1.5">
                          {[1, 2, 3, 4, 5].map((n) => (
                            <button key={n} type="button" onClick={() => setRevRating(n)} aria-label={`${n} stars`}>
                              <Star className={`w-5 h-5 ${n <= revRating ? 'fill-[#B76E79] text-[#B76E79]' : 'text-[#F1E3E6]'}`} />
                            </button>
                          ))}
                        </div>
                      </div>
                      <input
                        type="text"
                        value={revTitle}
                        onChange={(e) => setRevTitle(e.target.value)}
                        placeholder="Review headline (e.g. Effortless drape & true to size)"
                        className="w-full border border-[#F1E3E6] rounded-[8px] px-3.5 py-2.5 text-sm focus:border-[#B76E79] focus:outline-none"
                      />
                      <textarea
                        rows={3}
                        value={revComment}
                        onChange={(e) => setRevComment(e.target.value)}
                        placeholder="Share fit, fabric feel, and styling notes..."
                        className="w-full border border-[#F1E3E6] rounded-[8px] px-3.5 py-2.5 text-sm focus:border-[#B76E79] focus:outline-none"
                      />
                      {revError && <p className="text-xs text-rose-700">{revError}</p>}
                      <button type="submit" className="btn-primary px-6 py-2.5 text-xs uppercase tracking-[0.16em]">
                        Publish Verified Review
                      </button>
                    </form>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Related Products */}
      {relatedProducts.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
          <h2 className="font-serif text-2xl sm:text-3xl text-[#1A1A1A] mb-8">You May Also Love</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-x-5 gap-y-10">
            {relatedProducts.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}

      {/* Customers Also Bought */}
      {alsoBoughtProducts.length > 0 && (
        <section className="bg-[#FFF8F9] border-t border-[#F1E3E6] py-14">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="font-serif text-2xl sm:text-3xl text-[#1A1A1A] mb-8">Customers Also Bought</h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-x-5 gap-y-10">
              {alsoBoughtProducts.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Recently Viewed */}
      {recentlyViewedProducts.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 border-t border-[#F1E3E6]">
          <h2 className="font-serif text-2xl sm:text-3xl text-[#1A1A1A] mb-8">Recently Viewed</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-x-5 gap-y-10">
            {recentlyViewedProducts.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}

      {/* Size Guide Modal */}
      {sizeGuideOpen && (
        <div className="fixed inset-0 z-[80] flex items-center justify-center p-4 bg-black/50" onClick={() => setSizeGuideOpen(false)}>
          <div className="bg-white rounded-[8px] max-w-lg w-full p-6 border border-[#F1E3E6]" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between pb-3 border-b border-[#F1E3E6]">
              <h3 className="font-serif text-xl text-[#1A1A1A]">Women’s Size Guide</h3>
              <button type="button" onClick={() => setSizeGuideOpen(false)} aria-label="Close size guide">
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="text-xs text-[#6B6B6B] mt-3">All measurements are in inches. If between sizes, choose the larger size for a relaxed drape.</p>
            <table className="w-full text-xs text-left mt-4">
              <thead className="border-b border-[#F1E3E6] text-[#B76E79] uppercase">
                <tr>
                  <th className="py-2">Size</th>
                  <th className="py-2">Bust</th>
                  <th className="py-2">Waist</th>
                  <th className="py-2">Hip</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F1E3E6]/60">
                {[
                  ['XS (UK 6)', '32–33"', '25–26"', '35–36"'],
                  ['S (UK 8)', '34–35"', '27–28"', '37–38"'],
                  ['M (UK 10)', '36–37"', '29–30"', '39–40"'],
                  ['L (UK 12–14)', '38–40"', '31–33"', '41–43"'],
                  ['XL (UK 16)', '41–43"', '34–36"', '44–46"'],
                ].map((r) => (
                  <tr key={r[0]}>
                    <td className="py-2 font-medium">{r[0]}</td>
                    <td className="py-2">{r[1]}</td>
                    <td className="py-2">{r[2]}</td>
                    <td className="py-2">{r[3]}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Lightbox Image Zoom */}
      {zoomOpen && (
        <div className="fixed inset-0 z-[90] bg-black/85 flex items-center justify-center p-4" onClick={() => setZoomOpen(false)}>
          <button
            type="button"
            onClick={() => setZoomOpen(false)}
            className="absolute top-5 right-5 text-white p-2 rounded-full bg-white/10 hover:bg-white/20"
            aria-label="Close zoom"
          >
            <X className="w-6 h-6" />
          </button>
          <img
            src={product.images[activeImage] || product.images[0]}
            alt={product.name}
            className="max-h-[90vh] max-w-[90vw] object-contain rounded-[8px]"
          />
        </div>
      )}
    </div>
  );
};
