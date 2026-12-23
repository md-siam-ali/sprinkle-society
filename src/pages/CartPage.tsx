import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Minus, Plus, Trash2, ShoppingBag, Tag, ArrowRight, Truck } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { IMAGES } from '../data/images';
import { EditorialImage } from '../components/EditorialImage';
import { PageBanner } from '../components/PageBanner';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { formatBDT, getEffectivePrice } from '../utils/format';

export const CartPage: React.FC = () => {
  const { cart, products, sellers, siteSettings, updateCartQty, removeFromCart, validateCoupon } = useStore();
  const navigate = useNavigate();
  useDocumentTitle('Shopping Bag');

  const [couponInput, setCouponInput] = useState('');
  const [appliedCode, setAppliedCode] = useState('');
  const [couponError, setCouponError] = useState('');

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
  const couponResult = appliedCode ? validateCoupon(appliedCode, subtotal) : { ok: false, discount: 0 };
  const discount = couponResult.ok ? couponResult.discount : 0;
  const freeThreshold = siteSettings.freeDeliveryThreshold;
  const deliveryCharge = subtotal >= freeThreshold || subtotal === 0 ? 0 : siteSettings.defaultDeliveryDhaka;
  const total = Math.max(0, subtotal - discount + deliveryCharge);
  const remainingForFree = Math.max(0, freeThreshold - subtotal);

  const handleApplyCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    setCouponError('');
    const check = validateCoupon(couponInput, subtotal);
    if (!check.ok) {
      setCouponError(check.error || 'Invalid coupon');
      setAppliedCode('');
    } else {
      setAppliedCode(couponInput.trim().toUpperCase());
    }
  };

  if (items.length === 0) {
    return (
      <div>
        <PageBanner
          eyebrow="Your Selection"
          title="Shopping Bag"
          subtitle="Complimentary delivery nationwide on orders above ৳3,000."
          image={IMAGES.bags1}
          compact
          breadcrumbs={[{ label: 'Home', to: '/' }, { label: 'Shopping Bag' }]}
        />
        <div className="max-w-3xl mx-auto px-4 py-16 text-center">
          <div className="bg-[#FFF8F9] border border-[#F1E3E6] rounded-[8px] p-14">
            <div className="w-14 h-14 rounded-full bg-white border border-[#F1E3E6] flex items-center justify-center mx-auto text-[#B76E79]">
              <ShoppingBag className="w-6 h-6" />
            </div>
            <h2 className="font-serif text-3xl text-[#1A1A1A] mt-5">Your shopping bag is empty</h2>
            <p className="text-sm text-[#6B6B6B] mt-2 max-w-md mx-auto">
              Discover timeless silhouettes, handloom Jamdani sarees, fine pearls, and botanical beauty curated exclusively for her.
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <Link to="/collection/new-arrivals" className="btn-primary px-7 py-3 text-xs uppercase tracking-[0.16em]">
                Shop New Arrivals
              </Link>
              <Link to="/wishlist" className="btn-secondary px-7 py-3 text-xs uppercase tracking-[0.16em]">
                View Wishlist
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div>
      <PageBanner
        eyebrow="Your Selection"
        title={`Shopping Bag (${items.reduce((s, i) => s + i.quantity, 0)})`}
        subtitle="Review your curated pieces, apply a promo code, and proceed to secure checkout."
        image={IMAGES.bags1}
        compact
        breadcrumbs={[{ label: 'Home', to: '/' }, { label: 'Shopping Bag' }]}
      />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">

      {/* Free Delivery Progress */}
      <div className="mb-8 bg-[#FFF8F9] border border-[#F1E3E6] rounded-[8px] p-4 flex items-center gap-3 text-xs">
        <Truck className="w-4 h-4 text-[#B76E79] shrink-0" />
        {remainingForFree > 0 ? (
          <p className="text-[#1A1A1A]">
            Add <strong>{formatBDT(remainingForFree)}</strong> more to enjoy{' '}
            <span className="text-[#B76E79] font-medium">Complimentary Nationwide Standard Delivery</span>.
          </p>
        ) : (
          <p className="text-[#B76E79] font-medium">
            Congratulations! Your bag qualifies for Complimentary Nationwide Standard Delivery.
          </p>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        {/* Bag Line Items */}
        <div className="lg:col-span-8 space-y-4">
          {items.map((item) => (
            <div
              key={item.id}
              className="flex flex-col sm:flex-row gap-5 bg-white border border-[#F1E3E6] rounded-[8px] p-4"
            >
              <Link
                to={`/product/${item.product.slug}`}
                className="w-24 sm:w-28 aspect-[3/4] shrink-0 rounded-[6px] overflow-hidden bg-[#FFF8F9]"
              >
                <EditorialImage src={item.product.images[0]} alt={item.product.name} className="w-full h-full object-cover" />
              </Link>

              <div className="flex-1 flex flex-col justify-between">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <Link
                      to={`/product/${item.product.slug}`}
                      className="font-serif text-lg text-[#1A1A1A] hover:text-[#B76E79]"
                    >
                      {item.product.name}
                    </Link>
                    {item.seller && <p className="text-xs text-[#6B6B6B] mt-0.5">Sold by {item.seller.name}</p>}
                    <p className="text-xs text-[#6B6B6B] mt-2">
                      Size: <strong className="text-[#1A1A1A]">{item.size}</strong> · Colour:{' '}
                      <strong className="text-[#1A1A1A]">{item.color}</strong>
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => removeFromCart(item.id)}
                    className="text-[#6B6B6B] hover:text-rose-700 p-1"
                    aria-label="Remove item"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                <div className="mt-4 flex items-center justify-between">
                  <div className="inline-flex items-center border border-[#F1E3E6] rounded-[8px]">
                    <button
                      type="button"
                      onClick={() => updateCartQty(item.id, item.quantity - 1)}
                      className="px-2.5 py-1.5 text-[#6B6B6B] hover:text-[#1A1A1A]"
                      aria-label="Decrease quantity"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <span className="px-3 text-xs font-medium">{item.quantity}</span>
                    <button
                      type="button"
                      onClick={() => updateCartQty(item.id, item.quantity + 1)}
                      className="px-2.5 py-1.5 text-[#6B6B6B] hover:text-[#1A1A1A]"
                      aria-label="Increase quantity"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="text-right">
                    <p className="text-base font-medium text-[#1A1A1A]">{formatBDT(item.lineTotal)}</p>
                    {item.quantity > 1 && (
                      <p className="text-[11px] text-[#6B6B6B]">{formatBDT(item.unitPrice)} each</p>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Order Summary */}
        <aside className="lg:col-span-4">
          <div className="bg-[#FFF8F9] border border-[#F1E3E6] rounded-[8px] p-6 sticky top-28">
            <h2 className="font-serif text-xl text-[#1A1A1A] pb-4 border-b border-[#F1E3E6]">Order Summary</h2>

            {/* Coupon Code */}
            <form onSubmit={handleApplyCoupon} className="mt-5">
              <label className="text-xs uppercase tracking-[0.14em] text-[#6B6B6B] flex items-center gap-1.5 mb-2">
                <Tag className="w-3.5 h-3.5 text-[#B76E79]" /> Promo / Coupon Code
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={couponInput}
                  onChange={(e) => setCouponInput(e.target.value)}
                  placeholder="Try WELCOME15 or SPRINKLE10"
                  className="flex-1 bg-white border border-[#F1E3E6] rounded-[8px] px-3 py-2 text-xs uppercase focus:border-[#B76E79] focus:outline-none"
                />
                <button type="submit" className="btn-secondary px-4 py-2 text-xs uppercase tracking-wider">
                  Apply
                </button>
              </div>
              {couponError && <p className="text-xs text-rose-700 mt-1.5">{couponError}</p>}
              {appliedCode && couponResult.ok && (
                <p className="text-xs text-[#B76E79] mt-1.5 font-medium">
                  Code {appliedCode} applied — saving {formatBDT(discount)}!
                </p>
              )}
            </form>

            <dl className="mt-6 space-y-3 text-sm border-t border-[#F1E3E6] pt-5">
              <div className="flex justify-between text-[#6B6B6B]">
                <dt>Subtotal</dt>
                <dd className="text-[#1A1A1A] font-medium">{formatBDT(subtotal)}</dd>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-[#B76E79]">
                  <dt>Discount ({appliedCode})</dt>
                  <dd>-{formatBDT(discount)}</dd>
                </div>
              )}
              <div className="flex justify-between text-[#6B6B6B]">
                <dt>Estimated Delivery</dt>
                <dd className="text-[#1A1A1A]">{deliveryCharge === 0 ? 'Complimentary' : formatBDT(deliveryCharge)}</dd>
              </div>
              <div className="flex justify-between text-base font-medium text-[#1A1A1A] pt-3 border-t border-[#F1E3E6]">
                <dt>Total</dt>
                <dd className="font-serif text-xl">{formatBDT(total)}</dd>
              </div>
            </dl>

            <button
              type="button"
              onClick={() => navigate(`/checkout${appliedCode ? `?coupon=${appliedCode}` : ''}`)}
              className="mt-6 w-full btn-primary py-3.5 text-xs uppercase tracking-[0.18em] inline-flex items-center justify-center gap-2"
            >
              Proceed to Checkout <ArrowRight className="w-4 h-4" />
            </button>

            <Link
              to="/shop"
              className="mt-3 block text-center text-xs text-[#6B6B6B] hover:text-[#B76E79]"
            >
              Continue Shopping
            </Link>
          </div>
        </aside>
      </div>
      </div>
    </div>
  );
};
