import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { X, Heart, ShoppingBag, Star, ArrowRight, Check } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { useUI } from '../context/UIContext';
import { EditorialImage } from './EditorialImage';
import { LUXURY_EASE } from './MotionPrimitives';
import { formatBDT, getDiscountPercent, getEffectivePrice } from '../utils/format';

export const QuickViewModal: React.FC = () => {
  const { quickViewProduct, closeQuickView, openMiniCart } = useUI();
  const { categories, sellers, wishlist, toggleWishlist, addToCart } = useStore();

  const [selectedColor, setSelectedColor] = useState('');
  const [selectedSize, setSelectedSize] = useState('');
  const [activeImg, setActiveImg] = useState(0);

  useEffect(() => {
    if (quickViewProduct) {
      const avail = quickViewProduct.variants.find((v) => v.stock > 0);
      setSelectedColor(avail?.color || quickViewProduct.colors[0]?.name || '');
      setSelectedSize(avail?.size || quickViewProduct.sizes[0] || '');
      setActiveImg(0);
    }
  }, [quickViewProduct]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeQuickView();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [closeQuickView]);

  const product = quickViewProduct;
  const category = product ? categories.find((c) => c.slug === product.categorySlug) : null;
  const seller = product ? sellers.find((s) => s.id === product.sellerId) : null;
  const isWishlisted = product ? wishlist.includes(product.id) : false;
  const currentVariant = product?.variants.find((v) => v.size === selectedSize && v.color === selectedColor);
  const variantStock = currentVariant ? currentVariant.stock : product?.stock ?? 0;

  return (
    <AnimatePresence>
      {product && (
        <div
          className="fixed inset-0 z-[95] flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label={`Quick view ${product.name}`}
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22 }}
            onClick={closeQuickView}
            className="fixed inset-0 bg-black/45 backdrop-blur-[3px]"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 14 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 10 }}
            transition={{ duration: 0.32, ease: LUXURY_EASE }}
            className="relative z-10 w-full max-w-3xl bg-white border border-[#F1E3E6] rounded-[10px] shadow-2xl overflow-hidden max-h-[90vh] overflow-y-auto"
          >
            <button
              type="button"
              onClick={closeQuickView}
              aria-label="Close quick view"
              className="absolute top-4 right-4 z-20 w-9 h-9 rounded-full bg-white/95 border border-[#F1E3E6] flex items-center justify-center text-[#1A1A1A] hover:text-[#B76E79]"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="grid grid-cols-1 md:grid-cols-12">
              {/* Photo */}
              <div className="md:col-span-6 bg-[#FFF8F9] p-4 flex flex-col gap-3">
                <div className="aspect-[3/4] rounded-[8px] overflow-hidden border border-[#F1E3E6]">
                  <EditorialImage
                    src={product.images[activeImg] || product.images[0]}
                    alt={product.name}
                    className="w-full h-full object-cover"
                  />
                </div>
                {product.images.length > 1 && (
                  <div className="flex gap-2">
                    {product.images.map((img, i) => (
                      <button
                        key={i}
                        type="button"
                        onClick={() => setActiveImg(i)}
                        className={`w-14 aspect-[3/4] rounded overflow-hidden border ${
                          activeImg === i ? 'border-[#B76E79]' : 'border-[#F1E3E6] opacity-70'
                        }`}
                      >
                        <EditorialImage src={img} alt="" className="w-full h-full object-cover" />
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Details */}
              <div className="md:col-span-6 p-6 sm:p-7 flex flex-col justify-between">
                <div>
                  <span className="editorial-label text-[#B76E79]">{category?.name}</span>
                  <h2 className="font-serif text-2xl text-[#1A1A1A] mt-1 leading-snug">{product.name}</h2>
                  {seller && (
                    <p className="text-xs text-[#6B6B6B] mt-0.5">
                      by <span className="text-[#1A1A1A]">{seller.name}</span>
                    </p>
                  )}

                  <div className="mt-3 flex items-center gap-2 text-xs">
                    <Star className="w-3.5 h-3.5 fill-[#B76E79] text-[#B76E79]" />
                    <span className="font-medium">{product.rating || 'New'}</span>
                    <span className="text-[#6B6B6B]">({product.reviewCount} reviews)</span>
                  </div>

                  <div className="mt-4 flex items-baseline gap-2.5 pb-4 border-b border-[#F1E3E6]">
                    <span className="text-2xl font-medium text-[#1A1A1A]">
                      {formatBDT(getEffectivePrice(product.price, product.discountPrice))}
                    </span>
                    {getDiscountPercent(product.price, product.discountPrice) > 0 && (
                      <>
                        <span className="text-sm text-[#6B6B6B] line-through">{formatBDT(product.price)}</span>
                        <span className="text-[11px] font-medium text-[#B76E79]">
                          -{getDiscountPercent(product.price, product.discountPrice)}%
                        </span>
                      </>
                    )}
                  </div>

                  <p className="text-xs text-[#6B6B6B] mt-4 leading-relaxed line-clamp-3">{product.description}</p>

                  {/* Colour */}
                  <div className="mt-5">
                    <p className="text-[11px] uppercase tracking-[0.14em] text-[#6B6B6B] mb-2">
                      Colour: <strong className="text-[#1A1A1A]">{selectedColor}</strong>
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {product.colors.map((c) => (
                        <button
                          key={c.name}
                          type="button"
                          onClick={() => setSelectedColor(c.name)}
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[6px] border text-xs ${
                            selectedColor === c.name
                              ? 'border-[#B76E79] bg-[#FFF8F9] font-medium'
                              : 'border-[#F1E3E6] text-[#6B6B6B]'
                          }`}
                        >
                          <span className="w-3.5 h-3.5 rounded-full border border-black/10" style={{ backgroundColor: c.hex }} />
                          {c.name}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Size */}
                  <div className="mt-4">
                    <p className="text-[11px] uppercase tracking-[0.14em] text-[#6B6B6B] mb-2">
                      Size: <strong className="text-[#1A1A1A]">{selectedSize}</strong>
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {product.sizes.map((sz) => {
                        const v = product.variants.find((item) => item.size === sz && item.color === selectedColor);
                        const out = v ? v.stock <= 0 : false;
                        return (
                          <button
                            key={sz}
                            type="button"
                            disabled={out}
                            onClick={() => setSelectedSize(sz)}
                            className={`px-3 py-1.5 rounded-[6px] border text-xs ${
                              selectedSize === sz
                                ? 'bg-[#B76E79] text-white border-[#B76E79]'
                                : out
                                  ? 'border-[#F1E3E6] text-[#6B6B6B]/40 line-through cursor-not-allowed'
                                  : 'border-[#F1E3E6] text-[#1A1A1A] hover:border-[#B76E79]'
                            }`}
                          >
                            {sz}
                          </button>
                        );
                      })}
                    </div>
                    <p className="mt-2 text-[11px] text-[#6B6B6B] inline-flex items-center gap-1">
                      {variantStock > 0 ? (
                        <>
                          <Check className="w-3 h-3 text-[#B76E79]" /> {variantStock} in stock
                        </>
                      ) : (
                        <span className="text-rose-700">Selected variant out of stock</span>
                      )}
                    </p>
                  </div>
                </div>

                {/* Actions */}
                <div className="mt-6 space-y-2.5">
                  <div className="flex gap-2.5">
                    <button
                      type="button"
                      disabled={variantStock <= 0}
                      onClick={() => {
                        addToCart(product.id, selectedSize, selectedColor, 1);
                        closeQuickView();
                        openMiniCart();
                      }}
                      className="flex-1 btn-primary py-3 text-xs uppercase tracking-[0.16em] inline-flex items-center justify-center gap-2"
                    >
                      <ShoppingBag className="w-4 h-4" />
                      {variantStock <= 0 ? 'Sold Out' : 'Add to Bag'}
                    </button>
                    <button
                      type="button"
                      onClick={() => toggleWishlist(product.id)}
                      aria-label="Toggle wishlist"
                      className="btn-secondary px-3.5"
                    >
                      <Heart className={`w-4 h-4 ${isWishlisted ? 'fill-[#B76E79] text-[#B76E79]' : ''}`} />
                    </button>
                  </div>

                  <Link
                    to={`/product/${product.slug}`}
                    onClick={closeQuickView}
                    className="block text-center text-xs text-[#B76E79] hover:underline py-1 inline-flex items-center justify-center gap-1 w-full"
                  >
                    View Full Details & Reviews <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
