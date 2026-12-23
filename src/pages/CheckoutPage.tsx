import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { ShieldCheck, Truck, CreditCard, Wallet, Banknote, CheckCircle2 } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { IMAGES } from '../data/images';
import { PageBanner } from '../components/PageBanner';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { formatBDT, getEffectivePrice } from '../utils/format';

export const CheckoutPage: React.FC = () => {
  const { cart, products, currentUser, siteSettings, validateCoupon, placeOrder } = useStore();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  useDocumentTitle('Checkout');

  const defaultAddr = currentUser?.addresses.find((a) => a.isDefault) || currentUser?.addresses[0];

  const [fullName, setFullName] = useState(defaultAddr?.recipientName || currentUser?.name || '');
  const [email, setEmail] = useState(currentUser?.email || '');
  const [phone, setPhone] = useState(defaultAddr?.phone || currentUser?.phone || '');
  const [street, setStreet] = useState(defaultAddr?.street || '');
  const [area, setArea] = useState(defaultAddr?.area || '');
  const [city, setCity] = useState(defaultAddr?.city || 'Dhaka');
  const [postalCode, setPostalCode] = useState(defaultAddr?.postalCode || '1209');

  const [deliveryMethod, setDeliveryMethod] = useState<'standard' | 'express' | 'same-day'>('standard');
  const [paymentMethod, setPaymentMethod] = useState<'Cash on Delivery' | 'bKash' | 'Nagad' | 'Card'>('Cash on Delivery');
  const [paymentRef, setPaymentRef] = useState('');
  const [couponCode, setCouponCode] = useState(searchParams.get('coupon') || '');
  const [errors, setErrors] = useState<Record<string, string>>({});

  const items = cart
    .map((ci) => {
      const product = products.find((p) => p.id === ci.productId);
      if (!product) return null;
      const unitPrice = getEffectivePrice(product.price, product.discountPrice);
      return { ...ci, product, unitPrice, lineTotal: unitPrice * ci.quantity };
    })
    .filter((x): x is NonNullable<typeof x> => Boolean(x));

  if (items.length === 0) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center">
        <h1 className="font-serif text-3xl text-[#1A1A1A]">Your shopping bag is empty</h1>
        <p className="text-sm text-[#6B6B6B] mt-2">Add pieces to your bag before checking out.</p>
        <Link to="/shop" className="mt-6 inline-block btn-primary px-6 py-3 text-xs uppercase tracking-[0.16em]">
          Return to Shop
        </Link>
      </div>
    );
  }

  const subtotal = items.reduce((s, i) => s + i.lineTotal, 0);
  const couponRes = couponCode ? validateCoupon(couponCode, subtotal) : { ok: false, discount: 0 };
  const discount = couponRes.ok ? couponRes.discount : 0;
  const isDhaka = city.toLowerCase().includes('dhaka');
  let deliveryCharge =
    subtotal >= siteSettings.freeDeliveryThreshold && deliveryMethod === 'standard'
      ? 0
      : isDhaka
        ? siteSettings.defaultDeliveryDhaka
        : siteSettings.defaultDeliveryOutside;
  if (deliveryMethod === 'express') deliveryCharge = 150;
  if (deliveryMethod === 'same-day') deliveryCharge = 250;
  const total = Math.max(0, subtotal - discount + deliveryCharge);

  const selectSavedAddress = (addrId: string) => {
    const found = currentUser?.addresses.find((a) => a.id === addrId);
    if (!found) return;
    setFullName(found.recipientName);
    setPhone(found.phone);
    setStreet(found.street);
    setArea(found.area);
    setCity(found.city);
    setPostalCode(found.postalCode);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const nextErr: Record<string, string> = {};
    if (!fullName.trim()) nextErr.fullName = 'Full name is required.';
    if (!email.trim() || !email.includes('@')) nextErr.email = 'Valid email is required.';
    if (!phone.trim() || phone.length < 10) nextErr.phone = 'Valid Bangladeshi phone number is required.';
    if (!street.trim()) nextErr.street = 'House / Road address is required.';
    if (!area.trim()) nextErr.area = 'Area / Thana is required.';
    if (!city.trim()) nextErr.city = 'City / District is required.';
    if (paymentMethod !== 'Cash on Delivery' && paymentRef.trim().length < 4) {
      nextErr.paymentRef =
        paymentMethod === 'Card'
          ? 'Please enter the last 4 digits or demo card number.'
          : `Please enter your ${paymentMethod} wallet number or TrxID.`;
    }

    if (Object.keys(nextErr).length > 0) {
      setErrors(nextErr);
      return;
    }

    const order = placeOrder({
      customerName: fullName.trim(),
      customerEmail: email.trim(),
      customerPhone: phone.trim(),
      shippingAddress: {
        id: 'checkout-addr',
        label: 'Delivery',
        recipientName: fullName.trim(),
        phone: phone.trim(),
        street: street.trim(),
        area: area.trim(),
        city: city.trim(),
        postalCode: postalCode.trim(),
      },
      deliveryMethod,
      paymentMethod,
      couponCode: couponRes.ok ? couponCode : undefined,
    });

    navigate(`/order-confirmation/${order.orderNumber}`);
  };

  return (
    <div>
      <PageBanner
        eyebrow="Secure Checkout"
        title="Complete Your Order"
        subtitle="Encrypted nationwide checkout supporting Cash on Delivery, bKash, Nagad, and Cards."
        image={IMAGES.bannerOffice}
        compact
        breadcrumbs={[
          { label: 'Home', to: '/' },
          { label: 'Bag', to: '/cart' },
          { label: 'Checkout' },
        ]}
      />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">

      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-7 space-y-8">
          {/* Saved Addresses */}
          {currentUser && currentUser.addresses.length > 0 && (
            <div className="bg-[#FFF8F9] border border-[#F1E3E6] rounded-[8px] p-5">
              <p className="text-xs uppercase tracking-[0.16em] text-[#B76E79] mb-3">Saved Delivery Addresses</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {currentUser.addresses.map((addr) => (
                  <button
                    key={addr.id}
                    type="button"
                    onClick={() => selectSavedAddress(addr.id)}
                    className="text-left p-3.5 bg-white border border-[#F1E3E6] hover:border-[#B76E79] rounded-[8px] text-xs"
                  >
                    <p className="font-medium text-[#1A1A1A]">{addr.label}</p>
                    <p className="text-[#6B6B6B] mt-0.5">{addr.street}, {addr.area}, {addr.city}</p>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* 1. Delivery Details */}
          <div className="bg-white border border-[#F1E3E6] rounded-[8px] p-6">
            <h2 className="font-serif text-xl text-[#1A1A1A] mb-5">1. Delivery Address</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <label className="block text-xs uppercase tracking-[0.12em] text-[#6B6B6B] mb-1.5">Full Name *</label>
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full border border-[#F1E3E6] rounded-[8px] px-3.5 py-2.5 text-sm focus:border-[#B76E79] focus:outline-none"
                />
                {errors.fullName && <p className="text-xs text-rose-700 mt-1">{errors.fullName}</p>}
              </div>

              <div>
                <label className="block text-xs uppercase tracking-[0.12em] text-[#6B6B6B] mb-1.5">Email Address *</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full border border-[#F1E3E6] rounded-[8px] px-3.5 py-2.5 text-sm focus:border-[#B76E79] focus:outline-none"
                />
                {errors.email && <p className="text-xs text-rose-700 mt-1">{errors.email}</p>}
              </div>

              <div>
                <label className="block text-xs uppercase tracking-[0.12em] text-[#6B6B6B] mb-1.5">Phone Number *</label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+880 17XX-XXXXXX"
                  className="w-full border border-[#F1E3E6] rounded-[8px] px-3.5 py-2.5 text-sm focus:border-[#B76E79] focus:outline-none"
                />
                {errors.phone && <p className="text-xs text-rose-700 mt-1">{errors.phone}</p>}
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs uppercase tracking-[0.12em] text-[#6B6B6B] mb-1.5">Street / House / Flat *</label>
                <input
                  type="text"
                  value={street}
                  onChange={(e) => setStreet(e.target.value)}
                  placeholder="Apartment, House, Road"
                  className="w-full border border-[#F1E3E6] rounded-[8px] px-3.5 py-2.5 text-sm focus:border-[#B76E79] focus:outline-none"
                />
                {errors.street && <p className="text-xs text-rose-700 mt-1">{errors.street}</p>}
              </div>

              <div>
                <label className="block text-xs uppercase tracking-[0.12em] text-[#6B6B6B] mb-1.5">Area / Thana *</label>
                <input
                  type="text"
                  value={area}
                  onChange={(e) => setArea(e.target.value)}
                  placeholder="e.g. Banani, Dhanmondi, Uttara"
                  className="w-full border border-[#F1E3E6] rounded-[8px] px-3.5 py-2.5 text-sm focus:border-[#B76E79] focus:outline-none"
                />
                {errors.area && <p className="text-xs text-rose-700 mt-1">{errors.area}</p>}
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs uppercase tracking-[0.12em] text-[#6B6B6B] mb-1.5">District *</label>
                  <select
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="w-full border border-[#F1E3E6] rounded-[8px] px-3 py-2.5 text-sm bg-white focus:border-[#B76E79] focus:outline-none"
                  >
                    {['Dhaka', 'Chattogram', 'Sylhet', 'Rajshahi', 'Khulna', 'Barishal', 'Rangpur', 'Mymensingh'].map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs uppercase tracking-[0.12em] text-[#6B6B6B] mb-1.5">Postal Code</label>
                  <input
                    type="text"
                    value={postalCode}
                    onChange={(e) => setPostalCode(e.target.value)}
                    className="w-full border border-[#F1E3E6] rounded-[8px] px-3 py-2.5 text-sm focus:border-[#B76E79] focus:outline-none"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* 2. Delivery Method */}
          <div className="bg-white border border-[#F1E3E6] rounded-[8px] p-6">
            <h2 className="font-serif text-xl text-[#1A1A1A] mb-5 flex items-center gap-2">
              <Truck className="w-5 h-5 text-[#B76E79]" /> 2. Delivery Method
            </h2>
            <div className="space-y-3">
              {[
                {
                  id: 'standard',
                  title: 'Standard Delivery (1–2 days Dhaka / 3–5 days Nationwide)',
                  price:
                    subtotal >= siteSettings.freeDeliveryThreshold
                      ? 'Complimentary'
                      : formatBDT(isDhaka ? siteSettings.defaultDeliveryDhaka : siteSettings.defaultDeliveryOutside),
                },
                { id: 'express', title: 'Express Priority Courier (Next Business Day)', price: formatBDT(150) },
                { id: 'same-day', title: 'Same-Day White-Glove Delivery (Dhaka Metro)', price: formatBDT(250) },
              ].map((opt) => (
                <label
                  key={opt.id}
                  className={`flex items-center justify-between p-4 rounded-[8px] border cursor-pointer transition-colors ${
                    deliveryMethod === opt.id ? 'border-[#B76E79] bg-[#FFF8F9]' : 'border-[#F1E3E6]'
                  }`}
                >
                  <span className="flex items-center gap-3 text-sm">
                    <input
                      type="radio"
                      name="delivery"
                      checked={deliveryMethod === opt.id}
                      onChange={() => setDeliveryMethod(opt.id as typeof deliveryMethod)}
                      className="accent-[#B76E79]"
                    />
                    {opt.title}
                  </span>
                  <span className="text-sm font-medium text-[#1A1A1A]">{opt.price}</span>
                </label>
              ))}
            </div>
          </div>

          {/* 3. Payment Method */}
          <div className="bg-white border border-[#F1E3E6] rounded-[8px] p-6">
            <h2 className="font-serif text-xl text-[#1A1A1A] mb-5">3. Payment Method</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {[
                { id: 'Cash on Delivery', enabled: siteSettings.paymentMethods.cod, icon: Banknote, desc: 'Pay in cash at your doorstep' },
                { id: 'bKash', enabled: siteSettings.paymentMethods.bkash, icon: Wallet, desc: 'Instant bKash MFS checkout' },
                { id: 'Nagad', enabled: siteSettings.paymentMethods.nagad, icon: Wallet, desc: 'Fast Nagad mobile payment' },
                { id: 'Card', enabled: siteSettings.paymentMethods.card, icon: CreditCard, desc: 'Visa, Mastercard & Amex' },
              ]
                .filter((m) => m.enabled)
                .map((m) => {
                  const Icon = m.icon;
                  return (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setPaymentMethod(m.id as typeof paymentMethod)}
                      className={`text-left p-4 rounded-[8px] border transition-colors ${
                        paymentMethod === m.id ? 'border-[#B76E79] bg-[#FFF8F9]' : 'border-[#F1E3E6] hover:border-[#B76E79]/60'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="inline-flex items-center gap-2 text-sm font-medium text-[#1A1A1A]">
                          <Icon className="w-4 h-4 text-[#B76E79]" /> {m.id}
                        </span>
                        {paymentMethod === m.id && <CheckCircle2 className="w-4 h-4 text-[#B76E79]" />}
                      </div>
                      <p className="text-xs text-[#6B6B6B] mt-1">{m.desc}</p>
                    </button>
                  );
                })}
            </div>

            {paymentMethod !== 'Cash on Delivery' && (
              <div className="mt-4 p-4 rounded-[8px] bg-[#FFF8F9] border border-[#F1E3E6]">
                <label className="block text-xs uppercase tracking-[0.12em] text-[#1A1A1A] mb-1.5">
                  {paymentMethod === 'Card'
                    ? 'Card Number (Demo Checkout)'
                    : `${paymentMethod} Wallet Number / Reference`}
                </label>
                <input
                  type="text"
                  value={paymentRef}
                  onChange={(e) => setPaymentRef(e.target.value)}
                  placeholder={paymentMethod === 'Card' ? '4242 •••• •••• 4242' : '017XX-XXXXXX'}
                  className="w-full bg-white border border-[#F1E3E6] rounded-[8px] px-3.5 py-2.5 text-sm focus:border-[#B76E79] focus:outline-none"
                />
                {errors.paymentRef && <p className="text-xs text-rose-700 mt-1">{errors.paymentRef}</p>}
              </div>
            )}
          </div>
        </div>

        {/* Summary Column */}
        <aside className="lg:col-span-5">
          <div className="bg-[#FFF8F9] border border-[#F1E3E6] rounded-[8px] p-6 sticky top-28">
            <h2 className="font-serif text-xl text-[#1A1A1A] pb-4 border-b border-[#F1E3E6]">Order Summary</h2>
            <div className="divide-y divide-[#F1E3E6] max-h-72 overflow-y-auto my-4">
              {items.map((item) => (
                <div key={item.id} className="py-3 flex items-center gap-3">
                  <img src={item.product.images[0]} alt={item.product.name} className="w-14 h-16 object-cover rounded-[6px]" />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-[#1A1A1A] truncate">{item.product.name}</p>
                    <p className="text-xs text-[#6B6B6B]">{item.size} · {item.color} × {item.quantity}</p>
                  </div>
                  <p className="text-sm font-medium text-[#1A1A1A]">{formatBDT(item.lineTotal)}</p>
                </div>
              ))}
            </div>

            <div className="mb-4">
              <label className="text-xs text-[#6B6B6B] block mb-1">Coupon Code</label>
              <input
                type="text"
                value={couponCode}
                onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                placeholder="WELCOME15"
                className="w-full bg-white border border-[#F1E3E6] rounded-[8px] px-3 py-2 text-xs uppercase focus:border-[#B76E79] focus:outline-none"
              />
            </div>

            <dl className="space-y-2.5 text-sm border-t border-[#F1E3E6] pt-4">
              <div className="flex justify-between text-[#6B6B6B]">
                <dt>Subtotal</dt>
                <dd className="text-[#1A1A1A]">{formatBDT(subtotal)}</dd>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-[#B76E79]">
                  <dt>Coupon Savings ({couponCode})</dt>
                  <dd>-{formatBDT(discount)}</dd>
                </div>
              )}
              <div className="flex justify-between text-[#6B6B6B]">
                <dt>Delivery</dt>
                <dd className="text-[#1A1A1A]">{deliveryCharge === 0 ? 'Complimentary' : formatBDT(deliveryCharge)}</dd>
              </div>
              <div className="flex justify-between font-medium text-base text-[#1A1A1A] pt-3 border-t border-[#F1E3E6]">
                <dt>Grand Total</dt>
                <dd className="font-serif text-2xl">{formatBDT(total)}</dd>
              </div>
            </dl>

            <button
              type="submit"
              className="mt-6 w-full btn-primary py-3.5 text-xs uppercase tracking-[0.18em]"
            >
              Place Order · {formatBDT(total)}
            </button>

            <p className="mt-3 text-[11px] text-[#6B6B6B] flex items-center justify-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-[#B76E79]" /> Encrypted checkout · Authentic Guarantee
            </p>
          </div>
        </aside>
      </form>
      </div>
    </div>
  );
};
