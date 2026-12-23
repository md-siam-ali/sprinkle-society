import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { X, Minus, Plus, Trash2, ShoppingBag, Truck, ArrowRight } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { useUI } from '../context/UIContext';
import { EditorialImage } from './EditorialImage';
import { LUXURY_EASE } from './MotionPrimitives';
import { formatBDT, getEffectivePrice } from '../utils/format';

export const MiniCartDrawer: React.FC = () => {
  const { cart, products, sellers, siteSettings, updateCartQty, removeFromCart } = useStore();
  const { miniCartOpen, closeMiniCart } = useUI();
  const navigate = useNavigate();

  const items = cart
    .map((ci) => {
      const product = products.find((p) => p.id === ci.productId);
      if (!product) return null;
      const seller = sellers.find((s) => s.id === product.sellerId);
      const unitPrice = getEffectivePrice(product.price, product.discountPrice);
      return { ...ci, product, seller, unitPrice, lineTotal: unitPrice * ci.quantity };
    })
    .filter((x): x is NonNullable<typeof x> => Boolean(x));

  const subtotal = items.reduce((s, i) => s + i.lineTotal, 0);
  const threshold = siteSettings.freeDeliveryThreshold;
  const remaining = Math.max(0, threshold - subtotal);
  const progressPct = Math.min(100, Math.round((subtotal / threshold) * 100));

  return (
    <AnimatePresence>
      {miniCartOpen && (
        <div className="fixed inset-0 z-[95] flex justify-end" role="dialog" aria-modal="true" aria-label="Shopping Bag">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            onClick={closeMiniCart}
            className="fixed inset-0 bg-black/40 backdrop-blur-[2px]"
          />

          {/* Slide-Out Drawer Panel */}
          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.38, ease: LUXURY_EASE }}
            className="relative z-10 w-full max-w-md bg-white h-full shadow-2xl flex flex-col border-l border-[#F1E3E6]"
          >
            {/* Header */}
            <div className="px-6 py-5 border-b border-[#F1E3E6] flex items-center justify-between">
              <div>
                <p className="editorial-label text-[#B76E79]">Your Bag</p>
                <h2 className="font-serif text-xl text-[#1A1A1A] mt-0.5">
                  Shopping Bag ({items.reduce((s, i) => s + i.quantity, 0)})
                </h2>
              </div>
              <button
                type="button"
                onClick={closeMiniCart}
                aria-label="Close bag drawer"
                className="p-2 rounded-full hover:bg-[#FFF8F9] text-[#6B6B6B] hover:text-[#1A1A1A] transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Free Delivery Progress Bar */}
            {items.length > 0 && (
              <div className="px-6 py-3.5 bg-[#FFF8F9] border-b border-[#F1E3E6]">
                <div className="flex items-center gap-2 text-xs text-[#1A1A1A]">
                  <Truck className="w-4 h-4 text-[#B76E79] shrink-0" />
                  {remaining > 0 ? (
                    <span>
                      Add <strong className="text-[#B76E79]">{formatBDT(remaining)}</strong> for complimentary delivery
                    </span>
                  ) : (
                    <span className="text-[#B76E79] font-medium">Complimentary nationwide delivery unlocked!</span>
                  )}
                </div>
                <div className="mt-2 h-1.5 w-full bg-[#F1E3E6] rounded-full overflow-hidden">
                  <motion.div
                    className="h-full bg-[#B76E79] rounded-full"
                    initial={{ width: 0 }}
                    animate={{ width: `${progressPct}%` }}
                    transition={{ duration: 0.45, ease: LUXURY_EASE }}
                  />
                </div>
              </div>
            )}

            {/* Items */}
            <div className="flex-1 overflow-y-auto px-6 py-4">
              {items.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center py-12">
                  <div className="w-14 h-14 rounded-full bg-[#FFF8F9] border border-[#F1E3E6] flex items-center justify-center text-[#B76E79]">
                    <ShoppingBag className="w-6 h-6" />
                  </div>
                  <p className="font-serif text-xl text-[#1A1A1A] mt-4">Your bag is empty</p>
                  <p className="text-xs text-[#6B6B6B] mt-1.5 max-w-xs">
                    Explore curated women’s dresses, Jamdani sarees, leather handbags, and botanical beauty.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      closeMiniCart();
                      navigate('/shop');
                    }}
                    className="mt-6 btn-primary px-6 py-2.5 text-xs uppercase tracking-[0.16em]"
                  >
                    Explore Shop
                  </button>
                </div>
              ) : (
                <ul className="divide-y divide-[#F1E3E6]">
                  <AnimatePresence initial={false}>
                    {items.map((item) => (
                      <motion.li
                        key={item.id}
                        layout
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, height: 0, marginBottom: 0, overflow: 'hidden' }}
                        transition={{ duration: 0.28 }}
                        className="py-4 flex gap-3.5"
                      >
                        <Link
                          to={`/product/${item.product.slug}`}
                          onClick={closeMiniCart}
                          className="w-20 aspect-[3/4] rounded-[6px] overflow-hidden bg-[#FFF8F9] border border-[#F1E3E6] shrink-0"
                        >
                          <EditorialImage
                            src={item.product.images[0]}
                            alt={item.product.name}
                            className="w-full h-full object-cover"
                          />
                        </Link>
                        <div className="flex-1 min-w-0 flex flex-col justify-between">
                          <div>
                            <div className="flex items-start justify-between gap-2">
                              <Link
                                to={`/product/${item.product.slug}`}
                                onClick={closeMiniCart}
                                className="font-serif text-sm text-[#1A1A1A] hover:text-[#B76E79] line-clamp-1"
                              >
                                {item.product.name}
                              </Link>
                              <button
                                type="button"
                                onClick={() => removeFromCart(item.id)}
                                aria-label="Remove item"
                                className="text-[#6B6B6B] hover:text-rose-700 p-0.5"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                            <p className="text-[11px] text-[#6B6B6B] mt-0.5">
                              {item.size} · {item.color}
                            </p>
                          </div>

                          <div className="flex items-center justify-between mt-3">
                            <div className="inline-flex items-center border border-[#F1E3E6] rounded-[6px]">
                              <button
                                type="button"
                                onClick={() => updateCartQty(item.id, item.quantity - 1)}
                                className="px-2 py-1 text-[#6B6B6B] hover:text-[#1A1A1A]"
                                aria-label="Decrease"
                              >
                                <Minus className="w-3 h-3" />
                              </button>
                              <span className="px-2 text-xs font-medium">{item.quantity}</span>
                              <button
                                type="button"
                                onClick={() => updateCartQty(item.id, item.quantity + 1)}
                                className="px-2 py-1 text-[#6B6B6B] hover:text-[#1A1A1A]"
                                aria-label="Increase"
                              >
                                <Plus className="w-3 h-3" />
                              </button>
                            </div>
                            <span className="text-sm font-medium text-[#1A1A1A]">{formatBDT(item.lineTotal)}</span>
                          </div>
                        </div>
                      </motion.li>
                    ))}
                  </AnimatePresence>
                </ul>
              )}
            </div>

            {/* Footer */}
            {items.length > 0 && (
              <div className="p-6 border-t border-[#F1E3E6] bg-[#FFF8F9] space-y-3">
                <div className="flex items-baseline justify-between">
                  <span className="text-xs uppercase tracking-[0.14em] text-[#6B6B6B]">Subtotal</span>
                  <span className="font-serif text-2xl text-[#1A1A1A]">{formatBDT(subtotal)}</span>
                </div>
                <p className="text-[11px] text-[#6B6B6B]">
                  Promo codes and delivery options calculated at checkout.
                </p>
                <div className="grid grid-cols-2 gap-2.5 pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      closeMiniCart();
                      navigate('/cart');
                    }}
                    className="btn-secondary py-3 text-xs uppercase tracking-[0.14em]"
                  >
                    View Bag
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      closeMiniCart();
                      navigate('/checkout');
                    }}
                    className="btn-primary py-3 text-xs uppercase tracking-[0.14em] inline-flex items-center justify-center gap-1.5"
                  >
                    Checkout <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            )}
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
};
