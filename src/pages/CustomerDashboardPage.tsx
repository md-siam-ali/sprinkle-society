import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  LayoutDashboard,
  Package,
  Heart,
  Star,
  MapPin,
  Gift,
  Bell,
  Settings,
  LogOut,
  Printer,
  Trash2,
  Plus,
  Copy,
  Eye,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { IMAGES } from '../data/images';
import { ProductCard } from '../components/ProductCard';
import { PageBanner } from '../components/PageBanner';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { formatBDT, formatDate } from '../utils/format';
import { isStrongPassword } from '../utils/security';

type TabKey = 'overview' | 'orders' | 'wishlist' | 'reviews' | 'addresses' | 'rewards' | 'notifications' | 'profile';

export const CustomerDashboardPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const activeTab = (searchParams.get('tab') as TabKey) || 'overview';
  const setTab = (t: TabKey) => setSearchParams({ tab: t });
  const navigate = useNavigate();

  const {
    currentUser,
    logout,
    orders,
    products,
    wishlist,
    recentlyViewed,
    reviews,
    coupons,
    notifications,
    updateOrderStatus,
    requestOrderReturn,
    addReview,
    editReview,
    addAddress,
    deleteAddress,
    updateCurrentUserProfile,
    changeCurrentUserPassword,
    markNotificationRead,
    markAllNotificationsRead,
    showToast,
  } = useStore();

  useDocumentTitle('My Account');

  const [returnOrderId, setReturnOrderId] = useState<string | null>(null);
  const [returnReason, setReturnReason] = useState('');

  // Address Form
  const [showAddrForm, setShowAddrForm] = useState(false);
  const [addrLabel, setAddrLabel] = useState('');
  const [addrRecipient, setAddrRecipient] = useState(currentUser?.name || '');
  const [addrPhone, setAddrPhone] = useState(currentUser?.phone || '');
  const [addrStreet, setAddrStreet] = useState('');
  const [addrArea, setAddrArea] = useState('');
  const [addrCity, setAddrCity] = useState('Dhaka');
  const [addrPostal, setAddrPostal] = useState('');

  // Profile Form
  const [profName, setProfName] = useState(currentUser?.name || '');
  const [profEmail, setProfEmail] = useState(currentUser?.email || '');
  const [profPhone, setProfPhone] = useState(currentUser?.phone || '');
  const [curPwd, setCurPwd] = useState('');
  const [newPwd, setNewPwd] = useState('');
  const [pwdErr, setPwdErr] = useState('');

  // Review Write / Edit
  const [reviewProdId, setReviewProdId] = useState('');
  const [editingReviewId, setEditingReviewId] = useState<string | null>(null);
  const [revRating, setRevRating] = useState(5);
  const [revTitle, setRevTitle] = useState('');
  const [revComment, setRevComment] = useState('');

  if (!currentUser) return null;

  const myOrders = orders.filter((o) => o.customerId === currentUser.id);
  const myReviews = reviews.filter((r) => r.userId === currentUser.id);
  const myNotifs = notifications.filter((n) => n.userId === currentUser.id || (n.role === 'customer' && !n.userId));
  const unreadNotifs = myNotifs.filter((n) => !n.isRead).length;

  const wishlistProducts = wishlist
    .map((id) => products.find((p) => p.id === id))
    .filter((p): p is NonNullable<typeof p> => Boolean(p));
  const recentProducts = recentlyViewed
    .map((id) => products.find((p) => p.id === id))
    .filter((p): p is NonNullable<typeof p> => Boolean(p));

  // Purchased products eligible for new review
  const purchasedProducts = Array.from(
    new Map(
      myOrders
        .filter((o) => o.status !== 'Cancelled')
        .flatMap((o) => o.items)
        .map((item) => [item.productId, item])
    ).values()
  );

  const handleSaveAddress = (e: React.FormEvent) => {
    e.preventDefault();
    if (!addrLabel.trim() || !addrStreet.trim() || !addrArea.trim()) return;
    addAddress({
      label: addrLabel,
      recipientName: addrRecipient || currentUser.name,
      phone: addrPhone || currentUser.phone,
      street: addrStreet,
      area: addrArea,
      city: addrCity,
      postalCode: addrPostal || '1209',
      isDefault: currentUser.addresses.length === 0,
    });
    setShowAddrForm(false);
    setAddrLabel('');
    setAddrStreet('');
    setAddrArea('');
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setPwdErr('');
    updateCurrentUserProfile({
      name: profName.trim(),
      email: profEmail.trim(),
      phone: profPhone.trim(),
    });
    if (newPwd) {
      if (!curPwd) {
        setPwdErr('Please enter your current password to set a new password.');
        return;
      }
      const check = isStrongPassword(newPwd);
      if (!check.ok) {
        setPwdErr(check.error || 'Choose a stronger password.');
        return;
      }
      const res = await changeCurrentUserPassword(curPwd, newPwd);
      if (!res.ok) {
        setPwdErr(res.error || 'Failed to update password.');
        return;
      }
      setCurPwd('');
      setNewPwd('');
    }
  };

  const handleReviewSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!revTitle.trim() || !revComment.trim()) return;
    if (editingReviewId) {
      editReview(editingReviewId, { rating: revRating, title: revTitle, comment: revComment });
      setEditingReviewId(null);
    } else if (reviewProdId) {
      addReview({ productId: reviewProdId, rating: revRating, title: revTitle, comment: revComment });
      setReviewProdId('');
    }
    setRevTitle('');
    setRevComment('');
    setRevRating(5);
  };

  const navItems: { key: TabKey; label: string; icon: React.ComponentType<{ className?: string }>; badge?: number }[] = [
    { key: 'overview', label: 'Overview', icon: LayoutDashboard },
    { key: 'orders', label: 'My Orders', icon: Package, badge: myOrders.length },
    { key: 'wishlist', label: 'Wishlist & Viewed', icon: Heart, badge: wishlistProducts.length },
    { key: 'reviews', label: 'My Reviews', icon: Star },
    { key: 'addresses', label: 'Addresses', icon: MapPin },
    { key: 'rewards', label: 'Coupons & Rewards', icon: Gift },
    { key: 'notifications', label: 'Notifications', icon: Bell, badge: unreadNotifs },
    { key: 'profile', label: 'Profile Settings', icon: Settings },
  ];

  return (
    <div>
      <PageBanner
        eyebrow="Customer Sanctuary"
        title={`Welcome, ${currentUser.name}`}
        subtitle={`Member since ${formatDate(currentUser.joinedAt)} · ${currentUser.rewardPoints.toLocaleString()} Society Reward Points`}
        image={IMAGES.dress2}
        compact
        rightSlot={
          <button
            type="button"
            onClick={() => { logout(); navigate('/'); }}
            className="px-4 py-2.5 rounded-[8px] border border-white/70 bg-white/10 backdrop-blur-sm text-white hover:bg-white hover:text-[#1A1A1A] text-xs uppercase tracking-[0.14em] inline-flex items-center gap-2 transition-colors"
          >
            <LogOut className="w-3.5 h-3.5" /> Sign Out
          </button>
        }
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-12">

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Sidebar Navigation */}
        <aside className="lg:col-span-3">
          <nav className="bg-[#FFF8F9] border border-[#F1E3E6] rounded-[8px] p-3 space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => setTab(item.key)}
                  className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-[6px] text-sm transition-colors ${
                    activeTab === item.key
                      ? 'bg-[#B76E79] text-white font-medium'
                      : 'text-[#1A1A1A] hover:bg-white'
                  }`}
                >
                  <span className="inline-flex items-center gap-2.5">
                    <Icon className="w-4 h-4" />
                    {item.label}
                  </span>
                  {item.badge ? (
                    <span
                      className={`text-[11px] px-2 py-0.5 rounded-full ${
                        activeTab === item.key ? 'bg-white/20 text-white' : 'bg-white text-[#B76E79] border border-[#F1E3E6]'
                      }`}
                    >
                      {item.badge}
                    </span>
                  ) : null}
                </button>
              );
            })}
          </nav>
        </aside>

        {/* Main Content */}
        <div className="lg:col-span-9">
          {/* OVERVIEW */}
          {activeTab === 'overview' && (
            <div className="space-y-8">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                {[
                  { label: 'Total Orders', value: myOrders.length, tab: 'orders' as TabKey },
                  { label: 'Wishlist Pieces', value: wishlistProducts.length, tab: 'wishlist' as TabKey },
                  { label: 'Reward Points', value: currentUser.rewardPoints.toLocaleString(), tab: 'rewards' as TabKey },
                  { label: 'Saved Addresses', value: currentUser.addresses.length, tab: 'addresses' as TabKey },
                ].map((stat) => (
                  <button
                    key={stat.label}
                    type="button"
                    onClick={() => setTab(stat.tab)}
                    className="text-left bg-white border border-[#F1E3E6] hover:border-[#B76E79] rounded-[8px] p-5 transition-colors"
                  >
                    <p className="text-[11px] uppercase tracking-[0.14em] text-[#6B6B6B]">{stat.label}</p>
                    <p className="font-serif text-3xl text-[#B76E79] mt-2">{stat.value}</p>
                  </button>
                ))}
              </div>

              <div className="bg-white border border-[#F1E3E6] rounded-[8px] p-6">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="font-serif text-xl text-[#1A1A1A]">Recent Orders</h2>
                  <button type="button" onClick={() => setTab('orders')} className="text-xs text-[#B76E79] hover:underline">
                    View All →
                  </button>
                </div>
                {myOrders.length === 0 ? (
                  <p className="text-sm text-[#6B6B6B]">You haven’t placed any orders yet.</p>
                ) : (
                  <div className="divide-y divide-[#F1E3E6]">
                    {myOrders.slice(0, 3).map((ord) => (
                      <div key={ord.id} className="py-3.5 flex flex-wrap items-center justify-between gap-3 text-sm">
                        <div>
                          <p className="font-medium text-[#1A1A1A]">{ord.orderNumber}</p>
                          <p className="text-xs text-[#6B6B6B]">{formatDate(ord.createdAt)} · {ord.items.length} item(s)</p>
                        </div>
                        <span className="px-3 py-1 rounded-[6px] bg-[#FFF8F9] border border-[#F1E3E6] text-xs text-[#B76E79] font-medium">
                          {ord.status}
                        </span>
                        <div className="flex items-center gap-3">
                          <span className="font-medium">{formatBDT(ord.total)}</span>
                          <Link to={`/track-order?order=${ord.orderNumber}`} className="text-xs text-[#B76E79] hover:underline">
                            Track
                          </Link>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* MY ORDERS */}
          {activeTab === 'orders' && (
            <div className="space-y-4">
              <h2 className="font-serif text-2xl text-[#1A1A1A]">My Orders</h2>
              {myOrders.length === 0 ? (
                <div className="bg-[#FFF8F9] border border-[#F1E3E6] rounded-[8px] p-10 text-center">
                  <p className="font-serif text-xl">No orders yet</p>
                  <Link to="/shop" className="mt-4 inline-block btn-primary px-6 py-2.5 text-xs uppercase tracking-wider">
                    Start Shopping
                  </Link>
                </div>
              ) : (
                myOrders.map((ord) => (
                  <div key={ord.id} className="bg-white border border-[#F1E3E6] rounded-[8px] p-5 space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#F1E3E6] pb-3">
                      <div>
                        <p className="font-medium text-[#1A1A1A]">{ord.orderNumber}</p>
                        <p className="text-xs text-[#6B6B6B]">
                          {formatDate(ord.createdAt)} · {ord.paymentMethod} ({ord.paymentStatus})
                        </p>
                      </div>
                      <div className="flex items-center gap-2.5">
                        <span className="px-3 py-1 rounded-[6px] bg-[#FFF8F9] border border-[#F1E3E6] text-xs text-[#B76E79] font-medium">
                          {ord.status}
                        </span>
                        <span className="font-serif text-lg text-[#1A1A1A]">{formatBDT(ord.total)}</span>
                      </div>
                    </div>

                    <div className="space-y-2.5">
                      {ord.items.map((item, idx) => (
                        <div key={idx} className="flex items-center gap-3 text-sm">
                          <img src={item.productImage} alt={item.productName} className="w-12 h-14 object-cover rounded-[6px]" />
                          <div className="flex-1">
                            <Link to={`/product/${item.productSlug}`} className="font-medium hover:text-[#B76E79]">
                              {item.productName}
                            </Link>
                            <p className="text-xs text-[#6B6B6B]">
                              {item.sellerName} · {item.size} / {item.color} × {item.quantity}
                            </p>
                          </div>
                          <span>{formatBDT(item.unitPrice * item.quantity)}</span>
                        </div>
                      ))}
                    </div>

                    <div className="flex flex-wrap items-center gap-2.5 pt-2 border-t border-[#F1E3E6] text-xs">
                      <Link to={`/track-order?order=${ord.orderNumber}`} className="btn-secondary px-3.5 py-2">
                        Track Status
                      </Link>
                      <Link
                        to={`/order-confirmation/${ord.orderNumber}`}
                        className="btn-secondary px-3.5 py-2 inline-flex items-center gap-1.5"
                      >
                        <Printer className="w-3.5 h-3.5" /> Invoice
                      </Link>
                      {(ord.status === 'Placed' || ord.status === 'Confirmed') && (
                        <button
                          type="button"
                          onClick={() => updateOrderStatus(ord.id, 'Cancelled', 'Cancelled by customer.')}
                          className="px-3.5 py-2 rounded-[8px] border border-rose-200 text-rose-700 hover:bg-rose-50"
                        >
                          Cancel Order
                        </button>
                      )}
                      {ord.status === 'Delivered' && (
                        <button
                          type="button"
                          onClick={() => setReturnOrderId(ord.id)}
                          className="px-3.5 py-2 rounded-[8px] border border-[#F1E3E6] text-[#6B6B6B] hover:border-[#B76E79]"
                        >
                          Request Return / Exchange
                        </button>
                      )}
                    </div>

                    {returnOrderId === ord.id && (
                      <div className="bg-[#FFF8F9] border border-[#F1E3E6] rounded-[8px] p-4 space-y-2.5">
                        <p className="text-xs font-medium text-[#1A1A1A]">Reason for return or size exchange:</p>
                        <input
                          type="text"
                          value={returnReason}
                          onChange={(e) => setReturnReason(e.target.value)}
                          placeholder="e.g. Need size L instead of M"
                          className="w-full bg-white border border-[#F1E3E6] rounded-[6px] px-3 py-2 text-xs"
                        />
                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              if (!returnReason.trim()) return;
                              requestOrderReturn(ord.id, returnReason);
                              setReturnOrderId(null);
                              setReturnReason('');
                            }}
                            className="btn-primary px-4 py-1.5 text-xs"
                          >
                            Submit Return Request
                          </button>
                          <button
                            type="button"
                            onClick={() => setReturnOrderId(null)}
                            className="text-xs text-[#6B6B6B] px-3"
                          >
                            Cancel
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          )}

          {/* WISHLIST & RECENTLY VIEWED */}
          {activeTab === 'wishlist' && (
            <div className="space-y-10">
              <div>
                <h2 className="font-serif text-2xl text-[#1A1A1A] mb-5">Saved Wishlist ({wishlistProducts.length})</h2>
                {wishlistProducts.length === 0 ? (
                  <p className="text-sm text-[#6B6B6B]">Your wishlist is empty.</p>
                ) : (
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-5">
                    {wishlistProducts.map((p) => (
                      <ProductCard key={p.id} product={p} />
                    ))}
                  </div>
                )}
              </div>

              <div className="pt-8 border-t border-[#F1E3E6]">
                <h2 className="font-serif text-2xl text-[#1A1A1A] mb-5 flex items-center gap-2">
                  <Eye className="w-5 h-5 text-[#B76E79]" /> Recently Viewed
                </h2>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-5">
                  {recentProducts.slice(0, 6).map((p) => (
                    <ProductCard key={p.id} product={p} />
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* MY REVIEWS */}
          {activeTab === 'reviews' && (
            <div className="space-y-6">
              <h2 className="font-serif text-2xl text-[#1A1A1A]">My Reviews</h2>

              <form onSubmit={handleReviewSubmit} className="bg-[#FFF8F9] border border-[#F1E3E6] rounded-[8px] p-5 space-y-3">
                <h3 className="font-serif text-lg text-[#1A1A1A]">
                  {editingReviewId ? 'Edit Your Review' : 'Write a Verified Purchase Review'}
                </h3>
                {!editingReviewId && (
                  <select
                    value={reviewProdId}
                    onChange={(e) => setReviewProdId(e.target.value)}
                    className="w-full bg-white border border-[#F1E3E6] rounded-[8px] px-3 py-2 text-sm"
                  >
                    <option value="">Select a purchased product...</option>
                    {purchasedProducts.map((item) => (
                      <option key={item.productId} value={item.productId}>
                        {item.productName}
                      </option>
                    ))}
                  </select>
                )}
                <div className="flex items-center gap-1.5">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <button key={n} type="button" onClick={() => setRevRating(n)}>
                      <Star className={`w-5 h-5 ${n <= revRating ? 'fill-[#B76E79] text-[#B76E79]' : 'text-[#E2C7CC]'}`} />
                    </button>
                  ))}
                </div>
                <input
                  type="text"
                  value={revTitle}
                  onChange={(e) => setRevTitle(e.target.value)}
                  placeholder="Headline"
                  className="w-full bg-white border border-[#F1E3E6] rounded-[8px] px-3.5 py-2 text-sm"
                />
                <textarea
                  rows={3}
                  value={revComment}
                  onChange={(e) => setRevComment(e.target.value)}
                  placeholder="Share your thoughts on fabric, fit, and quality..."
                  className="w-full bg-white border border-[#F1E3E6] rounded-[8px] px-3.5 py-2 text-sm"
                />
                <div className="flex gap-2">
                  <button type="submit" className="btn-primary px-5 py-2 text-xs uppercase tracking-wider">
                    {editingReviewId ? 'Save Changes' : 'Submit Review'}
                  </button>
                  {editingReviewId && (
                    <button
                      type="button"
                      onClick={() => { setEditingReviewId(null); setRevTitle(''); setRevComment(''); }}
                      className="btn-secondary px-4 py-2 text-xs"
                    >
                      Cancel
                    </button>
                  )}
                </div>
              </form>

              <div className="space-y-3">
                {myReviews.map((rev) => {
                  const p = products.find((item) => item.id === rev.productId);
                  return (
                    <div key={rev.id} className="bg-white border border-[#F1E3E6] rounded-[8px] p-5">
                      <div className="flex items-center justify-between">
                        <p className="font-medium text-sm text-[#1A1A1A]">{p?.name || 'Product'}</p>
                        <button
                          type="button"
                          onClick={() => {
                            setEditingReviewId(rev.id);
                            setRevRating(rev.rating);
                            setRevTitle(rev.title);
                            setRevComment(rev.comment);
                          }}
                          className="text-xs text-[#B76E79] hover:underline"
                        >
                          Edit
                        </button>
                      </div>
                      <p className="font-serif text-base mt-1">{rev.title}</p>
                      <p className="text-sm text-[#6B6B6B] mt-1">{rev.comment}</p>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* ADDRESSES */}
          {activeTab === 'addresses' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h2 className="font-serif text-2xl text-[#1A1A1A]">Delivery Addresses</h2>
                <button
                  type="button"
                  onClick={() => setShowAddrForm((v) => !v)}
                  className="btn-primary px-4 py-2 text-xs uppercase tracking-wider inline-flex items-center gap-1.5"
                >
                  <Plus className="w-3.5 h-3.5" /> Add Address
                </button>
              </div>

              {showAddrForm && (
                <form onSubmit={handleSaveAddress} className="bg-[#FFF8F9] border border-[#F1E3E6] rounded-[8px] p-5 grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <input
                    required
                    value={addrLabel}
                    onChange={(e) => setAddrLabel(e.target.value)}
                    placeholder="Label (e.g. Home, Office)"
                    className="bg-white border border-[#F1E3E6] rounded-[8px] px-3 py-2 text-sm"
                  />
                  <input
                    required
                    value={addrRecipient}
                    onChange={(e) => setAddrRecipient(e.target.value)}
                    placeholder="Recipient Name"
                    className="bg-white border border-[#F1E3E6] rounded-[8px] px-3 py-2 text-sm"
                  />
                  <input
                    required
                    value={addrPhone}
                    onChange={(e) => setAddrPhone(e.target.value)}
                    placeholder="Phone"
                    className="bg-white border border-[#F1E3E6] rounded-[8px] px-3 py-2 text-sm"
                  />
                  <input
                    required
                    value={addrStreet}
                    onChange={(e) => setAddrStreet(e.target.value)}
                    placeholder="House / Road / Flat"
                    className="bg-white border border-[#F1E3E6] rounded-[8px] px-3 py-2 text-sm"
                  />
                  <input
                    required
                    value={addrArea}
                    onChange={(e) => setAddrArea(e.target.value)}
                    placeholder="Area (e.g. Banani)"
                    className="bg-white border border-[#F1E3E6] rounded-[8px] px-3 py-2 text-sm"
                  />
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      value={addrCity}
                      onChange={(e) => setAddrCity(e.target.value)}
                      placeholder="City"
                      className="bg-white border border-[#F1E3E6] rounded-[8px] px-3 py-2 text-sm"
                    />
                    <input
                      value={addrPostal}
                      onChange={(e) => setAddrPostal(e.target.value)}
                      placeholder="Postal Code"
                      className="bg-white border border-[#F1E3E6] rounded-[8px] px-3 py-2 text-sm"
                    />
                  </div>
                  <div className="sm:col-span-2 flex gap-2">
                    <button type="submit" className="btn-primary px-5 py-2 text-xs uppercase tracking-wider">
                      Save Address
                    </button>
                    <button type="button" onClick={() => setShowAddrForm(false)} className="btn-secondary px-4 py-2 text-xs">
                      Cancel
                    </button>
                  </div>
                </form>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {currentUser.addresses.map((addr) => (
                  <div key={addr.id} className="bg-white border border-[#F1E3E6] rounded-[8px] p-5 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between">
                        <p className="font-medium text-[#1A1A1A]">{addr.label}</p>
                        {addr.isDefault && (
                          <span className="text-[10px] uppercase tracking-wider px-2 py-0.5 rounded bg-[#FFF8F9] text-[#B76E79] border border-[#F1E3E6]">
                            Default
                          </span>
                        )}
                      </div>
                      <p className="text-sm text-[#6B6B6B] mt-2">{addr.recipientName}</p>
                      <p className="text-xs text-[#6B6B6B] mt-0.5">{addr.street}</p>
                      <p className="text-xs text-[#6B6B6B]">{addr.area}, {addr.city} {addr.postalCode}</p>
                      <p className="text-xs text-[#6B6B6B] mt-1">{addr.phone}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => deleteAddress(addr.id)}
                      className="mt-4 self-start text-xs text-rose-700 hover:underline inline-flex items-center gap-1"
                    >
                      <Trash2 className="w-3.5 h-3.5" /> Remove
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* COUPONS & REWARDS */}
          {activeTab === 'rewards' && (
            <div className="space-y-6">
              <div className="bg-[#FFF8F9] border border-[#F1E3E6] rounded-[8px] p-6 flex flex-wrap items-center justify-between gap-4">
                <div>
                  <p className="editorial-label text-[#B76E79]">Society Privilege Points</p>
                  <p className="font-serif text-4xl text-[#1A1A1A] mt-1">{currentUser.rewardPoints.toLocaleString()} pts</p>
                  <p className="text-xs text-[#6B6B6B] mt-1">Earn 1 point per ৳25 spent · Redeemable on future edits.</p>
                </div>
                <Link to="/shop" className="btn-primary px-6 py-2.5 text-xs uppercase tracking-wider">
                  Shop & Earn More
                </Link>
              </div>

              <h3 className="font-serif text-xl text-[#1A1A1A]">Available Promo Codes</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {coupons
                  .filter((c) => c.isActive)
                  .map((c) => (
                    <div key={c.id} className="bg-white border border-[#F1E3E6] rounded-[8px] p-5 flex items-start justify-between gap-3">
                      <div>
                        <span className="font-mono text-sm font-semibold text-[#B76E79] bg-[#FFF8F9] border border-[#F1E3E6] px-2.5 py-1 rounded">
                          {c.code}
                        </span>
                        <p className="text-xs text-[#1A1A1A] mt-2.5">{c.description}</p>
                        <p className="text-[11px] text-[#6B6B6B] mt-1">
                          Min order: {formatBDT(c.minOrder)} · Valid until {formatDate(c.expiresAt)}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          navigator.clipboard?.writeText(c.code);
                          showToast(`Copied code ${c.code}!`);
                        }}
                        className="p-2 text-[#B76E79] hover:bg-[#FFF8F9] rounded-[6px]"
                        aria-label={`Copy ${c.code}`}
                      >
                        <Copy className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
              </div>
            </div>
          )}

          {/* NOTIFICATIONS */}
          {activeTab === 'notifications' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-serif text-2xl text-[#1A1A1A]">Notifications</h2>
                <button type="button" onClick={markAllNotificationsRead} className="text-xs text-[#B76E79] hover:underline">
                  Mark all as read
                </button>
              </div>
              {myNotifs.length === 0 ? (
                <p className="text-sm text-[#6B6B6B]">You’re all caught up.</p>
              ) : (
                myNotifs.map((n) => (
                  <div
                    key={n.id}
                    onClick={() => markNotificationRead(n.id)}
                    className={`p-4 rounded-[8px] border cursor-pointer transition-colors ${
                      n.isRead ? 'bg-white border-[#F1E3E6]' : 'bg-[#FFF8F9] border-[#B76E79]/50'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <p className="text-sm font-medium text-[#1A1A1A]">{n.title}</p>
                      <span className="text-[11px] text-[#6B6B6B]">{formatDate(n.createdAt)}</span>
                    </div>
                    <p className="text-xs text-[#6B6B6B] mt-1">{n.message}</p>
                  </div>
                ))
              )}
            </div>
          )}

          {/* PROFILE SETTINGS */}
          {activeTab === 'profile' && (
            <form onSubmit={handleSaveProfile} className="bg-white border border-[#F1E3E6] rounded-[8px] p-6 max-w-xl space-y-4">
              <h2 className="font-serif text-2xl text-[#1A1A1A]">Profile & Security Settings</h2>
              <div>
                <label className="block text-xs uppercase tracking-[0.12em] text-[#6B6B6B] mb-1">Full Name</label>
                <input
                  value={profName}
                  onChange={(e) => setProfName(e.target.value)}
                  className="w-full border border-[#F1E3E6] rounded-[8px] px-3.5 py-2.5 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs uppercase tracking-[0.12em] text-[#6B6B6B] mb-1">Email</label>
                <input
                  type="email"
                  value={profEmail}
                  onChange={(e) => setProfEmail(e.target.value)}
                  className="w-full border border-[#F1E3E6] rounded-[8px] px-3.5 py-2.5 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs uppercase tracking-[0.12em] text-[#6B6B6B] mb-1">Phone</label>
                <input
                  value={profPhone}
                  onChange={(e) => setProfPhone(e.target.value)}
                  className="w-full border border-[#F1E3E6] rounded-[8px] px-3.5 py-2.5 text-sm"
                />
              </div>
              <div className="pt-3 border-t border-[#F1E3E6] space-y-3">
                <p className="text-xs uppercase tracking-[0.14em] text-[#B76E79]">Change Password (Optional)</p>
                <div>
                  <label className="block text-xs uppercase tracking-[0.12em] text-[#6B6B6B] mb-1">
                    Current Password
                  </label>
                  <input
                    type="password"
                    value={curPwd}
                    onChange={(e) => setCurPwd(e.target.value)}
                    placeholder="Enter current password"
                    className="w-full border border-[#F1E3E6] rounded-[8px] px-3.5 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs uppercase tracking-[0.12em] text-[#6B6B6B] mb-1">
                    New Password
                  </label>
                  <input
                    type="password"
                    value={newPwd}
                    onChange={(e) => setNewPwd(e.target.value)}
                    placeholder="8+ chars with letters & numbers"
                    className="w-full border border-[#F1E3E6] rounded-[8px] px-3.5 py-2.5 text-sm"
                  />
                </div>
                {pwdErr && <p className="text-xs text-rose-700">{pwdErr}</p>}
              </div>
              <button type="submit" className="btn-primary px-6 py-2.5 text-xs uppercase tracking-[0.16em]">
                Save Profile Settings
              </button>
            </form>
          )}
        </div>
      </div>
      </div>
    </div>
  );
};
