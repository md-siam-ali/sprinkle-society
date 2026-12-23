import React, { useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  LayoutDashboard,
  Store,
  Users,
  Package,
  FolderTree,
  ShoppingBag,
  Wallet,
  Tag,
  FileText,
  Star,
  BarChart3,
  Settings,
  LogOut,
  Check,
  X,
  Download,
  Trash2,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';
import { useStore } from '../context/StoreContext';
import { PageBanner } from '../components/PageBanner';
import { FAQItem, OrderStatus } from '../types';
import { IMAGES } from '../data/images';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { formatBDT, formatDate } from '../utils/format';
import { isStrongPassword } from '../utils/security';

type AdminTab =
  | 'overview'
  | 'sellers'
  | 'customers'
  | 'products'
  | 'categories'
  | 'orders'
  | 'payments'
  | 'coupons'
  | 'content'
  | 'reviews'
  | 'reports'
  | 'settings';

export const AdminDashboardPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const activeTab = (searchParams.get('tab') as AdminTab) || 'overview';
  const setTab = (t: AdminTab) => setSearchParams({ tab: t });
  const navigate = useNavigate();

  const {
    currentUser,
    logout,
    users,
    sellers,
    categories,
    products,
    orders,
    payouts,
    coupons,
    reviews,
    banners,
    blogPosts,
    faqs,
    siteSettings,
    setSellerStatus,
    setSellerCommission,
    toggleBlockCustomer,
    setProductApproval,
    toggleProductFeatured,
    deleteProduct,
    addCategory,
    deleteCategory,
    addSubCategory,
    deleteSubCategory,
    updateOrderStatus,
    updatePayoutStatus,
    addCoupon,
    toggleCouponActive,
    deleteCoupon,
    updateBanners,
    addBlogPost,
    deleteBlogPost,
    addFaq,
    deleteFaq,
    toggleReviewVisibility,
    updateSiteSettings,
    changeCurrentUserPassword,
    showToast,
  } = useStore();

  useDocumentTitle('Admin Console');

  // Local filter & form states
  const [custSearch, setCustSearch] = useState('');
  const [orderStatusFilter, setOrderStatusFilter] = useState('');
  const [orderSellerFilter, setOrderSellerFilter] = useState('');
  const [prodFilter, setProdFilter] = useState<'all' | 'pending'>('all');

  // Category form
  const [newCatName, setNewCatName] = useState('');
  const [newCatDesc, setNewCatDesc] = useState('');
  const [subDrafts, setSubDrafts] = useState<Record<string, string>>({});

  // Coupon form
  const [cCode, setCCode] = useState('');
  const [cDesc, setCDesc] = useState('');
  const [cType, setCType] = useState<'percentage' | 'fixed'>('percentage');
  const [cVal, setCVal] = useState('15');
  const [cMin, setCMin] = useState('2500');
  const [cExp, setCExp] = useState('2027-08-31');

  // Content forms
  const [heroTitle, setHeroTitle] = useState(banners[0]?.title || '');
  const [heroSubtitle, setHeroSubtitle] = useState(banners[0]?.subtitle || '');
  const [heroCta, setHeroCta] = useState(banners[0]?.ctaLabel || '');
  const [blogTitle, setBlogTitle] = useState('');
  const [blogExcerpt, setBlogExcerpt] = useState('');
  const [blogBody, setBlogBody] = useState('');
  const [faqCat, setFaqCat] = useState<FAQItem['category']>('Orders');
  const [faqQ, setFaqQ] = useState('');
  const [faqA, setFaqA] = useState('');

  // Report filter
  const [reportType, setReportType] = useState<'sales' | 'sellers' | 'products'>('sales');
  const [reportFrom, setReportFrom] = useState('2026-01-01');
  const [reportTo, setReportTo] = useState('2026-12-31');

  // Site settings draft
  const [settingsDraft, setSettingsDraft] = useState(siteSettings);
  const [adminCurPwd, setAdminCurPwd] = useState('');
  const [adminNewPwd, setAdminNewPwd] = useState('');
  const [adminPwdErr, setAdminPwdErr] = useState('');

  const customers = useMemo(() => users.filter((u) => u.role === 'customer'), [users]);
  const totalSales = useMemo(
    () => orders.filter((o) => o.status !== 'Cancelled' && o.status !== 'Refunded').reduce((s, o) => s + o.total, 0),
    [orders]
  );
  const platformCommission = useMemo(
    () =>
      orders
        .filter((o) => o.status !== 'Cancelled' && o.status !== 'Refunded')
        .flatMap((o) => o.items)
        .reduce((s, i) => s + i.commissionAmount, 0),
    [orders]
  );

  if (!currentUser) return null;

  const pendingSellersCount = sellers.filter((s) => s.status === 'pending').length;
  const pendingProductsCount = products.filter((p) => p.approvalStatus === 'pending').length;
  const pendingPayoutsCount = payouts.filter((p) => p.status === 'Pending').length;

  const revenueData = [
    { month: 'Jul', revenue: 185000 },
    { month: 'Aug', revenue: 214000 },
    { month: 'Sep', revenue: 248000 },
    { month: 'Oct', revenue: 292000 },
    { month: 'Nov', revenue: 345000 },
    { month: 'Dec', revenue: Math.max(380000, totalSales + 350000) },
  ];

  const exportReportCSV = () => {
    let csv = '';
    if (reportType === 'sales') {
      csv = 'OrderNumber,Date,Customer,Status,Payment,TotalBDT\n';
      orders.forEach((o) => {
        csv += `${o.orderNumber},${o.createdAt.slice(0, 10)},"${o.customerName}",${o.status},${o.paymentMethod},${o.total}\n`;
      });
    } else if (reportType === 'sellers') {
      csv = 'Boutique,Owner,Status,CommissionPct,Rating,Followers\n';
      sellers.forEach((s) => {
        csv += `"${s.name}","${s.ownerName}",${s.status},${s.commissionRate},${s.rating},${s.followers}\n`;
      });
    } else {
      csv = 'Product,Category,PriceBDT,Stock,SoldCount,Rating\n';
      products.forEach((p) => {
        csv += `"${p.name}",${p.categorySlug},${p.discountPrice || p.price},${p.stock},${p.soldCount},${p.rating}\n`;
      });
    }
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `sprinkle-society-${reportType}-report.csv`;
    a.click();
    URL.revokeObjectURL(url);
    showToast(`Exported ${reportType} report CSV.`);
  };

  const navItems: { key: AdminTab; label: string; icon: React.ComponentType<{ className?: string }>; badge?: number }[] = [
    { key: 'overview', label: 'Overview', icon: LayoutDashboard },
    { key: 'sellers', label: 'Sellers', icon: Store, badge: pendingSellersCount },
    { key: 'customers', label: 'Customers', icon: Users },
    { key: 'products', label: 'Products', icon: Package, badge: pendingProductsCount },
    { key: 'categories', label: 'Categories', icon: FolderTree },
    { key: 'orders', label: 'Orders', icon: ShoppingBag },
    { key: 'payments', label: 'Payments & Payouts', icon: Wallet, badge: pendingPayoutsCount },
    { key: 'coupons', label: 'Coupons & Campaigns', icon: Tag },
    { key: 'content', label: 'Content CMS', icon: FileText },
    { key: 'reviews', label: 'Reviews', icon: Star },
    { key: 'reports', label: 'Reports', icon: BarChart3 },
    { key: 'settings', label: 'Site Settings', icon: Settings },
  ];

  return (
    <div>
      <PageBanner
        eyebrow="Marketplace Governance"
        title="Admin Control Centre"
        subtitle="Manage women-led boutiques, product curation, orders, payouts, campaigns, and site settings."
        image={IMAGES.heroMain}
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

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">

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
                        activeTab === item.key ? 'bg-white/20 text-white' : 'bg-[#B76E79] text-white'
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
        <div className="lg:col-span-9 space-y-6">
          {/* 1. OVERVIEW */}
          {activeTab === 'overview' && (
            <div className="space-y-8">
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                {[
                  { label: 'Total Sales (GMV)', value: formatBDT(totalSales) },
                  { label: 'Total Orders', value: String(orders.length) },
                  { label: 'Customers', value: String(customers.length) },
                  { label: 'Active Boutiques', value: String(sellers.filter((s) => s.status === 'approved').length) },
                ].map((k) => (
                  <div key={k.label} className="bg-white border border-[#F1E3E6] rounded-[8px] p-5">
                    <p className="text-[11px] uppercase tracking-[0.14em] text-[#6B6B6B]">{k.label}</p>
                    <p className="font-serif text-2xl sm:text-3xl text-[#B76E79] mt-2">{k.value}</p>
                  </div>
                ))}
              </div>

              <div className="bg-white border border-[#F1E3E6] rounded-[8px] p-6">
                <h2 className="font-serif text-xl text-[#1A1A1A] mb-5">Platform Revenue Overview (BDT)</h2>
                <div className="h-64 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={revenueData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#F1E3E6" />
                      <XAxis dataKey="month" stroke="#6B6B6B" fontSize={12} />
                      <YAxis stroke="#6B6B6B" fontSize={12} />
                      <Tooltip formatter={(val) => formatBDT(Number(val))} />
                      <Bar dataKey="revenue" fill="#B76E79" radius={[6, 6, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-white border border-[#F1E3E6] rounded-[8px] p-5">
                  <h3 className="font-serif text-lg text-[#1A1A1A] mb-3">Top Boutiques</h3>
                  <div className="space-y-2.5 text-xs">
                    {sellers.filter((s) => s.status === 'approved').slice(0, 5).map((s) => (
                      <div key={s.id} className="flex items-center justify-between py-1.5 border-b border-[#F1E3E6]/60">
                        <span className="font-medium text-[#1A1A1A]">{s.name}</span>
                        <span className="text-[#B76E79]">★ {s.rating.toFixed(1)} · {s.followers.toLocaleString()} followers</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="bg-white border border-[#F1E3E6] rounded-[8px] p-5">
                  <h3 className="font-serif text-lg text-[#1A1A1A] mb-3">Top Departments</h3>
                  <div className="space-y-2.5 text-xs">
                    {categories.slice(0, 5).map((c) => {
                      const count = products.filter((p) => p.categorySlug === c.slug).length;
                      return (
                        <div key={c.id} className="flex items-center justify-between py-1.5 border-b border-[#F1E3E6]/60">
                          <span className="font-medium text-[#1A1A1A]">{c.name}</span>
                          <span className="text-[#6B6B6B]">{count} products · {c.subCategories.length} sub-cats</span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* 2. SELLERS */}
          {activeTab === 'sellers' && (
            <div className="space-y-4">
              <h2 className="font-serif text-2xl text-[#1A1A1A]">Seller Management ({sellers.length})</h2>
              {sellers.map((s) => (
                <div key={s.id} className="bg-white border border-[#F1E3E6] rounded-[8px] p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-serif text-lg text-[#1A1A1A]">{s.name}</h3>
                      <span
                        className={`text-[10px] uppercase tracking-wider px-2.5 py-0.5 rounded ${
                          s.status === 'approved'
                            ? 'bg-[#FFF8F9] text-[#B76E79] border border-[#F1E3E6]'
                            : s.status === 'pending'
                              ? 'bg-amber-50 text-amber-800 border border-amber-200'
                              : 'bg-rose-50 text-rose-700 border border-rose-200'
                        }`}
                      >
                        {s.status}
                      </span>
                    </div>
                    <p className="text-xs text-[#6B6B6B] mt-1">
                      Owner: {s.ownerName} · {s.email} · {s.phone}
                    </p>
                    <p className="text-xs text-[#6B6B6B]">{s.address}</p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5 text-xs">
                    <label className="inline-flex items-center gap-1.5 border border-[#F1E3E6] rounded-[6px] px-2.5 py-1.5">
                      <span>Comm %:</span>
                      <input
                        type="number"
                        min={0}
                        max={40}
                        value={s.commissionRate}
                        onChange={(e) => setSellerCommission(s.id, Number(e.target.value))}
                        className="w-12 text-center font-medium text-[#B76E79] focus:outline-none"
                      />
                    </label>
                    {s.status !== 'approved' && (
                      <button
                        type="button"
                        onClick={() => setSellerStatus(s.id, 'approved')}
                        className="btn-primary px-3.5 py-1.5 inline-flex items-center gap-1"
                      >
                        <Check className="w-3.5 h-3.5" /> Approve
                      </button>
                    )}
                    {s.status === 'pending' && (
                      <button
                        type="button"
                        onClick={() => setSellerStatus(s.id, 'rejected')}
                        className="px-3.5 py-1.5 rounded-[8px] border border-rose-200 text-rose-700"
                      >
                        Reject
                      </button>
                    )}
                    {s.status === 'approved' && (
                      <button
                        type="button"
                        onClick={() => setSellerStatus(s.id, 'suspended')}
                        className="px-3.5 py-1.5 rounded-[8px] border border-rose-200 text-rose-700"
                      >
                        Suspend
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* 3. CUSTOMERS */}
          {activeTab === 'customers' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="font-serif text-2xl text-[#1A1A1A]">Customer Directory ({customers.length})</h2>
                <input
                  type="search"
                  value={custSearch}
                  onChange={(e) => setCustSearch(e.target.value)}
                  placeholder="Search by name or email..."
                  className="border border-[#F1E3E6] rounded-[8px] px-3.5 py-2 text-xs w-64"
                />
              </div>
              <div className="overflow-x-auto bg-white border border-[#F1E3E6] rounded-[8px]">
                <table className="w-full text-left text-xs">
                  <thead className="bg-[#FFF8F9] border-b border-[#F1E3E6] uppercase tracking-wider text-[#6B6B6B]">
                    <tr>
                      <th className="p-3.5">Customer</th>
                      <th className="p-3.5">Contact</th>
                      <th className="p-3.5">Points</th>
                      <th className="p-3.5">Status</th>
                      <th className="p-3.5 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F1E3E6]">
                    {customers
                      .filter(
                        (c) =>
                          c.name.toLowerCase().includes(custSearch.toLowerCase()) ||
                          c.email.toLowerCase().includes(custSearch.toLowerCase())
                      )
                      .map((c) => (
                        <tr key={c.id}>
                          <td className="p-3.5 font-medium text-[#1A1A1A]">{c.name}</td>
                          <td className="p-3.5 text-[#6B6B6B]">{c.email} · {c.phone}</td>
                          <td className="p-3.5">{c.rewardPoints}</td>
                          <td className="p-3.5">
                            <span className={c.isBlocked ? 'text-rose-700 font-medium' : 'text-[#B76E79]'}>
                              {c.isBlocked ? 'Blocked' : 'Active'}
                            </span>
                          </td>
                          <td className="p-3.5 text-right">
                            <button
                              type="button"
                              onClick={() => toggleBlockCustomer(c.id)}
                              className="btn-secondary px-3 py-1 text-xs"
                            >
                              {c.isBlocked ? 'Unblock' : 'Block'}
                            </button>
                          </td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* 4. PRODUCTS */}
          {activeTab === 'products' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="font-serif text-2xl text-[#1A1A1A]">Product Moderation ({products.length})</h2>
                <div className="flex gap-2 text-xs">
                  <button
                    type="button"
                    onClick={() => setProdFilter('all')}
                    className={`px-3.5 py-1.5 rounded-[8px] border ${prodFilter === 'all' ? 'bg-[#B76E79] text-white border-[#B76E79]' : 'border-[#F1E3E6]'}`}
                  >
                    All ({products.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => setProdFilter('pending')}
                    className={`px-3.5 py-1.5 rounded-[8px] border ${prodFilter === 'pending' ? 'bg-[#B76E79] text-white border-[#B76E79]' : 'border-[#F1E3E6]'}`}
                  >
                    Pending Approval ({pendingProductsCount})
                  </button>
                </div>
              </div>

              <div className="overflow-x-auto bg-white border border-[#F1E3E6] rounded-[8px]">
                <table className="w-full text-left text-xs">
                  <thead className="bg-[#FFF8F9] border-b border-[#F1E3E6] uppercase tracking-wider text-[#6B6B6B]">
                    <tr>
                      <th className="p-3.5">Product</th>
                      <th className="p-3.5">Boutique</th>
                      <th className="p-3.5">Price</th>
                      <th className="p-3.5">Status</th>
                      <th className="p-3.5">Featured</th>
                      <th className="p-3.5 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F1E3E6]">
                    {products
                      .filter((p) => (prodFilter === 'pending' ? p.approvalStatus === 'pending' : true))
                      .slice(0, 30)
                      .map((p) => {
                        const seller = sellers.find((s) => s.id === p.sellerId);
                        return (
                          <tr key={p.id}>
                            <td className="p-3.5">
                              <div className="flex items-center gap-2.5">
                                <img src={p.images[0]} alt={p.name} className="w-9 h-11 object-cover rounded" />
                                <span className="font-medium text-[#1A1A1A]">{p.name}</span>
                              </div>
                            </td>
                            <td className="p-3.5 text-[#6B6B6B]">{seller?.name}</td>
                            <td className="p-3.5">{formatBDT(p.discountPrice || p.price)}</td>
                            <td className="p-3.5 capitalize">
                              <span
                                className={`px-2 py-0.5 rounded ${
                                  p.approvalStatus === 'pending'
                                    ? 'bg-amber-50 text-amber-800 border border-amber-200'
                                    : 'bg-[#FFF8F9] text-[#B76E79]'
                                }`}
                              >
                                {p.approvalStatus}
                              </span>
                            </td>
                            <td className="p-3.5">
                              <input
                                type="checkbox"
                                checked={Boolean(p.isFeatured)}
                                onChange={() => toggleProductFeatured(p.id)}
                                className="accent-[#B76E79]"
                              />
                            </td>
                            <td className="p-3.5 text-right">
                              <div className="inline-flex items-center gap-1.5">
                                {p.approvalStatus !== 'approved' && (
                                  <button
                                    type="button"
                                    onClick={() => setProductApproval(p.id, 'approved')}
                                    className="btn-primary px-2.5 py-1"
                                  >
                                    Approve
                                  </button>
                                )}
                                {p.approvalStatus === 'pending' && (
                                  <button
                                    type="button"
                                    onClick={() => setProductApproval(p.id, 'rejected')}
                                    className="px-2.5 py-1 rounded border border-rose-200 text-rose-700"
                                  >
                                    Reject
                                  </button>
                                )}
                                <button type="button" onClick={() => deleteProduct(p.id)} className="text-rose-700 p-1">
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* 5. CATEGORIES */}
          {activeTab === 'categories' && (
            <div className="space-y-6">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!newCatName.trim()) return;
                  addCategory({
                    name: newCatName.trim(),
                    description: newCatDesc.trim() || 'Curated women’s department.',
                    bannerImage: IMAGES.dress1,
                    thumbnailImage: IMAGES.dress2,
                  });
                  setNewCatName('');
                  setNewCatDesc('');
                }}
                className="bg-[#FFF8F9] border border-[#F1E3E6] rounded-[8px] p-5 grid grid-cols-1 sm:grid-cols-3 gap-3"
              >
                <input
                  value={newCatName}
                  onChange={(e) => setNewCatName(e.target.value)}
                  placeholder="New main category name"
                  className="bg-white border border-[#F1E3E6] rounded-[8px] px-3 py-2 text-sm"
                />
                <input
                  value={newCatDesc}
                  onChange={(e) => setNewCatDesc(e.target.value)}
                  placeholder="Short editorial description"
                  className="bg-white border border-[#F1E3E6] rounded-[8px] px-3 py-2 text-sm"
                />
                <button type="submit" className="btn-primary px-4 py-2 text-xs uppercase tracking-wider">
                  Add Category
                </button>
              </form>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {categories.map((cat) => (
                  <div key={cat.id} className="bg-white border border-[#F1E3E6] rounded-[8px] p-4 space-y-3">
                    <div className="flex items-center justify-between">
                      <h3 className="font-serif text-lg text-[#1A1A1A]">{cat.name}</h3>
                      <button type="button" onClick={() => deleteCategory(cat.id)} className="text-rose-700 p-1">
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {cat.subCategories.map((sub) => (
                        <span
                          key={sub.id}
                          className="inline-flex items-center gap-1 text-[11px] px-2.5 py-1 rounded bg-[#FFF8F9] border border-[#F1E3E6]"
                        >
                          {sub.name}
                          <button type="button" onClick={() => deleteSubCategory(cat.id, sub.id)}>
                            <X className="w-3 h-3 text-[#6B6B6B]" />
                          </button>
                        </span>
                      ))}
                    </div>
                    <div className="flex gap-2 pt-1">
                      <input
                        value={subDrafts[cat.id] || ''}
                        onChange={(e) => setSubDrafts((d) => ({ ...d, [cat.id]: e.target.value }))}
                        placeholder="Add sub-category..."
                        className="flex-1 border border-[#F1E3E6] rounded-[6px] px-2.5 py-1.5 text-xs"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          if (!subDrafts[cat.id]?.trim()) return;
                          addSubCategory(cat.id, subDrafts[cat.id]);
                          setSubDrafts((d) => ({ ...d, [cat.id]: '' }));
                        }}
                        className="btn-secondary px-3 py-1 text-xs"
                      >
                        Add
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 6. ORDERS */}
          {activeTab === 'orders' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="font-serif text-2xl text-[#1A1A1A]">All Platform Orders ({orders.length})</h2>
                <div className="flex gap-2">
                  <select
                    value={orderStatusFilter}
                    onChange={(e) => setOrderStatusFilter(e.target.value)}
                    className="border border-[#F1E3E6] rounded-[8px] px-3 py-1.5 text-xs bg-white"
                  >
                    <option value="">All Statuses</option>
                    {['Placed', 'Confirmed', 'Shipped', 'Out for Delivery', 'Delivered', 'Cancelled', 'Return Requested', 'Refunded'].map((s) => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                  <select
                    value={orderSellerFilter}
                    onChange={(e) => setOrderSellerFilter(e.target.value)}
                    className="border border-[#F1E3E6] rounded-[8px] px-3 py-1.5 text-xs bg-white"
                  >
                    <option value="">All Boutiques</option>
                    {sellers.map((s) => (
                      <option key={s.id} value={s.id}>{s.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              {orders
                .filter((o) => (!orderStatusFilter || o.status === orderStatusFilter))
                .filter((o) => (!orderSellerFilter || o.items.some((i) => i.sellerId === orderSellerFilter)))
                .map((ord) => (
                  <div key={ord.id} className="bg-white border border-[#F1E3E6] rounded-[8px] p-5 flex flex-wrap items-center justify-between gap-4 text-xs">
                    <div>
                      <p className="text-sm font-medium text-[#1A1A1A]">{ord.orderNumber} · {ord.customerName}</p>
                      <p className="text-[#6B6B6B] mt-0.5">
                        {formatDate(ord.createdAt)} · {ord.items.length} item(s) · {ord.paymentMethod} ({ord.paymentStatus})
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="font-serif text-lg text-[#1A1A1A]">{formatBDT(ord.total)}</span>
                      <select
                        value={ord.status}
                        onChange={(e) => updateOrderStatus(ord.id, e.target.value as OrderStatus)}
                        className="border border-[#F1E3E6] rounded-[6px] px-2.5 py-1.5 bg-[#FFF8F9]"
                      >
                        {(['Placed', 'Confirmed', 'Shipped', 'Out for Delivery', 'Delivered', 'Cancelled', 'Refunded'] as OrderStatus[]).map((st) => (
                          <option key={st} value={st}>{st}</option>
                        ))}
                      </select>
                    </div>
                  </div>
                ))}
            </div>
          )}

          {/* 7. PAYMENTS & PAYOUTS */}
          {activeTab === 'payments' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="bg-[#FFF8F9] border border-[#F1E3E6] rounded-[8px] p-5">
                  <p className="text-xs uppercase tracking-wider text-[#6B6B6B]">Platform Commission Earned</p>
                  <p className="font-serif text-3xl text-[#B76E79] mt-2">{formatBDT(platformCommission)}</p>
                </div>
                <div className="bg-white border border-[#F1E3E6] rounded-[8px] p-5">
                  <p className="text-xs uppercase tracking-wider text-[#6B6B6B]">Pending Payouts</p>
                  <p className="font-serif text-3xl text-[#1A1A1A] mt-2">{pendingPayoutsCount}</p>
                </div>
                <div className="bg-white border border-[#F1E3E6] rounded-[8px] p-5">
                  <p className="text-xs uppercase tracking-wider text-[#6B6B6B]">Total Disbursed</p>
                  <p className="font-serif text-3xl text-[#1A1A1A] mt-2">
                    {formatBDT(payouts.filter((p) => p.status === 'Paid').reduce((s, p) => s + p.amount, 0))}
                  </p>
                </div>
              </div>

              <div className="bg-white border border-[#F1E3E6] rounded-[8px] overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-[#FFF8F9] border-b border-[#F1E3E6] uppercase text-[#6B6B6B]">
                    <tr>
                      <th className="p-3.5">Boutique</th>
                      <th className="p-3.5">Method</th>
                      <th className="p-3.5">Amount</th>
                      <th className="p-3.5">Status</th>
                      <th className="p-3.5 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F1E3E6]">
                    {payouts.map((pay) => (
                      <tr key={pay.id}>
                        <td className="p-3.5 font-medium">{pay.sellerName}</td>
                        <td className="p-3.5 text-[#6B6B6B]">{pay.method} · {pay.accountNumber}</td>
                        <td className="p-3.5 font-medium">{formatBDT(pay.amount)}</td>
                        <td className="p-3.5 text-[#B76E79]">{pay.status}</td>
                        <td className="p-3.5 text-right space-x-1.5">
                          {pay.status === 'Pending' && (
                            <button type="button" onClick={() => updatePayoutStatus(pay.id, 'Approved')} className="btn-secondary px-2.5 py-1">
                              Approve
                            </button>
                          )}
                          {pay.status !== 'Paid' && pay.status !== 'Rejected' && (
                            <button type="button" onClick={() => updatePayoutStatus(pay.id, 'Paid')} className="btn-primary px-2.5 py-1">
                              Mark Paid
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* 8. COUPONS */}
          {activeTab === 'coupons' && (
            <div className="space-y-6">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!cCode.trim()) return;
                  addCoupon({
                    code: cCode,
                    description: cDesc || 'Site-wide Sprinkle Society campaign',
                    type: cType,
                    value: Number(cVal),
                    minOrder: Number(cMin),
                    expiresAt: cExp,
                    usageLimit: 500,
                    isActive: true,
                  });
                  setCCode('');
                  setCDesc('');
                }}
                className="bg-[#FFF8F9] border border-[#F1E3E6] rounded-[8px] p-5 space-y-3"
              >
                <h2 className="font-serif text-xl text-[#1A1A1A]">Create Site-Wide Campaign Coupon</h2>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <input value={cCode} onChange={(e) => setCCode(e.target.value)} placeholder="Code (e.g. BRIDAL20)" className="bg-white border border-[#F1E3E6] rounded-[8px] px-3 py-2 text-sm uppercase" />
                  <select value={cType} onChange={(e) => setCType(e.target.value as 'percentage' | 'fixed')} className="bg-white border border-[#F1E3E6] rounded-[8px] px-3 py-2 text-sm">
                    <option value="percentage">Percentage (%)</option>
                    <option value="fixed">Fixed (৳)</option>
                  </select>
                  <input type="number" value={cVal} onChange={(e) => setCVal(e.target.value)} className="bg-white border border-[#F1E3E6] rounded-[8px] px-3 py-2 text-sm" />
                  <input type="number" value={cMin} onChange={(e) => setCMin(e.target.value)} placeholder="Min Order ৳" className="bg-white border border-[#F1E3E6] rounded-[8px] px-3 py-2 text-sm" />
                  <input type="date" value={cExp} onChange={(e) => setCExp(e.target.value)} className="bg-white border border-[#F1E3E6] rounded-[8px] px-3 py-2 text-sm" />
                  <input value={cDesc} onChange={(e) => setCDesc(e.target.value)} placeholder="Campaign summary" className="bg-white border border-[#F1E3E6] rounded-[8px] px-3 py-2 text-sm" />
                </div>
                <button type="submit" className="btn-primary px-5 py-2 text-xs uppercase tracking-wider">Launch Coupon</button>
              </form>

              <div className="space-y-2.5">
                {coupons.map((c) => (
                  <div key={c.id} className="bg-white border border-[#F1E3E6] rounded-[8px] p-4 flex items-center justify-between text-xs">
                    <div>
                      <span className="font-mono font-semibold text-[#B76E79] text-sm">{c.code}</span>
                      <span className="ml-2 text-[#6B6B6B]">{c.sellerId ? '(Store)' : '(Site-Wide)'}</span>
                      <p className="text-[#6B6B6B] mt-0.5">{c.description} · Used {c.usedCount}/{c.usageLimit}</p>
                    </div>
                    <div className="flex items-center gap-3">
                      <button type="button" onClick={() => toggleCouponActive(c.id)} className="text-[#B76E79] hover:underline">
                        {c.isActive ? 'Disable' : 'Enable'}
                      </button>
                      <button type="button" onClick={() => deleteCoupon(c.id)} className="text-rose-700"><Trash2 className="w-4 h-4" /></button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 9. CONTENT CMS */}
          {activeTab === 'content' && (
            <div className="space-y-8">
              <div className="bg-white border border-[#F1E3E6] rounded-[8px] p-6 space-y-3">
                <h2 className="font-serif text-xl text-[#1A1A1A]">Homepage Hero Banner</h2>
                <input value={heroTitle} onChange={(e) => setHeroTitle(e.target.value)} className="w-full border border-[#F1E3E6] rounded-[8px] px-3 py-2 text-sm" />
                <textarea rows={2} value={heroSubtitle} onChange={(e) => setHeroSubtitle(e.target.value)} className="w-full border border-[#F1E3E6] rounded-[8px] px-3 py-2 text-sm" />
                <input value={heroCta} onChange={(e) => setHeroCta(e.target.value)} className="w-full border border-[#F1E3E6] rounded-[8px] px-3 py-2 text-sm" />
                <button
                  type="button"
                  onClick={() =>
                    updateBanners([{ ...banners[0], title: heroTitle, subtitle: heroSubtitle, ctaLabel: heroCta }])
                  }
                  className="btn-primary px-5 py-2 text-xs uppercase tracking-wider"
                >
                  Save Hero Banner
                </button>
              </div>

              <div className="bg-white border border-[#F1E3E6] rounded-[8px] p-6 space-y-3">
                <h2 className="font-serif text-xl text-[#1A1A1A]">Style Journal Articles ({blogPosts.length})</h2>
                <input value={blogTitle} onChange={(e) => setBlogTitle(e.target.value)} placeholder="Article title" className="w-full border border-[#F1E3E6] rounded-[8px] px-3 py-2 text-sm" />
                <input value={blogExcerpt} onChange={(e) => setBlogExcerpt(e.target.value)} placeholder="Short excerpt" className="w-full border border-[#F1E3E6] rounded-[8px] px-3 py-2 text-sm" />
                <textarea rows={3} value={blogBody} onChange={(e) => setBlogBody(e.target.value)} placeholder="Article paragraph..." className="w-full border border-[#F1E3E6] rounded-[8px] px-3 py-2 text-sm" />
                <button
                  type="button"
                  onClick={() => {
                    if (!blogTitle.trim()) return;
                    addBlogPost({
                      title: blogTitle,
                      excerpt: blogExcerpt || 'Editorial styling notes from Sprinkle Society.',
                      category: 'Style Guide',
                      author: 'Sprinkle Editorial Desk',
                      readTime: '4 min read',
                      coverImage: IMAGES.dress1,
                      content: [blogBody || 'Curated fashion perspective exclusively for her.'],
                    });
                    setBlogTitle('');
                    setBlogExcerpt('');
                    setBlogBody('');
                  }}
                  className="btn-primary px-5 py-2 text-xs uppercase tracking-wider"
                >
                  Publish Article
                </button>
                <div className="pt-3 divide-y divide-[#F1E3E6] text-xs">
                  {blogPosts.map((b) => (
                    <div key={b.id} className="py-2 flex items-center justify-between">
                      <span>{b.title}</span>
                      <button type="button" onClick={() => deleteBlogPost(b.id)} className="text-rose-700">Delete</button>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-white border border-[#F1E3E6] rounded-[8px] p-6 space-y-3">
                <h2 className="font-serif text-xl text-[#1A1A1A]">FAQ Manager ({faqs.length})</h2>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <select value={faqCat} onChange={(e) => setFaqCat(e.target.value as FAQItem['category'])} className="border border-[#F1E3E6] rounded-[8px] px-3 py-2 text-xs bg-white">
                    {['Orders', 'Delivery', 'Returns', 'Payments', 'Selling'].map((c) => <option key={c} value={c}>{c}</option>)}
                  </select>
                  <input value={faqQ} onChange={(e) => setFaqQ(e.target.value)} placeholder="Question" className="sm:col-span-2 border border-[#F1E3E6] rounded-[8px] px-3 py-2 text-xs" />
                </div>
                <textarea rows={2} value={faqA} onChange={(e) => setFaqA(e.target.value)} placeholder="Answer" className="w-full border border-[#F1E3E6] rounded-[8px] px-3 py-2 text-xs" />
                <button
                  type="button"
                  onClick={() => {
                    if (!faqQ.trim() || !faqA.trim()) return;
                    addFaq({ category: faqCat, question: faqQ, answer: faqA });
                    setFaqQ('');
                    setFaqA('');
                  }}
                  className="btn-primary px-5 py-2 text-xs uppercase tracking-wider"
                >
                  Add FAQ
                </button>
                <div className="pt-2 divide-y divide-[#F1E3E6] text-xs">
                  {faqs.slice(0, 6).map((f) => (
                    <div key={f.id} className="py-2 flex items-center justify-between gap-3">
                      <span className="truncate">[{f.category}] {f.question}</span>
                      <button type="button" onClick={() => deleteFaq(f.id)} className="text-rose-700 shrink-0">Remove</button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* 10. REVIEWS */}
          {activeTab === 'reviews' && (
            <div className="space-y-4">
              <h2 className="font-serif text-2xl text-[#1A1A1A]">Reviews Moderation ({reviews.length})</h2>
              {reviews.map((r) => (
                <div key={r.id} className="bg-white border border-[#F1E3E6] rounded-[8px] p-4 flex items-start justify-between gap-4 text-xs">
                  <div>
                    <p className="font-medium text-sm text-[#1A1A1A]">{r.title} · ★ {r.rating}</p>
                    <p className="text-[#6B6B6B] mt-1">{r.comment}</p>
                    <p className="text-[11px] text-[#6B6B6B] mt-1">by {r.userName} · Status: <strong className="text-[#B76E79]">{r.status}</strong></p>
                  </div>
                  <button type="button" onClick={() => toggleReviewVisibility(r.id)} className="btn-secondary px-3 py-1.5 shrink-0">
                    {r.status === 'approved' ? 'Hide' : 'Approve'}
                  </button>
                </div>
              ))}
            </div>
          )}

          {/* 11. REPORTS */}
          {activeTab === 'reports' && (
            <div className="bg-white border border-[#F1E3E6] rounded-[8px] p-6 space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <h2 className="font-serif text-2xl text-[#1A1A1A]">Analytics & Exportable Reports</h2>
                <button
                  type="button"
                  onClick={exportReportCSV}
                  className="btn-primary px-5 py-2.5 text-xs uppercase tracking-wider inline-flex items-center gap-2"
                >
                  <Download className="w-4 h-4" /> Export CSV
                </button>
              </div>
              <div className="flex flex-wrap gap-3 text-xs">
                <select value={reportType} onChange={(e) => setReportType(e.target.value as typeof reportType)} className="border border-[#F1E3E6] rounded-[8px] px-3 py-2 bg-white">
                  <option value="sales">Sales & Orders Report</option>
                  <option value="sellers">Seller Performance Report</option>
                  <option value="products">Product Inventory & Sales Report</option>
                </select>
                <input type="date" value={reportFrom} onChange={(e) => setReportFrom(e.target.value)} className="border border-[#F1E3E6] rounded-[8px] px-3 py-2" />
                <input type="date" value={reportTo} onChange={(e) => setReportTo(e.target.value)} className="border border-[#F1E3E6] rounded-[8px] px-3 py-2" />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
                <div className="p-4 rounded-[8px] bg-[#FFF8F9] border border-[#F1E3E6]">
                  <p className="text-[#6B6B6B]">Filtered GMV</p>
                  <p className="font-serif text-2xl text-[#B76E79] mt-1">{formatBDT(totalSales)}</p>
                </div>
                <div className="p-4 rounded-[8px] bg-[#FFF8F9] border border-[#F1E3E6]">
                  <p className="text-[#6B6B6B]">Commission Revenue</p>
                  <p className="font-serif text-2xl text-[#1A1A1A] mt-1">{formatBDT(platformCommission)}</p>
                </div>
                <div className="p-4 rounded-[8px] bg-[#FFF8F9] border border-[#F1E3E6]">
                  <p className="text-[#6B6B6B]">Active SKUs</p>
                  <p className="font-serif text-2xl text-[#1A1A1A] mt-1">{products.length}</p>
                </div>
              </div>
            </div>
          )}

          {/* 12. SITE SETTINGS */}
          {activeTab === 'settings' && (
            <div className="space-y-6 max-w-2xl">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  updateSiteSettings(settingsDraft);
                }}
                className="bg-white border border-[#F1E3E6] rounded-[8px] p-6 space-y-5"
              >
                <h2 className="font-serif text-2xl text-[#1A1A1A]">Global Site & SEO Settings</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                  <div>
                    <label className="block text-xs text-[#6B6B6B] mb-1">Site Name</label>
                    <input value={settingsDraft.siteName} onChange={(e) => setSettingsDraft({ ...settingsDraft, siteName: e.target.value })} className="w-full border border-[#F1E3E6] rounded-[8px] px-3 py-2" />
                  </div>
                  <div>
                    <label className="block text-xs text-[#6B6B6B] mb-1">Contact Phone</label>
                    <input value={settingsDraft.contactPhone} onChange={(e) => setSettingsDraft({ ...settingsDraft, contactPhone: e.target.value })} className="w-full border border-[#F1E3E6] rounded-[8px] px-3 py-2" />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-xs text-[#6B6B6B] mb-1">Top Announcement Bar Text</label>
                    <input value={settingsDraft.announcementText} onChange={(e) => setSettingsDraft({ ...settingsDraft, announcementText: e.target.value })} className="w-full border border-[#F1E3E6] rounded-[8px] px-3 py-2" />
                  </div>
                  <div>
                    <label className="block text-xs text-[#6B6B6B] mb-1">Dhaka Delivery Charge (৳)</label>
                    <input type="number" value={settingsDraft.defaultDeliveryDhaka} onChange={(e) => setSettingsDraft({ ...settingsDraft, defaultDeliveryDhaka: Number(e.target.value) })} className="w-full border border-[#F1E3E6] rounded-[8px] px-3 py-2" />
                  </div>
                  <div>
                    <label className="block text-xs text-[#6B6B6B] mb-1">Free Delivery Threshold (৳)</label>
                    <input type="number" value={settingsDraft.freeDeliveryThreshold} onChange={(e) => setSettingsDraft({ ...settingsDraft, freeDeliveryThreshold: Number(e.target.value) })} className="w-full border border-[#F1E3E6] rounded-[8px] px-3 py-2" />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-xs text-[#6B6B6B] mb-2">Active Payment Gateways</label>
                    <div className="flex flex-wrap gap-4 text-xs">
                      {(['cod', 'bkash', 'nagad', 'card'] as const).map((key) => (
                        <label key={key} className="inline-flex items-center gap-1.5 uppercase cursor-pointer">
                          <input
                            type="checkbox"
                            checked={settingsDraft.paymentMethods[key]}
                            onChange={(e) =>
                              setSettingsDraft({
                                ...settingsDraft,
                                paymentMethods: { ...settingsDraft.paymentMethods, [key]: e.target.checked },
                              })
                            }
                            className="accent-[#B76E79]"
                          />
                          {key}
                        </label>
                      ))}
                    </div>
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-xs text-[#6B6B6B] mb-1">SEO Meta Title</label>
                    <input value={settingsDraft.seoTitle} onChange={(e) => setSettingsDraft({ ...settingsDraft, seoTitle: e.target.value })} className="w-full border border-[#F1E3E6] rounded-[8px] px-3 py-2" />
                  </div>
                </div>
                <button type="submit" className="btn-primary px-6 py-2.5 text-xs uppercase tracking-[0.16em]">
                  Save Site Settings
                </button>
              </form>

              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  setAdminPwdErr('');
                  const check = isStrongPassword(adminNewPwd);
                  if (!check.ok) {
                    setAdminPwdErr(check.error || 'Choose a stronger password.');
                    return;
                  }
                  const res = await changeCurrentUserPassword(adminCurPwd, adminNewPwd);
                  if (!res.ok) {
                    setAdminPwdErr(res.error || 'Could not update password.');
                    return;
                  }
                  setAdminCurPwd('');
                  setAdminNewPwd('');
                }}
                className="bg-white border border-[#F1E3E6] rounded-[8px] p-6 space-y-4"
              >
                <h2 className="font-serif text-xl text-[#1A1A1A]">Admin Security & Password</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                  <div>
                    <label className="block text-xs text-[#6B6B6B] mb-1">Current Admin Password</label>
                    <input
                      type="password"
                      required
                      value={adminCurPwd}
                      onChange={(e) => setAdminCurPwd(e.target.value)}
                      className="w-full border border-[#F1E3E6] rounded-[8px] px-3 py-2"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-[#6B6B6B] mb-1">New Admin Password</label>
                    <input
                      type="password"
                      required
                      value={adminNewPwd}
                      onChange={(e) => setAdminNewPwd(e.target.value)}
                      placeholder="8+ chars, letters & numbers"
                      className="w-full border border-[#F1E3E6] rounded-[8px] px-3 py-2"
                    />
                  </div>
                </div>
                {adminPwdErr && <p className="text-xs text-rose-700">{adminPwdErr}</p>}
                <button type="submit" className="btn-secondary px-6 py-2.5 text-xs uppercase tracking-[0.16em]">
                  Update Admin Password
                </button>
              </form>
            </div>
          )}
        </div>
      </div>
      </div>
    </div>
  );
};
