import React, { useMemo, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  LayoutDashboard,
  Package,
  ShoppingBag,
  Wallet,
  Tag,
  Star,
  Store,
  Bell,
  LogOut,
  Plus,
  Copy,
  Trash2,
  Edit3,
  AlertTriangle,
  Printer,
  ExternalLink,
  Clock,
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';
import { useStore } from '../context/StoreContext';
import { PageBanner } from '../components/PageBanner';
import { OrderStatus, Product } from '../types';
import { IMAGES } from '../data/images';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { formatBDT, formatDate } from '../utils/format';

type SellerTab = 'overview' | 'products' | 'orders' | 'earnings' | 'coupons' | 'reviews' | 'settings' | 'notifications';

export const SellerDashboardPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const activeTab = (searchParams.get('tab') as SellerTab) || 'overview';
  const setTab = (t: SellerTab) => setSearchParams({ tab: t });
  const navigate = useNavigate();

  const {
    currentUser,
    currentSeller,
    logout,
    categories,
    products,
    orders,
    payouts,
    coupons,
    reviews,
    notifications,
    addProduct,
    updateProduct,
    deleteProduct,
    duplicateProduct,
    toggleProductActive,
    updateOrderStatus,
    requestPayout,
    addCoupon,
    toggleCouponActive,
    deleteCoupon,
    replyToReview,
    updateSellerSettings,
    markNotificationRead,
    markAllNotificationsRead,
  } = useStore();

  useDocumentTitle('Seller Hub');

  // Product Form State
  const [showProdForm, setShowProdForm] = useState(false);
  const [editingProdId, setEditingProdId] = useState<string | null>(null);
  const [pName, setPName] = useState('');
  const [pCat, setPCat] = useState(categories[0]?.slug || 'dresses');
  const [pSub, setPSub] = useState(categories[0]?.subCategories[0]?.slug || 'midi-dresses');
  const [pPrice, setPPrice] = useState('3500');
  const [pDiscount, setPDiscount] = useState('2950');
  const [pSizes, setPSizes] = useState('XS, S, M, L');
  const [pColors, setPColors] = useState('Dusty Rose, Ivory');
  const [pStock, setPStock] = useState('20');
  const [pImage, setPImage] = useState(IMAGES.dress1);
  const [pFabric, setPFabric] = useState('100% Pure Silk Blend');
  const [pDesc, setPDesc] = useState('');

  // Payout State
  const [payoutAmount, setPayoutAmount] = useState('');
  const [payoutErr, setPayoutErr] = useState('');

  // Coupon Form State
  const [cCode, setCCode] = useState('');
  const [cDesc, setCDesc] = useState('');
  const [cType, setCType] = useState<'percentage' | 'fixed'>('percentage');
  const [cVal, setCVal] = useState('10');
  const [cMin, setCMin] = useState('2000');
  const [cExp, setCExp] = useState('2027-06-30');

  // Reply state
  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});

  // Store settings state
  const [sName, setSName] = useState(currentSeller?.name || '');
  const [sLogo, setSLogo] = useState(currentSeller?.logoText || '');
  const [sBanner, setSBanner] = useState(currentSeller?.bannerImage || '');
  const [sDesc, setSDesc] = useState(currentSeller?.description || '');
  const [sDelivery, setSDelivery] = useState(String(currentSeller?.deliveryCharge ?? 80));
  const [sReturn, setSReturn] = useState(currentSeller?.returnPolicy || '');
  const [sVacation, setSVacation] = useState(currentSeller?.vacationMode || false);
  const [sPayType, setSPayType] = useState<'bKash' | 'Nagad' | 'Bank Transfer'>(
    currentSeller?.payoutMethod.type || 'bKash'
  );
  const [sPayAccName, setSPayAccName] = useState(currentSeller?.payoutMethod.accountName || '');
  const [sPayAccNum, setSPayAccNum] = useState(currentSeller?.payoutMethod.accountNumber || '');
  const [sBankName, setSBankName] = useState(currentSeller?.payoutMethod.bankName || '');

  const sellerProducts = useMemo(
    () => (currentSeller ? products.filter((p) => p.sellerId === currentSeller.id) : []),
    [products, currentSeller]
  );

  const sellerOrders = useMemo(
    () =>
      currentSeller
        ? orders.filter((o) => o.items.some((i) => i.sellerId === currentSeller.id))
        : [],
    [orders, currentSeller]
  );

  if (!currentUser || !currentSeller) return null;

  const sellerItems = sellerOrders
    .filter((o) => o.status !== 'Cancelled' && o.status !== 'Refunded')
    .flatMap((o) => o.items.filter((i) => i.sellerId === currentSeller.id));

  const grossSales = sellerItems.reduce((s, i) => s + i.unitPrice * i.quantity, 0);
  const totalCommission = sellerItems.reduce((s, i) => s + i.commissionAmount, 0);
  const netEarnings = sellerItems.reduce((s, i) => s + i.sellerEarning, 0);
  const sellerPayouts = payouts.filter((p) => p.sellerId === currentSeller.id);
  const paidOut = sellerPayouts
    .filter((p) => p.status === 'Paid' || p.status === 'Approved')
    .reduce((s, p) => s + p.amount, 0);
  const availableBalance = Math.max(0, netEarnings + 18500 - paidOut); // includes settled prior balance for demo realism

  const lowStockProducts = sellerProducts.filter((p) => p.stock <= 8);
  const pendingOrders = sellerOrders.filter((o) => o.status === 'Placed' || o.status === 'Confirmed');
  const storeCoupons = coupons.filter((c) => c.sellerId === currentSeller.id);
  const sellerProductIds = new Set(sellerProducts.map((p) => p.id));
  const storeReviews = reviews.filter((r) => sellerProductIds.has(r.productId));
  const myNotifs = notifications.filter((n) => n.userId === currentUser.id);
  const unreadCount = myNotifs.filter((n) => !n.isRead).length;

  const salesChartData = [
    { day: 'Mon', sales: 14200 },
    { day: 'Tue', sales: 18900 },
    { day: 'Wed', sales: 12400 },
    { day: 'Thu', sales: 24800 },
    { day: 'Fri', sales: 31500 },
    { day: 'Sat', sales: 27900 },
    { day: 'Sun', sales: Math.max(19500, grossSales) },
  ];

  const openNewProductForm = () => {
    setEditingProdId(null);
    setPName('');
    setPPrice('3500');
    setPDiscount('');
    setPSizes('XS, S, M, L');
    setPColors('Dusty Rose, Ivory');
    setPStock('20');
    setPImage(IMAGES.dress1);
    setPFabric('100% Pure Silk Blend');
    setPDesc('');
    setShowProdForm(true);
  };

  const openEditProductForm = (prod: Product) => {
    setEditingProdId(prod.id);
    setPName(prod.name);
    setPCat(prod.categorySlug);
    setPSub(prod.subCategorySlug);
    setPPrice(String(prod.price));
    setPDiscount(prod.discountPrice ? String(prod.discountPrice) : '');
    setPSizes(prod.sizes.join(', '));
    setPColors(prod.colors.map((c) => c.name).join(', '));
    setPStock(String(prod.stock));
    setPImage(prod.images[0] || IMAGES.dress1);
    setPFabric(prod.fabric);
    setPDesc(prod.description);
    setShowProdForm(true);
  };

  const handleSaveProduct = (e: React.FormEvent) => {
    e.preventDefault();
    if (!pName.trim() || !Number(pPrice)) return;
    const sizeArr = pSizes.split(',').map((s) => s.trim()).filter(Boolean);
    const colorArr = pColors
      .split(',')
      .map((c) => c.trim())
      .filter(Boolean)
      .map((name) => ({ name, hex: name.toLowerCase().includes('ivory') ? '#F7F3EE' : '#B76E79' }));
    const totalSt = Math.max(0, Number(pStock) || 0);
    const perVar = Math.max(1, Math.floor(totalSt / Math.max(1, sizeArr.length * colorArr.length)));
    const variants = sizeArr.flatMap((size) =>
      colorArr.map((c) => ({ size, color: c.name, colorHex: c.hex, stock: totalSt === 0 ? 0 : perVar }))
    );

    if (editingProdId) {
      updateProduct(editingProdId, {
        name: pName.trim(),
        categorySlug: pCat,
        subCategorySlug: pSub,
        price: Number(pPrice),
        discountPrice: Number(pDiscount) > 0 && Number(pDiscount) < Number(pPrice) ? Number(pDiscount) : undefined,
        sizes: sizeArr,
        colors: colorArr,
        variants,
        stock: variants.reduce((s, v) => s + v.stock, 0),
        images: [pImage],
        fabric: pFabric,
        description: pDesc || 'Handcrafted women’s piece exclusively on Sprinkle Society.',
      });
    } else {
      addProduct({
        name: pName.trim(),
        categorySlug: pCat,
        subCategorySlug: pSub,
        collections: ['new-arrivals', 'local-sellers-favourites'],
        sellerId: currentSeller.id,
        price: Number(pPrice),
        discountPrice: Number(pDiscount) > 0 && Number(pDiscount) < Number(pPrice) ? Number(pDiscount) : undefined,
        images: [pImage],
        sizes: sizeArr,
        colors: colorArr,
        variants,
        stock: variants.reduce((s, v) => s + v.stock, 0),
        description: pDesc || 'Curated women’s piece crafted in limited quantities.',
        fabric: pFabric,
        careInstructions: 'Gentle dry clean or hand wash cold.',
        deliveryInfo: `Inside Dhaka: 1–2 days (${formatBDT(currentSeller.deliveryCharge)}). Nationwide: 3–5 days.`,
        isActive: true,
        approvalStatus: currentSeller.status === 'approved' ? 'pending' : 'pending',
      });
    }
    setShowProdForm(false);
    setEditingProdId(null);
  };

  const handleRequestPayout = (e: React.FormEvent) => {
    e.preventDefault();
    setPayoutErr('');
    const amt = Number(payoutAmount);
    if (!amt || amt > availableBalance) {
      setPayoutErr(`Enter an amount up to your available balance (${formatBDT(availableBalance)}).`);
      return;
    }
    const res = requestPayout(currentSeller.id, amt);
    if (!res.ok) setPayoutErr(res.error || 'Error');
    else setPayoutAmount('');
  };

  const handleCreateCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    if (!cCode.trim()) return;
    addCoupon({
      code: cCode.trim().toUpperCase(),
      description: cDesc.trim() || `${cVal}${cType === 'percentage' ? '%' : ' BDT'} off at ${currentSeller.name}`,
      type: cType,
      value: Number(cVal) || 10,
      minOrder: Number(cMin) || 1000,
      expiresAt: cExp,
      usageLimit: 100,
      sellerId: currentSeller.id,
      isActive: true,
    });
    setCCode('');
    setCDesc('');
  };

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    updateSellerSettings(currentSeller.id, {
      name: sName.trim(),
      logoText: sLogo.trim().slice(0, 3).toUpperCase(),
      bannerImage: sBanner.trim(),
      description: sDesc.trim(),
      deliveryCharge: Number(sDelivery) || 80,
      returnPolicy: sReturn.trim(),
      vacationMode: sVacation,
      payoutMethod: {
        type: sPayType,
        accountName: sPayAccName.trim(),
        accountNumber: sPayAccNum.trim(),
        bankName: sBankName.trim() || undefined,
      },
    });
  };

  const selectedCatObj = categories.find((c) => c.slug === pCat) || categories[0];

  const navItems: { key: SellerTab; label: string; icon: React.ComponentType<{ className?: string }>; badge?: number }[] = [
    { key: 'overview', label: 'Overview', icon: LayoutDashboard },
    { key: 'products', label: 'My Products', icon: Package, badge: sellerProducts.length },
    { key: 'orders', label: 'Orders', icon: ShoppingBag, badge: pendingOrders.length },
    { key: 'earnings', label: 'Earnings & Payouts', icon: Wallet },
    { key: 'coupons', label: 'Store Coupons', icon: Tag },
    { key: 'reviews', label: 'Customer Reviews', icon: Star },
    { key: 'settings', label: 'Store Settings', icon: Store },
    { key: 'notifications', label: 'Notifications', icon: Bell, badge: unreadCount },
  ];

  return (
    <div>
      <PageBanner
        eyebrow="Seller Boutique Hub"
        title={currentSeller.name}
        subtitle={`Status: ${currentSeller.status.toUpperCase()} · Commission Rate: ${currentSeller.commissionRate}% · ${currentSeller.followers.toLocaleString()} Followers`}
        image={currentSeller.bannerImage || IMAGES.bannerEid}
        compact
        rightSlot={
          <div className="flex flex-wrap gap-2.5">
            <Link
              to={`/store/${currentSeller.slug}`}
              className="px-4 py-2.5 rounded-[8px] border border-white/70 bg-white/10 backdrop-blur-sm text-white hover:bg-white hover:text-[#1A1A1A] text-xs uppercase tracking-[0.14em] inline-flex items-center gap-1.5 transition-colors"
            >
              <ExternalLink className="w-3.5 h-3.5" /> View Storefront
            </Link>
            <button
              type="button"
              onClick={() => { logout(); navigate('/'); }}
              className="px-4 py-2.5 rounded-[8px] border border-white/70 bg-white/10 backdrop-blur-sm text-white hover:bg-white hover:text-[#1A1A1A] text-xs uppercase tracking-[0.14em] inline-flex items-center gap-1.5 transition-colors"
            >
              <LogOut className="w-3.5 h-3.5" /> Sign Out
            </button>
          </div>
        }
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">

      {/* Pending Approval Notice */}
      {currentSeller.status === 'pending' && (
        <div className="mb-8 bg-[#FFF8F9] border border-[#B76E79] rounded-[8px] p-5 flex items-start gap-3">
          <Clock className="w-5 h-5 text-[#B76E79] shrink-0 mt-0.5" />
          <div className="text-sm">
            <p className="font-medium text-[#1A1A1A]">Your boutique is currently Pending Approval</p>
            <p className="text-xs text-[#6B6B6B] mt-1">
              You can configure your store settings and draft products right now. Once an Admin approves your account
              (you can also test approving it by logging in as Admin), your store goes live to shoppers.
            </p>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Sidebar */}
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
                    activeTab === item.key ? 'bg-[#B76E79] text-white font-medium' : 'text-[#1A1A1A] hover:bg-white'
                  }`}
                >
                  <span className="inline-flex items-center gap-2.5">
                    <Icon className="w-4 h-4" /> {item.label}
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

        {/* Main Panel */}
        <div className="lg:col-span-9">
          {/* OVERVIEW */}
          {activeTab === 'overview' && (
            <div className="space-y-8">
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                {[
                  { label: "Today's Sales", value: formatBDT(14850) },
                  { label: 'Net Earnings', value: formatBDT(netEarnings) },
                  { label: 'Pending Orders', value: String(pendingOrders.length) },
                  { label: 'Listed Products', value: String(sellerProducts.length) },
                ].map((kpi) => (
                  <div key={kpi.label} className="bg-white border border-[#F1E3E6] rounded-[8px] p-5">
                    <p className="text-[11px] uppercase tracking-[0.14em] text-[#6B6B6B]">{kpi.label}</p>
                    <p className="font-serif text-2xl sm:text-3xl text-[#B76E79] mt-2">{kpi.value}</p>
                  </div>
                ))}
              </div>

              {/* Sales Chart */}
              <div className="bg-white border border-[#F1E3E6] rounded-[8px] p-6">
                <h2 className="font-serif text-xl text-[#1A1A1A] mb-5">Weekly Boutique Sales (BDT)</h2>
                <div className="h-64 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={salesChartData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#F1E3E6" />
                      <XAxis dataKey="day" stroke="#6B6B6B" fontSize={12} />
                      <YAxis stroke="#6B6B6B" fontSize={12} />
                      <Tooltip formatter={(val) => formatBDT(Number(val))} />
                      <Area type="monotone" dataKey="sales" stroke="#B76E79" fill="#FBF1F3" strokeWidth={2} />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Low Stock Alerts */}
              <div className="bg-[#FFF8F9] border border-[#F1E3E6] rounded-[8px] p-6">
                <h2 className="font-serif text-xl text-[#1A1A1A] flex items-center gap-2 mb-4">
                  <AlertTriangle className="w-5 h-5 text-[#B76E79]" /> Low-Stock Alerts
                </h2>
                {lowStockProducts.length === 0 ? (
                  <p className="text-sm text-[#6B6B6B]">All products have healthy inventory levels.</p>
                ) : (
                  <div className="space-y-2.5">
                    {lowStockProducts.map((p) => (
                      <div
                        key={p.id}
                        className="bg-white border border-[#F1E3E6] rounded-[8px] p-3.5 flex items-center justify-between gap-3 text-sm"
                      >
                        <div className="flex items-center gap-3">
                          <img src={p.images[0]} alt={p.name} className="w-10 h-12 object-cover rounded" />
                          <div>
                            <p className="font-medium text-[#1A1A1A]">{p.name}</p>
                            <p className="text-xs text-rose-700">Only {p.stock} units left in stock</p>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => { setTab('products'); openEditProductForm(p); }}
                          className="btn-secondary px-3 py-1.5 text-xs"
                        >
                          Restock
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* MY PRODUCTS */}
          {activeTab === 'products' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h2 className="font-serif text-2xl text-[#1A1A1A]">My Products ({sellerProducts.length})</h2>
                <button
                  type="button"
                  onClick={openNewProductForm}
                  className="btn-primary px-4 py-2.5 text-xs uppercase tracking-[0.14em] inline-flex items-center gap-1.5"
                >
                  <Plus className="w-4 h-4" /> Add New Product
                </button>
              </div>

              {showProdForm && (
                <form onSubmit={handleSaveProduct} className="bg-[#FFF8F9] border border-[#F1E3E6] rounded-[8px] p-6 space-y-4">
                  <h3 className="font-serif text-xl text-[#1A1A1A]">
                    {editingProdId ? 'Edit Product' : 'Add New Women’s Product'}
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="sm:col-span-2">
                      <label className="block text-xs text-[#6B6B6B] mb-1">Product Name *</label>
                      <input
                        required
                        value={pName}
                        onChange={(e) => setPName(e.target.value)}
                        placeholder="e.g. Blush Silk Pleated Midi Dress"
                        className="w-full bg-white border border-[#F1E3E6] rounded-[8px] px-3.5 py-2 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-[#6B6B6B] mb-1">Main Category</label>
                      <select
                        value={pCat}
                        onChange={(e) => {
                          setPCat(e.target.value);
                          const next = categories.find((c) => c.slug === e.target.value);
                          if (next?.subCategories[0]) setPSub(next.subCategories[0].slug);
                        }}
                        className="w-full bg-white border border-[#F1E3E6] rounded-[8px] px-3 py-2 text-sm"
                      >
                        {categories.map((c) => (
                          <option key={c.id} value={c.slug}>{c.name}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs text-[#6B6B6B] mb-1">Sub-Category</label>
                      <select
                        value={pSub}
                        onChange={(e) => setPSub(e.target.value)}
                        className="w-full bg-white border border-[#F1E3E6] rounded-[8px] px-3 py-2 text-sm"
                      >
                        {selectedCatObj?.subCategories.map((sub) => (
                          <option key={sub.id} value={sub.slug}>{sub.name}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs text-[#6B6B6B] mb-1">Regular Price (৳) *</label>
                      <input
                        type="number"
                        required
                        value={pPrice}
                        onChange={(e) => setPPrice(e.target.value)}
                        className="w-full bg-white border border-[#F1E3E6] rounded-[8px] px-3.5 py-2 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-[#6B6B6B] mb-1">Discount Price (৳, optional)</label>
                      <input
                        type="number"
                        value={pDiscount}
                        onChange={(e) => setPDiscount(e.target.value)}
                        className="w-full bg-white border border-[#F1E3E6] rounded-[8px] px-3.5 py-2 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-[#6B6B6B] mb-1">Sizes (comma separated)</label>
                      <input
                        value={pSizes}
                        onChange={(e) => setPSizes(e.target.value)}
                        className="w-full bg-white border border-[#F1E3E6] rounded-[8px] px-3.5 py-2 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-[#6B6B6B] mb-1">Colours (comma separated)</label>
                      <input
                        value={pColors}
                        onChange={(e) => setPColors(e.target.value)}
                        className="w-full bg-white border border-[#F1E3E6] rounded-[8px] px-3.5 py-2 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-[#6B6B6B] mb-1">Total Stock</label>
                      <input
                        type="number"
                        value={pStock}
                        onChange={(e) => setPStock(e.target.value)}
                        className="w-full bg-white border border-[#F1E3E6] rounded-[8px] px-3.5 py-2 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-[#6B6B6B] mb-1">Fabric / Material</label>
                      <input
                        value={pFabric}
                        onChange={(e) => setPFabric(e.target.value)}
                        className="w-full bg-white border border-[#F1E3E6] rounded-[8px] px-3.5 py-2 text-sm"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block text-xs text-[#6B6B6B] mb-1">Editorial Photo URL</label>
                      <input
                        value={pImage}
                        onChange={(e) => setPImage(e.target.value)}
                        className="w-full bg-white border border-[#F1E3E6] rounded-[8px] px-3.5 py-2 text-sm"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block text-xs text-[#6B6B6B] mb-1">Description</label>
                      <textarea
                        rows={3}
                        value={pDesc}
                        onChange={(e) => setPDesc(e.target.value)}
                        className="w-full bg-white border border-[#F1E3E6] rounded-[8px] px-3.5 py-2 text-sm"
                      />
                    </div>
                  </div>
                  <div className="flex gap-2.5">
                    <button type="submit" className="btn-primary px-6 py-2.5 text-xs uppercase tracking-wider">
                      {editingProdId ? 'Update Product' : 'Submit for Approval'}
                    </button>
                    <button type="button" onClick={() => setShowProdForm(false)} className="btn-secondary px-5 py-2.5 text-xs">
                      Cancel
                    </button>
                  </div>
                </form>
              )}

              <div className="overflow-x-auto bg-white border border-[#F1E3E6] rounded-[8px]">
                <table className="w-full text-left text-xs">
                  <thead className="bg-[#FFF8F9] border-b border-[#F1E3E6] uppercase tracking-wider text-[#6B6B6B]">
                    <tr>
                      <th className="p-3.5">Product</th>
                      <th className="p-3.5">Price</th>
                      <th className="p-3.5">Stock</th>
                      <th className="p-3.5">Approval</th>
                      <th className="p-3.5">Active</th>
                      <th className="p-3.5 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F1E3E6]">
                    {sellerProducts.map((p) => (
                      <tr key={p.id}>
                        <td className="p-3.5">
                          <div className="flex items-center gap-3">
                            <img src={p.images[0]} alt={p.name} className="w-10 h-12 object-cover rounded" />
                            <div>
                              <p className="font-medium text-[#1A1A1A]">{p.name}</p>
                              <p className="text-[11px] text-[#6B6B6B]">{p.categorySlug}</p>
                            </div>
                          </div>
                        </td>
                        <td className="p-3.5">
                          <p className="font-medium">{formatBDT(p.discountPrice || p.price)}</p>
                          {p.discountPrice && <p className="line-through text-[#6B6B6B]">{formatBDT(p.price)}</p>}
                        </td>
                        <td className="p-3.5">
                          <span className={p.stock <= 5 ? 'text-rose-700 font-medium' : ''}>{p.stock}</span>
                        </td>
                        <td className="p-3.5">
                          <span className="px-2 py-0.5 rounded bg-[#FFF8F9] border border-[#F1E3E6] text-[#B76E79] capitalize">
                            {p.approvalStatus}
                          </span>
                        </td>
                        <td className="p-3.5">
                          <input
                            type="checkbox"
                            checked={p.isActive}
                            onChange={() => toggleProductActive(p.id)}
                            className="accent-[#B76E79]"
                            aria-label={`Toggle ${p.name} active`}
                          />
                        </td>
                        <td className="p-3.5 text-right">
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => openEditProductForm(p)}
                              title="Edit"
                              className="p-1.5 hover:bg-[#FFF8F9] rounded text-[#1A1A1A]"
                            >
                              <Edit3 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => duplicateProduct(p.id)}
                              title="Duplicate"
                              className="p-1.5 hover:bg-[#FFF8F9] rounded text-[#6B6B6B]"
                            >
                              <Copy className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => deleteProduct(p.id)}
                              title="Delete"
                              className="p-1.5 hover:bg-rose-50 rounded text-rose-700"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* ORDERS */}
          {activeTab === 'orders' && (
            <div className="space-y-4">
              <h2 className="font-serif text-2xl text-[#1A1A1A]">Boutique Orders ({sellerOrders.length})</h2>
              {sellerOrders.map((ord) => {
                const myItems = ord.items.filter((i) => i.sellerId === currentSeller.id);
                return (
                  <div key={ord.id} className="bg-white border border-[#F1E3E6] rounded-[8px] p-5 space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#F1E3E6] pb-3">
                      <div>
                        <p className="font-medium text-[#1A1A1A]">{ord.orderNumber} · {ord.customerName}</p>
                        <p className="text-xs text-[#6B6B6B]">
                          {formatDate(ord.createdAt)} · {ord.shippingAddress.area}, {ord.shippingAddress.city} · {ord.customerPhone}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <select
                          value={ord.status}
                          onChange={(e) => updateOrderStatus(ord.id, e.target.value as OrderStatus)}
                          className="border border-[#F1E3E6] rounded-[6px] px-2.5 py-1.5 text-xs bg-[#FFF8F9] text-[#1A1A1A]"
                        >
                          {(['Placed', 'Confirmed', 'Shipped', 'Out for Delivery', 'Delivered'] as OrderStatus[]).map((st) => (
                            <option key={st} value={st}>{st}</option>
                          ))}
                        </select>
                        <button
                          type="button"
                          onClick={() => window.print()}
                          className="btn-secondary px-3 py-1.5 text-xs inline-flex items-center gap-1"
                        >
                          <Printer className="w-3.5 h-3.5" /> Packing Slip
                        </button>
                      </div>
                    </div>

                    {myItems.map((it, idx) => (
                      <div key={idx} className="flex items-center justify-between text-xs gap-3">
                        <div className="flex items-center gap-3">
                          <img src={it.productImage} alt={it.productName} className="w-10 h-12 object-cover rounded" />
                          <div>
                            <p className="font-medium text-[#1A1A1A]">{it.productName}</p>
                            <p className="text-[#6B6B6B]">{it.size} / {it.color} × {it.quantity}</p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="font-medium text-[#1A1A1A]">{formatBDT(it.unitPrice * it.quantity)}</p>
                          <p className="text-[11px] text-[#B76E79]">
                            Your net: {formatBDT(it.sellerEarning)} ({it.commissionRate}% fee)
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                );
              })}
            </div>
          )}

          {/* EARNINGS & PAYOUTS */}
          {activeTab === 'earnings' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="bg-[#FFF8F9] border border-[#F1E3E6] rounded-[8px] p-5">
                  <p className="text-xs uppercase tracking-[0.14em] text-[#6B6B6B]">Available for Payout</p>
                  <p className="font-serif text-3xl text-[#B76E79] mt-2">{formatBDT(availableBalance)}</p>
                </div>
                <div className="bg-white border border-[#F1E3E6] rounded-[8px] p-5">
                  <p className="text-xs uppercase tracking-[0.14em] text-[#6B6B6B]">Gross Order Sales</p>
                  <p className="font-serif text-3xl text-[#1A1A1A] mt-2">{formatBDT(grossSales)}</p>
                </div>
                <div className="bg-white border border-[#F1E3E6] rounded-[8px] p-5">
                  <p className="text-xs uppercase tracking-[0.14em] text-[#6B6B6B]">
                    Commission Deducted ({currentSeller.commissionRate}%)
                  </p>
                  <p className="font-serif text-3xl text-[#6B6B6B] mt-2">{formatBDT(totalCommission)}</p>
                </div>
              </div>

              <form onSubmit={handleRequestPayout} className="bg-white border border-[#F1E3E6] rounded-[8px] p-6 space-y-4">
                <h3 className="font-serif text-xl text-[#1A1A1A]">Request Payout</h3>
                <p className="text-xs text-[#6B6B6B]">
                  Receiving Account: <strong>{currentSeller.payoutMethod.type}</strong> —{' '}
                  {currentSeller.payoutMethod.accountNumber} ({currentSeller.payoutMethod.accountName})
                </p>
                <div className="flex flex-col sm:flex-row gap-3">
                  <input
                    type="number"
                    value={payoutAmount}
                    onChange={(e) => setPayoutAmount(e.target.value)}
                    placeholder="Amount in BDT (min ৳500)"
                    className="flex-1 border border-[#F1E3E6] rounded-[8px] px-3.5 py-2.5 text-sm"
                  />
                  <button type="submit" className="btn-primary px-6 py-2.5 text-xs uppercase tracking-wider">
                    Submit Payout Request
                  </button>
                </div>
                {payoutErr && <p className="text-xs text-rose-700">{payoutErr}</p>}
              </form>

              <div className="bg-white border border-[#F1E3E6] rounded-[8px] overflow-hidden">
                <table className="w-full text-left text-xs">
                  <thead className="bg-[#FFF8F9] border-b border-[#F1E3E6] uppercase tracking-wider text-[#6B6B6B]">
                    <tr>
                      <th className="p-3.5">Date</th>
                      <th className="p-3.5">Method</th>
                      <th className="p-3.5">Amount</th>
                      <th className="p-3.5">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F1E3E6]">
                    {sellerPayouts.map((pay) => (
                      <tr key={pay.id}>
                        <td className="p-3.5">{formatDate(pay.requestedAt)}</td>
                        <td className="p-3.5">{pay.method} · {pay.accountNumber}</td>
                        <td className="p-3.5 font-medium">{formatBDT(pay.amount)}</td>
                        <td className="p-3.5">
                          <span className="px-2.5 py-0.5 rounded bg-[#FFF8F9] border border-[#F1E3E6] text-[#B76E79]">
                            {pay.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* COUPONS */}
          {activeTab === 'coupons' && (
            <div className="space-y-6">
              <form onSubmit={handleCreateCoupon} className="bg-[#FFF8F9] border border-[#F1E3E6] rounded-[8px] p-6 space-y-4">
                <h2 className="font-serif text-xl text-[#1A1A1A]">Create Store Coupon</h2>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <input
                    required
                    value={cCode}
                    onChange={(e) => setCCode(e.target.value)}
                    placeholder="Code (e.g. ROSE15)"
                    className="bg-white border border-[#F1E3E6] rounded-[8px] px-3 py-2 text-sm uppercase"
                  />
                  <select
                    value={cType}
                    onChange={(e) => setCType(e.target.value as 'percentage' | 'fixed')}
                    className="bg-white border border-[#F1E3E6] rounded-[8px] px-3 py-2 text-sm"
                  >
                    <option value="percentage">Percentage (%)</option>
                    <option value="fixed">Fixed Amount (৳)</option>
                  </select>
                  <input
                    type="number"
                    value={cVal}
                    onChange={(e) => setCVal(e.target.value)}
                    placeholder="Value"
                    className="bg-white border border-[#F1E3E6] rounded-[8px] px-3 py-2 text-sm"
                  />
                  <input
                    type="number"
                    value={cMin}
                    onChange={(e) => setCMin(e.target.value)}
                    placeholder="Min order ৳"
                    className="bg-white border border-[#F1E3E6] rounded-[8px] px-3 py-2 text-sm"
                  />
                  <input
                    type="date"
                    value={cExp}
                    onChange={(e) => setCExp(e.target.value)}
                    className="bg-white border border-[#F1E3E6] rounded-[8px] px-3 py-2 text-sm"
                  />
                  <input
                    value={cDesc}
                    onChange={(e) => setCDesc(e.target.value)}
                    placeholder="Short description"
                    className="bg-white border border-[#F1E3E6] rounded-[8px] px-3 py-2 text-sm"
                  />
                </div>
                <button type="submit" className="btn-primary px-5 py-2 text-xs uppercase tracking-wider">
                  Create Coupon
                </button>
              </form>

              <div className="space-y-3">
                {storeCoupons.map((c) => (
                  <div key={c.id} className="bg-white border border-[#F1E3E6] rounded-[8px] p-4 flex items-center justify-between gap-4 text-sm">
                    <div>
                      <span className="font-mono font-semibold text-[#B76E79]">{c.code}</span>
                      <p className="text-xs text-[#6B6B6B] mt-0.5">{c.description} · Min {formatBDT(c.minOrder)}</p>
                    </div>
                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() => toggleCouponActive(c.id)}
                        className="text-xs text-[#B76E79] hover:underline"
                      >
                        {c.isActive ? 'Disable' : 'Activate'}
                      </button>
                      <button type="button" onClick={() => deleteCoupon(c.id)} className="text-rose-700 p-1">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* REVIEWS */}
          {activeTab === 'reviews' && (
            <div className="space-y-4">
              <h2 className="font-serif text-2xl text-[#1A1A1A]">Customer Reviews ({storeReviews.length})</h2>
              {storeReviews.map((rev) => {
                const prod = products.find((p) => p.id === rev.productId);
                return (
                  <div key={rev.id} className="bg-white border border-[#F1E3E6] rounded-[8px] p-5 space-y-3">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-[#1A1A1A]">{prod?.name} · {rev.userName}</span>
                      <span className="text-[#B76E79]">★ {rev.rating}/5</span>
                    </div>
                    <p className="font-serif text-base">{rev.title}</p>
                    <p className="text-sm text-[#6B6B6B]">{rev.comment}</p>
                    {rev.sellerReply ? (
                      <div className="pl-4 border-l-2 border-[#B76E79] text-xs text-[#6B6B6B]">
                        <strong className="text-[#1A1A1A]">Your Reply:</strong> {rev.sellerReply}
                      </div>
                    ) : (
                      <div className="flex gap-2">
                        <input
                          value={replyDrafts[rev.id] || ''}
                          onChange={(e) => setReplyDrafts((d) => ({ ...d, [rev.id]: e.target.value }))}
                          placeholder="Write a warm reply to this customer..."
                          className="flex-1 border border-[#F1E3E6] rounded-[8px] px-3 py-2 text-xs"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            if (!replyDrafts[rev.id]?.trim()) return;
                            replyToReview(rev.id, replyDrafts[rev.id].trim());
                          }}
                          className="btn-primary px-4 py-2 text-xs"
                        >
                          Reply
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {/* STORE SETTINGS */}
          {activeTab === 'settings' && (
            <form onSubmit={handleSaveSettings} className="bg-white border border-[#F1E3E6] rounded-[8px] p-6 space-y-5 max-w-2xl">
              <h2 className="font-serif text-2xl text-[#1A1A1A]">Storefront & Payout Settings</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs text-[#6B6B6B] mb-1">Store Name</label>
                  <input value={sName} onChange={(e) => setSName(e.target.value)} className="w-full border border-[#F1E3E6] rounded-[8px] px-3 py-2 text-sm" />
                </div>
                <div>
                  <label className="block text-xs text-[#6B6B6B] mb-1">Monogram Initials (2 letters)</label>
                  <input value={sLogo} onChange={(e) => setSLogo(e.target.value)} className="w-full border border-[#F1E3E6] rounded-[8px] px-3 py-2 text-sm" />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs text-[#6B6B6B] mb-1">Banner Image URL</label>
                  <input value={sBanner} onChange={(e) => setSBanner(e.target.value)} className="w-full border border-[#F1E3E6] rounded-[8px] px-3 py-2 text-sm" />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs text-[#6B6B6B] mb-1">Boutique Description</label>
                  <textarea rows={3} value={sDesc} onChange={(e) => setSDesc(e.target.value)} className="w-full border border-[#F1E3E6] rounded-[8px] px-3 py-2 text-sm" />
                </div>
                <div>
                  <label className="block text-xs text-[#6B6B6B] mb-1">Delivery Charge (৳)</label>
                  <input type="number" value={sDelivery} onChange={(e) => setSDelivery(e.target.value)} className="w-full border border-[#F1E3E6] rounded-[8px] px-3 py-2 text-sm" />
                </div>
                <div className="flex items-center pt-5">
                  <label className="flex items-center gap-2 text-sm cursor-pointer">
                    <input type="checkbox" checked={sVacation} onChange={(e) => setSVacation(e.target.checked)} className="accent-[#B76E79]" />
                    Enable Vacation Mode
                  </label>
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs text-[#6B6B6B] mb-1">Return Policy</label>
                  <input value={sReturn} onChange={(e) => setSReturn(e.target.value)} className="w-full border border-[#F1E3E6] rounded-[8px] px-3 py-2 text-sm" />
                </div>
              </div>

              <div className="pt-4 border-t border-[#F1E3E6] space-y-3">
                <h3 className="font-serif text-lg text-[#1A1A1A]">Payout Account Details</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <select
                    value={sPayType}
                    onChange={(e) => setSPayType(e.target.value as 'bKash' | 'Nagad' | 'Bank Transfer')}
                    className="border border-[#F1E3E6] rounded-[8px] px-3 py-2 text-sm bg-white"
                  >
                    <option value="bKash">bKash</option>
                    <option value="Nagad">Nagad</option>
                    <option value="Bank Transfer">Bank Transfer</option>
                  </select>
                  <input value={sPayAccName} onChange={(e) => setSPayAccName(e.target.value)} placeholder="Account Name" className="border border-[#F1E3E6] rounded-[8px] px-3 py-2 text-sm" />
                  <input value={sPayAccNum} onChange={(e) => setSPayAccNum(e.target.value)} placeholder="Wallet / Account Number" className="border border-[#F1E3E6] rounded-[8px] px-3 py-2 text-sm" />
                  {sPayType === 'Bank Transfer' && (
                    <input value={sBankName} onChange={(e) => setSBankName(e.target.value)} placeholder="Bank Name" className="border border-[#F1E3E6] rounded-[8px] px-3 py-2 text-sm" />
                  )}
                </div>
              </div>

              <button type="submit" className="btn-primary px-6 py-2.5 text-xs uppercase tracking-[0.16em]">
                Save Store Settings
              </button>
            </form>
          )}

          {/* NOTIFICATIONS */}
          {activeTab === 'notifications' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-serif text-2xl text-[#1A1A1A]">Notifications & Messages</h2>
                <button type="button" onClick={markAllNotificationsRead} className="text-xs text-[#B76E79] hover:underline">
                  Mark all read
                </button>
              </div>
              {myNotifs.map((n) => (
                <div
                  key={n.id}
                  onClick={() => markNotificationRead(n.id)}
                  className={`p-4 rounded-[8px] border cursor-pointer ${
                    n.isRead ? 'bg-white border-[#F1E3E6]' : 'bg-[#FFF8F9] border-[#B76E79]/50'
                  }`}
                >
                  <div className="flex justify-between text-sm">
                    <span className="font-medium">{n.title}</span>
                    <span className="text-xs text-[#6B6B6B]">{formatDate(n.createdAt)}</span>
                  </div>
                  <p className="text-xs text-[#6B6B6B] mt-1">{n.message}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
      </div>
    </div>
  );
};
