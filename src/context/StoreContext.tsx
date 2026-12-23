import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { toast } from 'sonner';
import {
  Address,
  BlogPost,
  CartItem,
  Category,
  Coupon,
  FAQItem,
  HomepageBanner,
  NotificationItem,
  Order,
  OrderStatus,
  PayoutRequest,
  Product,
  Review,
  SellerStore,
  SiteSettings,
  User,
} from '../types';
import { INITIAL_CATEGORIES } from '../data/categories';
import { INITIAL_SELLERS } from '../data/sellers';
import { INITIAL_PRODUCTS } from '../data/products';
import {
  INITIAL_BANNERS,
  INITIAL_BLOG_POSTS,
  INITIAL_COUPONS,
  INITIAL_FAQS,
  INITIAL_NOTIFICATIONS,
  INITIAL_ORDERS,
  INITIAL_PAYOUTS,
  INITIAL_REVIEWS,
  INITIAL_SITE_SETTINGS,
  INITIAL_USERS,
} from '../data/seedData';
import { generateId, getEffectivePrice, slugify } from '../utils/format';
import {
  clearAuthSession,
  getLoginLockoutRemainingMs,
  hashPassword,
  loadAuthSession,
  recordFailedLoginAttempt,
  resetLoginAttempts,
  saveAuthSession,
  verifyPassword,
} from '../utils/security';

const STORAGE_KEY = 'sprinkle_society_state_v1';

export interface ToastMessage {
  id: string;
  message: string;
  type: 'success' | 'error' | 'info';
}

interface PersistedState {
  users: User[];
  currentUserId: string | null;
  sellers: SellerStore[];
  categories: Category[];
  products: Product[];
  reviews: Review[];
  orders: Order[];
  coupons: Coupon[];
  payouts: PayoutRequest[];
  notifications: NotificationItem[];
  blogPosts: BlogPost[];
  faqs: FAQItem[];
  banners: HomepageBanner[];
  siteSettings: SiteSettings;
  cart: CartItem[];
  wishlist: string[];
  recentlyViewed: string[];
  followedSellers: string[];
  newsletterSubscribers: string[];
}

function loadInitialState(): PersistedState {
  const activeSession = loadAuthSession();
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved) as Partial<PersistedState>;
      const users = parsed.users?.length ? parsed.users : INITIAL_USERS;
      const validSessionUser = activeSession && users.some((u) => u.id === activeSession.userId && !u.isBlocked);
      return {
        users,
        currentUserId: validSessionUser ? activeSession.userId : null,
        sellers: parsed.sellers?.length ? parsed.sellers : INITIAL_SELLERS,
        categories: parsed.categories?.length ? parsed.categories : INITIAL_CATEGORIES,
        products: parsed.products?.length ? parsed.products : INITIAL_PRODUCTS,
        reviews: parsed.reviews?.length ? parsed.reviews : INITIAL_REVIEWS,
        orders: parsed.orders?.length ? parsed.orders : INITIAL_ORDERS,
        coupons: parsed.coupons?.length ? parsed.coupons : INITIAL_COUPONS,
        payouts: parsed.payouts?.length ? parsed.payouts : INITIAL_PAYOUTS,
        notifications: parsed.notifications?.length ? parsed.notifications : INITIAL_NOTIFICATIONS,
        blogPosts: parsed.blogPosts?.length ? parsed.blogPosts : INITIAL_BLOG_POSTS,
        faqs: parsed.faqs?.length ? parsed.faqs : INITIAL_FAQS,
        banners: parsed.banners?.length ? parsed.banners : INITIAL_BANNERS,
        siteSettings: parsed.siteSettings || INITIAL_SITE_SETTINGS,
        cart: parsed.cart || [],
        wishlist: parsed.wishlist || ['prod-01', 'prod-07', 'prod-36'],
        recentlyViewed: parsed.recentlyViewed || ['prod-01', 'prod-07', 'prod-30', 'prod-42'],
        followedSellers: parsed.followedSellers || ['seller-aaranya', 'seller-lunabelle'],
        newsletterSubscribers: parsed.newsletterSubscribers || [],
      };
    }
  } catch {
    // ignore storage parse error
  }
  const validInitialSession =
    activeSession && INITIAL_USERS.some((u) => u.id === activeSession.userId && !u.isBlocked);
  return {
    users: INITIAL_USERS,
    currentUserId: validInitialSession ? activeSession.userId : null,
    sellers: INITIAL_SELLERS,
    categories: INITIAL_CATEGORIES,
    products: INITIAL_PRODUCTS,
    reviews: INITIAL_REVIEWS,
    orders: INITIAL_ORDERS,
    coupons: INITIAL_COUPONS,
    payouts: INITIAL_PAYOUTS,
    notifications: INITIAL_NOTIFICATIONS,
    blogPosts: INITIAL_BLOG_POSTS,
    faqs: INITIAL_FAQS,
    banners: INITIAL_BANNERS,
    siteSettings: INITIAL_SITE_SETTINGS,
    cart: [],
    wishlist: ['prod-01', 'prod-07', 'prod-36'],
    recentlyViewed: ['prod-01', 'prod-07', 'prod-30', 'prod-42'],
    followedSellers: ['seller-aaranya', 'seller-lunabelle'],
    newsletterSubscribers: [],
  };
}

interface StoreContextValue extends PersistedState {
  currentUser: User | null;
  currentSeller: SellerStore | null;
  toasts: ToastMessage[];
  showToast: (message: string, type?: ToastMessage['type']) => void;
  dismissToast: (id: string) => void;

  // Auth
  login: (
    identifier: string,
    password: string,
    rememberMe?: boolean
  ) => Promise<{ ok: boolean; error?: string; user?: User }>;
  logout: () => void;
  registerCustomer: (data: { name: string; email: string; phone: string; password: string }) => Promise<{
    ok: boolean;
    error?: string;
    user?: User;
  }>;
  registerSeller: (data: {
    storeName: string;
    ownerName: string;
    email: string;
    phone: string;
    address: string;
    tradeLicense?: string;
    password: string;
  }) => Promise<{ ok: boolean; error?: string; user?: User }>;
  resetPasswordByEmail: (email: string, newPassword: string) => Promise<{ ok: boolean; error?: string }>;
  changeCurrentUserPassword: (
    currentPassword: string,
    newPassword: string
  ) => Promise<{ ok: boolean; error?: string }>;
  updateCurrentUserProfile: (patch: Partial<Pick<User, 'name' | 'email' | 'phone' | 'avatar'>>) => void;

  // Addresses
  addAddress: (addr: Omit<Address, 'id'>) => void;
  updateAddress: (id: string, addr: Partial<Address>) => void;
  deleteAddress: (id: string) => void;

  // Cart & Wishlist
  addToCart: (productId: string, size: string, color: string, quantity?: number) => void;
  updateCartQty: (itemId: string, quantity: number) => void;
  removeFromCart: (itemId: string) => void;
  clearCart: () => void;
  toggleWishlist: (productId: string) => void;
  trackProductView: (productId: string) => void;
  toggleFollowSeller: (sellerId: string) => void;

  // Coupons
  validateCoupon: (code: string, subtotal: number) => { ok: boolean; discount: number; coupon?: Coupon; error?: string };
  addCoupon: (coupon: Omit<Coupon, 'id' | 'usedCount'>) => void;
  toggleCouponActive: (couponId: string) => void;
  deleteCoupon: (couponId: string) => void;

  // Orders
  placeOrder: (payload: {
    shippingAddress: Address;
    deliveryMethod: 'standard' | 'express' | 'same-day';
    paymentMethod: 'Cash on Delivery' | 'bKash' | 'Nagad' | 'Card';
    couponCode?: string;
    customerName: string;
    customerEmail: string;
    customerPhone: string;
  }) => Order;
  updateOrderStatus: (orderId: string, status: OrderStatus, note?: string) => void;
  requestOrderReturn: (orderId: string, reason: string) => void;

  // Reviews
  canUserReviewProduct: (productId: string) => boolean;
  addReview: (data: { productId: string; rating: number; title: string; comment: string }) => { ok: boolean; error?: string };
  editReview: (reviewId: string, data: { rating: number; title: string; comment: string }) => void;
  replyToReview: (reviewId: string, reply: string) => void;
  toggleReviewVisibility: (reviewId: string) => void;

  // Seller & Admin Product Management
  addProduct: (product: Omit<Product, 'id' | 'slug' | 'createdAt' | 'rating' | 'reviewCount' | 'soldCount'>) => Product;
  updateProduct: (productId: string, patch: Partial<Product>) => void;
  deleteProduct: (productId: string) => void;
  duplicateProduct: (productId: string) => void;
  toggleProductActive: (productId: string) => void;
  setProductApproval: (productId: string, status: 'approved' | 'rejected') => void;
  toggleProductFeatured: (productId: string) => void;

  // Seller Management & Payouts
  updateSellerSettings: (sellerId: string, patch: Partial<SellerStore>) => void;
  setSellerStatus: (sellerId: string, status: SellerStore['status']) => void;
  setSellerCommission: (sellerId: string, rate: number) => void;
  requestPayout: (sellerId: string, amount: number) => { ok: boolean; error?: string };
  updatePayoutStatus: (payoutId: string, status: PayoutRequest['status']) => void;

  // Admin Customers, Categories, Content, Settings
  toggleBlockCustomer: (userId: string) => void;
  addCategory: (cat: Omit<Category, 'id' | 'slug' | 'subCategories'>) => void;
  deleteCategory: (categoryId: string) => void;
  addSubCategory: (categoryId: string, name: string) => void;
  deleteSubCategory: (categoryId: string, subId: string) => void;
  updateBanners: (banners: HomepageBanner[]) => void;
  addBlogPost: (post: Omit<BlogPost, 'id' | 'slug' | 'publishedAt'>) => void;
  deleteBlogPost: (postId: string) => void;
  addFaq: (faq: Omit<FAQItem, 'id'>) => void;
  deleteFaq: (faqId: string) => void;
  updateSiteSettings: (patch: Partial<SiteSettings>) => void;

  // Notifications & Newsletter
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  subscribeNewsletter: (email: string) => { ok: boolean; message: string };
}

const StoreContext = createContext<StoreContextValue | null>(null);

export const StoreProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<PersistedState>(loadInitialState);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  // Upgrade any unhashed legacy seed passwords to SHA-256 hashes immediately
  useEffect(() => {
    const hasPlaintext = state.users.some((u) => !u.password.startsWith('sha256:'));
    if (!hasPlaintext) return;
    let cancelled = false;
    Promise.all(
      state.users.map(async (u) => ({
        ...u,
        password: u.password.startsWith('sha256:') ? u.password : await hashPassword(u.password),
      }))
    ).then((hashedUsers) => {
      if (!cancelled) {
        setState((prev) => ({ ...prev, users: hashedUsers }));
      }
    });
    return () => {
      cancelled = true;
    };
  }, [state.users]);

  useEffect(() => {
    try {
      // Never persist currentUserId in the public catalog blob; auth lives only in the session token
      const { currentUserId: _omit, ...persistable } = state;
      localStorage.setItem(STORAGE_KEY, JSON.stringify(persistable));
    } catch {
      // ignore quota error
    }
  }, [state]);

  const showToast = useCallback((message: string, type: ToastMessage['type'] = 'success') => {
    if (type === 'error') {
      toast.error(message);
    } else if (type === 'info') {
      toast.info(message);
    } else {
      toast.success(message);
    }
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const currentUser = state.users.find((u) => u.id === state.currentUserId) || null;
  const currentSeller = currentUser?.sellerId
    ? state.sellers.find((s) => s.id === currentUser.sellerId) || null
    : null;

  const pushNotification = useCallback((notif: Omit<NotificationItem, 'id' | 'createdAt' | 'isRead'>) => {
    setState((prev) => ({
      ...prev,
      notifications: [
        {
          ...notif,
          id: generateId('notif'),
          createdAt: new Date().toISOString(),
          isRead: false,
        },
        ...prev.notifications,
      ],
    }));
  }, []);

  // Auth
  const login: StoreContextValue['login'] = async (identifier, password, rememberMe = true) => {
    const lockoutMs = getLoginLockoutRemainingMs();
    if (lockoutMs > 0) {
      const secs = Math.ceil(lockoutMs / 1000);
      return {
        ok: false,
        error: `Too many failed sign-in attempts. Please wait ${secs} seconds before trying again.`,
      };
    }

    const clean = identifier.trim().toLowerCase();
    const cleanPhone = clean.replace(/\s|-/g, '');
    const found = state.users.find(
      (u) => u.email.toLowerCase() === clean || u.phone.replace(/\s|-/g, '') === cleanPhone
    );

    const passwordMatches = found ? await verifyPassword(password, found.password) : false;

    if (!found || !passwordMatches) {
      const attempt = recordFailedLoginAttempt();
      if (attempt.locked) {
        return {
          ok: false,
          error: 'Too many failed attempts. Sign-in is temporarily locked for 60 seconds.',
        };
      }
      return {
        ok: false,
        error: `Invalid email/phone or password (${attempt.remainingAttempts} attempt${attempt.remainingAttempts === 1 ? '' : 's'} remaining).`,
      };
    }

    if (found.isBlocked) {
      return { ok: false, error: 'This account has been suspended. Please contact concierge support.' };
    }

    resetLoginAttempts();
    saveAuthSession(found.id, found.role, rememberMe);
    setState((prev) => ({ ...prev, currentUserId: found.id }));
    showToast(`Welcome back, ${found.name.split(' ')[0]}!`);
    return { ok: true, user: found };
  };

  const logout = () => {
    clearAuthSession();
    setState((prev) => ({ ...prev, currentUserId: null }));
    showToast('You have signed out safely.', 'info');
  };

  const registerCustomer: StoreContextValue['registerCustomer'] = async ({ name, email, phone, password }) => {
    const normalizedEmail = email.trim().toLowerCase();
    const normalizedPhone = phone.replace(/\s|-/g, '');
    if (state.users.some((u) => u.email.toLowerCase() === normalizedEmail)) {
      return { ok: false, error: 'An account with this email already exists. Please sign in instead.' };
    }
    if (state.users.some((u) => u.phone.replace(/\s|-/g, '') === normalizedPhone)) {
      return { ok: false, error: 'An account with this phone number already exists.' };
    }
    const hashedPassword = await hashPassword(password);
    const newUser: User = {
      id: generateId('user'),
      role: 'customer',
      name: name.trim(),
      email: normalizedEmail,
      phone: phone.trim(),
      password: hashedPassword,
      joinedAt: new Date().toISOString().slice(0, 10),
      rewardPoints: 200,
      addresses: [],
    };
    saveAuthSession(newUser.id, newUser.role, true);
    setState((prev) => ({
      ...prev,
      users: [...prev.users, newUser],
      currentUserId: newUser.id,
      notifications: [
        {
          id: generateId('notif'),
          userId: newUser.id,
          role: 'customer',
          title: 'Welcome to Sprinkle Society',
          message: 'Enjoy 200 complimentary Society Reward Points and use WELCOME15 for 15% off.',
          createdAt: new Date().toISOString(),
          isRead: false,
          link: '/shop',
        },
        ...prev.notifications,
      ],
    }));
    showToast('Account created! Welcome to Sprinkle Society.');
    return { ok: true, user: newUser };
  };

  const registerSeller: StoreContextValue['registerSeller'] = async ({
    storeName,
    ownerName,
    email,
    phone,
    address,
    tradeLicense,
    password,
  }) => {
    const normalizedEmail = email.trim().toLowerCase();
    if (state.users.some((u) => u.email.toLowerCase() === normalizedEmail)) {
      return { ok: false, error: 'An account with this email already exists. Please sign in instead.' };
    }
    const hashedPassword = await hashPassword(password);
    const userId = generateId('user-seller');
    const sellerId = generateId('seller');
    const initials = storeName
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((w) => w[0]?.toUpperCase() || '')
      .join('');

    const newSeller: SellerStore = {
      id: sellerId,
      slug: slugify(storeName) + '-' + Math.random().toString(36).slice(2, 5),
      ownerUserId: userId,
      name: storeName.trim(),
      ownerName: ownerName.trim(),
      email: normalizedEmail,
      phone: phone.trim(),
      address: address.trim(),
      tradeLicense: tradeLicense?.trim(),
      logoText: initials || 'SS',
      bannerImage: INITIAL_SELLERS[0].bannerImage,
      description: `Women's boutique curated by ${ownerName.trim()} on Sprinkle Society.`,
      rating: 0,
      reviewCount: 0,
      followers: 0,
      status: 'pending',
      commissionRate: 12,
      deliveryCharge: 80,
      returnPolicy: '7-day easy return and exchange policy.',
      vacationMode: false,
      joinedAt: new Date().toISOString().slice(0, 10),
      payoutMethod: {
        type: 'bKash',
        accountName: ownerName.trim(),
        accountNumber: phone.trim(),
      },
      verified: false,
    };

    const newUser: User = {
      id: userId,
      role: 'seller',
      name: ownerName.trim(),
      email: normalizedEmail,
      phone: phone.trim(),
      password: hashedPassword,
      joinedAt: new Date().toISOString().slice(0, 10),
      rewardPoints: 0,
      sellerId,
      addresses: [],
    };

    saveAuthSession(newUser.id, newUser.role, true);
    setState((prev) => ({
      ...prev,
      users: [...prev.users, newUser],
      sellers: [newSeller, ...prev.sellers],
      currentUserId: userId,
      notifications: [
        {
          id: generateId('notif'),
          role: 'admin',
          title: 'New Seller Pending Approval',
          message: `${newSeller.name} (${newSeller.ownerName}) applied to open a boutique.`,
          createdAt: new Date().toISOString(),
          isRead: false,
          link: '/admin?tab=sellers',
        },
        {
          id: generateId('notif'),
          userId,
          role: 'seller',
          title: 'Boutique Application Submitted',
          message: `Your store "${newSeller.name}" is currently Pending Approval by our curation team.`,
          createdAt: new Date().toISOString(),
          isRead: false,
          link: '/seller',
        },
        ...prev.notifications,
      ],
    }));
    showToast('Seller application submitted! Pending admin approval.', 'info');
    return { ok: true, user: newUser };
  };

  const resetPasswordByEmail: StoreContextValue['resetPasswordByEmail'] = async (email, newPassword) => {
    const clean = email.trim().toLowerCase();
    const exists = state.users.some((u) => u.email.toLowerCase() === clean);
    if (!exists) return { ok: false, error: 'No account found with that email address.' };
    const hashed = await hashPassword(newPassword);
    setState((prev) => ({
      ...prev,
      users: prev.users.map((u) => (u.email.toLowerCase() === clean ? { ...u, password: hashed } : u)),
    }));
    showToast('Password updated successfully. You may now sign in.');
    return { ok: true };
  };

  const changeCurrentUserPassword: StoreContextValue['changeCurrentUserPassword'] = async (
    currentPassword,
    newPassword
  ) => {
    if (!currentUser) return { ok: false, error: 'Not signed in.' };
    const matches = await verifyPassword(currentPassword, currentUser.password);
    if (!matches) return { ok: false, error: 'Current password is incorrect.' };
    const hashed = await hashPassword(newPassword);
    setState((prev) => ({
      ...prev,
      users: prev.users.map((u) => (u.id === currentUser.id ? { ...u, password: hashed } : u)),
    }));
    showToast('Password changed securely.');
    return { ok: true };
  };

  const updateCurrentUserProfile: StoreContextValue['updateCurrentUserProfile'] = (patch) => {
    if (!currentUser) return;
    setState((prev) => ({
      ...prev,
      users: prev.users.map((u) => (u.id === currentUser.id ? { ...u, ...patch } : u)),
    }));
    showToast('Profile settings saved.');
  };

  // Addresses
  const addAddress: StoreContextValue['addAddress'] = (addr) => {
    if (!currentUser) return;
    const newAddr: Address = { ...addr, id: generateId('addr') };
    setState((prev) => ({
      ...prev,
      users: prev.users.map((u) => {
        if (u.id !== currentUser.id) return u;
        const base = addr.isDefault ? u.addresses.map((a) => ({ ...a, isDefault: false })) : u.addresses;
        return { ...u, addresses: [...base, newAddr] };
      }),
    }));
    showToast('Delivery address saved.');
  };

  const updateAddress: StoreContextValue['updateAddress'] = (id, patch) => {
    if (!currentUser) return;
    setState((prev) => ({
      ...prev,
      users: prev.users.map((u) => {
        if (u.id !== currentUser.id) return u;
        return {
          ...u,
          addresses: u.addresses.map((a) => {
            if (a.id === id) return { ...a, ...patch };
            return patch.isDefault ? { ...a, isDefault: false } : a;
          }),
        };
      }),
    }));
    showToast('Address updated.');
  };

  const deleteAddress: StoreContextValue['deleteAddress'] = (id) => {
    if (!currentUser) return;
    setState((prev) => ({
      ...prev,
      users: prev.users.map((u) =>
        u.id === currentUser.id ? { ...u, addresses: u.addresses.filter((a) => a.id !== id) } : u
      ),
    }));
    showToast('Address removed.', 'info');
  };

  // Cart & Wishlist
  const addToCart: StoreContextValue['addToCart'] = (productId, size, color, quantity = 1) => {
    const product = state.products.find((p) => p.id === productId);
    if (!product) return;
    const variant = product.variants.find((v) => v.size === size && v.color === color);
    const maxStock = variant ? variant.stock : product.stock;
    if (maxStock <= 0) {
      showToast('Selected variant is currently out of stock.', 'error');
      return;
    }

    const itemId = `${productId}::${size}::${color}`;
    setState((prev) => {
      const existing = prev.cart.find((c) => c.id === itemId);
      if (existing) {
        const nextQty = Math.min(maxStock, existing.quantity + quantity);
        return {
          ...prev,
          cart: prev.cart.map((c) => (c.id === itemId ? { ...c, quantity: nextQty } : c)),
        };
      }
      return {
        ...prev,
        cart: [...prev.cart, { id: itemId, productId, size, color, quantity: Math.min(maxStock, quantity) }],
      };
    });
    showToast(`Added "${product.name}" to your bag.`);
  };

  const updateCartQty: StoreContextValue['updateCartQty'] = (itemId, quantity) => {
    if (quantity <= 0) {
      removeFromCart(itemId);
      return;
    }
    setState((prev) => ({
      ...prev,
      cart: prev.cart.map((c) => (c.id === itemId ? { ...c, quantity } : c)),
    }));
  };

  const removeFromCart: StoreContextValue['removeFromCart'] = (itemId) => {
    setState((prev) => ({ ...prev, cart: prev.cart.filter((c) => c.id !== itemId) }));
    showToast('Removed item from your bag.', 'info');
  };

  const clearCart = () => setState((prev) => ({ ...prev, cart: [] }));

  const toggleWishlist: StoreContextValue['toggleWishlist'] = (productId) => {
    const isSaved = state.wishlist.includes(productId);
    setState((prev) => ({
      ...prev,
      wishlist: isSaved ? prev.wishlist.filter((id) => id !== productId) : [productId, ...prev.wishlist],
    }));
    showToast(isSaved ? 'Removed from your wishlist.' : 'Saved to your wishlist.', isSaved ? 'info' : 'success');
  };

  const trackProductView: StoreContextValue['trackProductView'] = useCallback((productId) => {
    setState((prev) => ({
      ...prev,
      recentlyViewed: [productId, ...prev.recentlyViewed.filter((id) => id !== productId)].slice(0, 12),
    }));
  }, []);

  const toggleFollowSeller: StoreContextValue['toggleFollowSeller'] = (sellerId) => {
    const following = state.followedSellers.includes(sellerId);
    setState((prev) => ({
      ...prev,
      followedSellers: following
        ? prev.followedSellers.filter((id) => id !== sellerId)
        : [...prev.followedSellers, sellerId],
      sellers: prev.sellers.map((s) =>
        s.id === sellerId ? { ...s, followers: Math.max(0, s.followers + (following ? -1 : 1)) } : s
      ),
    }));
    showToast(following ? 'Unfollowed boutique.' : 'Following boutique!', following ? 'info' : 'success');
  };

  // Coupons
  const validateCoupon: StoreContextValue['validateCoupon'] = (code, subtotal) => {
    const clean = code.trim().toUpperCase();
    const coupon = state.coupons.find((c) => c.code.toUpperCase() === clean);
    if (!coupon || !coupon.isActive) {
      return { ok: false, discount: 0, error: 'Invalid or inactive coupon code.' };
    }
    if (new Date(coupon.expiresAt) < new Date()) {
      return { ok: false, discount: 0, error: 'This coupon has expired.' };
    }
    if (coupon.usedCount >= coupon.usageLimit) {
      return { ok: false, discount: 0, error: 'Coupon usage limit reached.' };
    }
    if (subtotal < coupon.minOrder) {
      return {
        ok: false,
        discount: 0,
        error: `Minimum order of ৳${coupon.minOrder.toLocaleString()} required for ${coupon.code}.`,
      };
    }
    const discount =
      coupon.type === 'percentage' ? Math.round((subtotal * coupon.value) / 100) : Math.min(subtotal, coupon.value);
    return { ok: true, discount, coupon };
  };

  const addCoupon: StoreContextValue['addCoupon'] = (coupon) => {
    setState((prev) => ({
      ...prev,
      coupons: [{ ...coupon, code: coupon.code.toUpperCase().trim(), id: generateId('coup'), usedCount: 0 }, ...prev.coupons],
    }));
    showToast(`Coupon ${coupon.code.toUpperCase()} created.`);
  };

  const toggleCouponActive: StoreContextValue['toggleCouponActive'] = (couponId) => {
    setState((prev) => ({
      ...prev,
      coupons: prev.coupons.map((c) => (c.id === couponId ? { ...c, isActive: !c.isActive } : c)),
    }));
  };

  const deleteCoupon: StoreContextValue['deleteCoupon'] = (couponId) => {
    setState((prev) => ({ ...prev, coupons: prev.coupons.filter((c) => c.id !== couponId) }));
    showToast('Coupon deleted.', 'info');
  };

  // Orders
  const placeOrder: StoreContextValue['placeOrder'] = ({
    shippingAddress,
    deliveryMethod,
    paymentMethod,
    couponCode,
    customerName,
    customerEmail,
    customerPhone,
  }) => {
    const orderItems = state.cart
      .map((ci) => {
        const product = state.products.find((p) => p.id === ci.productId);
        if (!product) return null;
        const seller = state.sellers.find((s) => s.id === product.sellerId);
        const unitPrice = getEffectivePrice(product.price, product.discountPrice);
        const lineTotal = unitPrice * ci.quantity;
        const commissionRate = seller?.commissionRate ?? 12;
        const commissionAmount = Math.round((lineTotal * commissionRate) / 100);
        return {
          productId: product.id,
          productName: product.name,
          productSlug: product.slug,
          productImage: product.images[0],
          sellerId: product.sellerId,
          sellerName: seller?.name || 'Sprinkle Boutique',
          size: ci.size,
          color: ci.color,
          quantity: ci.quantity,
          unitPrice,
          commissionRate,
          commissionAmount,
          sellerEarning: lineTotal - commissionAmount,
        };
      })
      .filter((x): x is NonNullable<typeof x> => x !== null);

    const subtotal = orderItems.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
    const couponCheck = couponCode ? validateCoupon(couponCode, subtotal) : { ok: false, discount: 0 };
    const discount = couponCheck.ok ? couponCheck.discount : 0;

    const isDhaka = shippingAddress.city.toLowerCase().includes('dhaka');
    let deliveryCharge =
      subtotal >= state.siteSettings.freeDeliveryThreshold && deliveryMethod === 'standard'
        ? 0
        : isDhaka
          ? state.siteSettings.defaultDeliveryDhaka
          : state.siteSettings.defaultDeliveryOutside;
    if (deliveryMethod === 'express') deliveryCharge = 150;
    if (deliveryMethod === 'same-day') deliveryCharge = 250;

    const total = Math.max(0, subtotal - discount + deliveryCharge);
    const orderNumber = `SS-2026-${Math.floor(1000 + Math.random() * 9000)}`;
    const now = new Date().toISOString();

    const newOrder: Order = {
      id: generateId('ord'),
      orderNumber,
      customerId: currentUser?.id || 'guest',
      customerName,
      customerEmail,
      customerPhone,
      shippingAddress,
      deliveryMethod,
      paymentMethod,
      paymentStatus: paymentMethod === 'Cash on Delivery' ? 'Pending' : 'Paid',
      items: orderItems,
      subtotal,
      discount,
      couponCode: couponCheck.ok ? couponCode?.toUpperCase() : undefined,
      deliveryCharge,
      total,
      status: 'Placed',
      createdAt: now,
      timeline: [
        {
          status: 'Placed',
          timestamp: now,
          note: `Order placed via ${paymentMethod}. Thank you for shopping with Sprinkle Society.`,
        },
      ],
    };

    const earnedPoints = Math.floor(total / 25);
    const involvedSellers = Array.from(new Set(orderItems.map((i) => i.sellerId)));

    setState((prev) => ({
      ...prev,
      orders: [newOrder, ...prev.orders],
      cart: [],
      products: prev.products.map((prod) => {
        const bought = orderItems.filter((oi) => oi.productId === prod.id);
        if (!bought.length) return prod;
        const updatedVariants = prod.variants.map((v) => {
          const match = bought.find((b) => b.size === v.size && b.color === v.color);
          return match ? { ...v, stock: Math.max(0, v.stock - match.quantity) } : v;
        });
        const boughtQty = bought.reduce((s, b) => s + b.quantity, 0);
        return {
          ...prod,
          variants: updatedVariants,
          stock: updatedVariants.reduce((s, v) => s + v.stock, 0),
          soldCount: prod.soldCount + boughtQty,
        };
      }),
      coupons: couponCheck.ok
        ? prev.coupons.map((c) =>
            c.code.toUpperCase() === couponCode?.toUpperCase() ? { ...c, usedCount: c.usedCount + 1 } : c
          )
        : prev.coupons,
      users: currentUser
        ? prev.users.map((u) => (u.id === currentUser.id ? { ...u, rewardPoints: u.rewardPoints + earnedPoints } : u))
        : prev.users,
      notifications: [
        {
          id: generateId('notif'),
          userId: currentUser?.id,
          role: 'customer',
          title: `Order ${orderNumber} Placed`,
          message: `Your order of ৳${total.toLocaleString()} has been received.`,
          createdAt: now,
          isRead: false,
          link: `/track-order?order=${orderNumber}`,
        },
        ...involvedSellers.map((sid) => {
          const sellerOwner = prev.sellers.find((s) => s.id === sid)?.ownerUserId;
          return {
            id: generateId('notif'),
            userId: sellerOwner,
            role: 'seller' as const,
            title: `New Order ${orderNumber}`,
            message: `${customerName} placed an order containing your boutique items.`,
            createdAt: now,
            isRead: false,
            link: '/seller?tab=orders',
          };
        }),
        ...prev.notifications,
      ],
    }));

    showToast(`Order ${orderNumber} confirmed!`);
    return newOrder;
  };

  const updateOrderStatus: StoreContextValue['updateOrderStatus'] = (orderId, status, note) => {
    const now = new Date().toISOString();
    const target = state.orders.find((o) => o.id === orderId);
    setState((prev) => ({
      ...prev,
      orders: prev.orders.map((o) => {
        if (o.id !== orderId) return o;
        return {
          ...o,
          status,
          paymentStatus: status === 'Refunded' ? 'Refunded' : status === 'Delivered' ? 'Paid' : o.paymentStatus,
          timeline: [
            ...o.timeline,
            {
              status,
              timestamp: now,
              note: note || `Order status updated to ${status}.`,
            },
          ],
        };
      }),
    }));
    if (target) {
      pushNotification({
        userId: target.customerId,
        role: 'customer',
        title: `Order ${target.orderNumber}: ${status}`,
        message: note || `Your order is now marked as ${status}.`,
        link: `/track-order?order=${target.orderNumber}`,
      });
    }
    showToast(`Order updated to ${status}.`);
  };

  const requestOrderReturn: StoreContextValue['requestOrderReturn'] = (orderId, reason) => {
    const now = new Date().toISOString();
    setState((prev) => ({
      ...prev,
      orders: prev.orders.map((o) =>
        o.id === orderId
          ? {
              ...o,
              status: 'Return Requested',
              returnReason: reason,
              timeline: [...o.timeline, { status: 'Return Requested', timestamp: now, note: `Return requested: ${reason}` }],
            }
          : o
      ),
    }));
    showToast('Return request submitted. Our concierge will contact you within 24 hours.', 'info');
  };

  // Reviews (verified purchasers only!)
  const canUserReviewProduct: StoreContextValue['canUserReviewProduct'] = (productId) => {
    if (!currentUser || currentUser.role !== 'customer') return false;
    return state.orders.some(
      (o) =>
        o.customerId === currentUser.id &&
        o.status !== 'Cancelled' &&
        o.items.some((i) => i.productId === productId)
    );
  };

  const addReview: StoreContextValue['addReview'] = ({ productId, rating, title, comment }) => {
    if (!currentUser) return { ok: false, error: 'Please sign in to submit a review.' };
    if (!canUserReviewProduct(productId)) {
      return { ok: false, error: 'Only verified buyers who purchased this piece can leave a review.' };
    }
    const newRev: Review = {
      id: generateId('rev'),
      productId,
      userId: currentUser.id,
      userName: currentUser.name,
      rating,
      title: title.trim(),
      comment: comment.trim(),
      createdAt: new Date().toISOString().slice(0, 10),
      verifiedPurchase: true,
      status: 'approved',
    };
    setState((prev) => {
      const nextReviews = [newRev, ...prev.reviews];
      const prodReviews = nextReviews.filter((r) => r.productId === productId && r.status === 'approved');
      const avg = Number((prodReviews.reduce((s, r) => s + r.rating, 0) / prodReviews.length).toFixed(1));
      return {
        ...prev,
        reviews: nextReviews,
        products: prev.products.map((p) =>
          p.id === productId ? { ...p, rating: avg, reviewCount: Math.max(p.reviewCount + 1, prodReviews.length) } : p
        ),
      };
    });
    showToast('Thank you for sharing your review!');
    return { ok: true };
  };

  const editReview: StoreContextValue['editReview'] = (reviewId, data) => {
    setState((prev) => ({
      ...prev,
      reviews: prev.reviews.map((r) => (r.id === reviewId ? { ...r, ...data } : r)),
    }));
    showToast('Review updated.');
  };

  const replyToReview: StoreContextValue['replyToReview'] = (reviewId, reply) => {
    setState((prev) => ({
      ...prev,
      reviews: prev.reviews.map((r) =>
        r.id === reviewId ? { ...r, sellerReply: reply, sellerReplyAt: new Date().toISOString().slice(0, 10) } : r
      ),
    }));
    showToast('Reply published to review.');
  };

  const toggleReviewVisibility: StoreContextValue['toggleReviewVisibility'] = (reviewId) => {
    setState((prev) => ({
      ...prev,
      reviews: prev.reviews.map((r) =>
        r.id === reviewId ? { ...r, status: r.status === 'approved' ? 'hidden' : 'approved' } : r
      ),
    }));
    showToast('Review moderation status updated.', 'info');
  };

  // Product Management
  const addProduct: StoreContextValue['addProduct'] = (data) => {
    const newProd: Product = {
      ...data,
      id: generateId('prod'),
      slug: `${slugify(data.name)}-${Math.random().toString(36).slice(2, 5)}`,
      createdAt: new Date().toISOString().slice(0, 10),
      rating: 0,
      reviewCount: 0,
      soldCount: 0,
    };
    setState((prev) => ({ ...prev, products: [newProd, ...prev.products] }));
    if (newProd.approvalStatus === 'pending') {
      pushNotification({
        role: 'admin',
        title: 'New Seller Product Submitted',
        message: `"${newProd.name}" is awaiting catalogue approval.`,
        link: '/admin?tab=products',
      });
    }
    showToast(`Product "${newProd.name}" created.`);
    return newProd;
  };

  const updateProduct: StoreContextValue['updateProduct'] = (productId, patch) => {
    setState((prev) => ({
      ...prev,
      products: prev.products.map((p) => (p.id === productId ? { ...p, ...patch } : p)),
    }));
    showToast('Product updated.');
  };

  const deleteProduct: StoreContextValue['deleteProduct'] = (productId) => {
    setState((prev) => ({ ...prev, products: prev.products.filter((p) => p.id !== productId) }));
    showToast('Product deleted.', 'info');
  };

  const duplicateProduct: StoreContextValue['duplicateProduct'] = (productId) => {
    const orig = state.products.find((p) => p.id === productId);
    if (!orig) return;
    const copy: Product = {
      ...orig,
      id: generateId('prod'),
      slug: `${orig.slug}-copy-${Math.random().toString(36).slice(2, 4)}`,
      name: `${orig.name} (Copy)`,
      createdAt: new Date().toISOString().slice(0, 10),
      soldCount: 0,
    };
    setState((prev) => ({ ...prev, products: [copy, ...prev.products] }));
    showToast('Product duplicated.');
  };

  const toggleProductActive: StoreContextValue['toggleProductActive'] = (productId) => {
    setState((prev) => ({
      ...prev,
      products: prev.products.map((p) => (p.id === productId ? { ...p, isActive: !p.isActive } : p)),
    }));
  };

  const setProductApproval: StoreContextValue['setProductApproval'] = (productId, status) => {
    const prod = state.products.find((p) => p.id === productId);
    setState((prev) => ({
      ...prev,
      products: prev.products.map((p) => (p.id === productId ? { ...p, approvalStatus: status } : p)),
    }));
    if (prod) {
      const ownerId = state.sellers.find((s) => s.id === prod.sellerId)?.ownerUserId;
      pushNotification({
        userId: ownerId,
        role: 'seller',
        title: `Product ${status === 'approved' ? 'Approved' : 'Rejected'}`,
        message: `"${prod.name}" has been ${status} by Sprinkle Society curation.`,
        link: '/seller?tab=products',
      });
    }
    showToast(`Product marked as ${status}.`);
  };

  const toggleProductFeatured: StoreContextValue['toggleProductFeatured'] = (productId) => {
    setState((prev) => ({
      ...prev,
      products: prev.products.map((p) => (p.id === productId ? { ...p, isFeatured: !p.isFeatured } : p)),
    }));
  };

  // Seller Management & Payouts
  const updateSellerSettings: StoreContextValue['updateSellerSettings'] = (sellerId, patch) => {
    setState((prev) => ({
      ...prev,
      sellers: prev.sellers.map((s) => (s.id === sellerId ? { ...s, ...patch } : s)),
    }));
    showToast('Store settings updated.');
  };

  const setSellerStatus: StoreContextValue['setSellerStatus'] = (sellerId, status) => {
    const seller = state.sellers.find((s) => s.id === sellerId);
    setState((prev) => ({
      ...prev,
      sellers: prev.sellers.map((s) =>
        s.id === sellerId ? { ...s, status, verified: status === 'approved' } : s
      ),
    }));
    if (seller) {
      pushNotification({
        userId: seller.ownerUserId,
        role: 'seller',
        title: `Boutique Status: ${status.toUpperCase()}`,
        message:
          status === 'approved'
            ? `Congratulations! ${seller.name} is now live on Sprinkle Society.`
            : `Your boutique status has been updated to ${status}.`,
        link: '/seller',
      });
    }
    showToast(`Seller status updated to ${status}.`);
  };

  const setSellerCommission: StoreContextValue['setSellerCommission'] = (sellerId, rate) => {
    setState((prev) => ({
      ...prev,
      sellers: prev.sellers.map((s) => (s.id === sellerId ? { ...s, commissionRate: rate } : s)),
    }));
    showToast(`Commission updated to ${rate}%.`);
  };

  const requestPayout: StoreContextValue['requestPayout'] = (sellerId, amount) => {
    const seller = state.sellers.find((s) => s.id === sellerId);
    if (!seller) return { ok: false, error: 'Seller not found.' };
    if (amount < 500) return { ok: false, error: 'Minimum payout request is ৳500.' };
    const req: PayoutRequest = {
      id: generateId('pay'),
      sellerId,
      sellerName: seller.name,
      amount,
      method: seller.payoutMethod.type + (seller.payoutMethod.bankName ? ` (${seller.payoutMethod.bankName})` : ''),
      accountNumber: seller.payoutMethod.accountNumber,
      status: 'Pending',
      requestedAt: new Date().toISOString().slice(0, 10),
    };
    setState((prev) => ({ ...prev, payouts: [req, ...prev.payouts] }));
    pushNotification({
      role: 'admin',
      title: 'Payout Request Submitted',
      message: `${seller.name} requested a payout of ৳${amount.toLocaleString()}.`,
      link: '/admin?tab=payments',
    });
    showToast(`Payout request for ৳${amount.toLocaleString()} submitted.`);
    return { ok: true };
  };

  const updatePayoutStatus: StoreContextValue['updatePayoutStatus'] = (payoutId, status) => {
    const payout = state.payouts.find((p) => p.id === payoutId);
    setState((prev) => ({
      ...prev,
      payouts: prev.payouts.map((p) =>
        p.id === payoutId ? { ...p, status, processedAt: new Date().toISOString().slice(0, 10) } : p
      ),
    }));
    if (payout) {
      const ownerId = state.sellers.find((s) => s.id === payout.sellerId)?.ownerUserId;
      pushNotification({
        userId: ownerId,
        role: 'seller',
        title: `Payout ${status}`,
        message: `Your payout request of ৳${payout.amount.toLocaleString()} is now ${status}.`,
        link: '/seller?tab=earnings',
      });
    }
    showToast(`Payout marked as ${status}.`);
  };

  // Admin Customers, Categories, Content, Settings
  const toggleBlockCustomer: StoreContextValue['toggleBlockCustomer'] = (userId) => {
    setState((prev) => ({
      ...prev,
      users: prev.users.map((u) => (u.id === userId ? { ...u, isBlocked: !u.isBlocked } : u)),
    }));
    showToast('Customer access status updated.', 'info');
  };

  const addCategory: StoreContextValue['addCategory'] = (cat) => {
    const newCat: Category = {
      ...cat,
      id: generateId('cat'),
      slug: slugify(cat.name),
      subCategories: [],
    };
    setState((prev) => ({ ...prev, categories: [...prev.categories, newCat] }));
    showToast(`Category "${cat.name}" added.`);
  };

  const deleteCategory: StoreContextValue['deleteCategory'] = (categoryId) => {
    setState((prev) => ({ ...prev, categories: prev.categories.filter((c) => c.id !== categoryId) }));
    showToast('Category removed.', 'info');
  };

  const addSubCategory: StoreContextValue['addSubCategory'] = (categoryId, name) => {
    setState((prev) => ({
      ...prev,
      categories: prev.categories.map((c) =>
        c.id === categoryId
          ? { ...c, subCategories: [...c.subCategories, { id: generateId('sub'), name: name.trim(), slug: slugify(name) }] }
          : c
      ),
    }));
    showToast(`Sub-category "${name}" added.`);
  };

  const deleteSubCategory: StoreContextValue['deleteSubCategory'] = (categoryId, subId) => {
    setState((prev) => ({
      ...prev,
      categories: prev.categories.map((c) =>
        c.id === categoryId ? { ...c, subCategories: c.subCategories.filter((s) => s.id !== subId) } : c
      ),
    }));
  };

  const updateBanners: StoreContextValue['updateBanners'] = (banners) => {
    setState((prev) => ({ ...prev, banners }));
    showToast('Homepage banners saved.');
  };

  const addBlogPost: StoreContextValue['addBlogPost'] = (post) => {
    const newPost: BlogPost = {
      ...post,
      id: generateId('blog'),
      slug: slugify(post.title),
      publishedAt: new Date().toISOString().slice(0, 10),
    };
    setState((prev) => ({ ...prev, blogPosts: [newPost, ...prev.blogPosts] }));
    showToast('Journal article published.');
  };

  const deleteBlogPost: StoreContextValue['deleteBlogPost'] = (postId) => {
    setState((prev) => ({ ...prev, blogPosts: prev.blogPosts.filter((b) => b.id !== postId) }));
    showToast('Article deleted.', 'info');
  };

  const addFaq: StoreContextValue['addFaq'] = (faq) => {
    setState((prev) => ({ ...prev, faqs: [...prev.faqs, { ...faq, id: generateId('faq') }] }));
    showToast('FAQ added.');
  };

  const deleteFaq: StoreContextValue['deleteFaq'] = (faqId) => {
    setState((prev) => ({ ...prev, faqs: prev.faqs.filter((f) => f.id !== faqId) }));
  };

  const updateSiteSettings: StoreContextValue['updateSiteSettings'] = (patch) => {
    setState((prev) => ({ ...prev, siteSettings: { ...prev.siteSettings, ...patch } }));
    showToast('Site settings saved.');
  };

  const markNotificationRead = (id: string) => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => (n.id === id ? { ...n, isRead: true } : n)),
    }));
  };

  const markAllNotificationsRead = () => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => ({ ...n, isRead: true })),
    }));
  };

  const subscribeNewsletter: StoreContextValue['subscribeNewsletter'] = (email) => {
    const clean = email.trim().toLowerCase();
    if (!clean || !clean.includes('@')) {
      return { ok: false, message: 'Please enter a valid email address.' };
    }
    if (state.newsletterSubscribers.includes(clean)) {
      return { ok: true, message: 'You are already subscribed! Remember code WELCOME15 gives you 15% off.' };
    }
    setState((prev) => ({
      ...prev,
      newsletterSubscribers: [...prev.newsletterSubscribers, clean],
    }));
    showToast('Subscribed! Welcome code: WELCOME15 (15% off)');
    return { ok: true, message: 'Welcome to the Society! Use code WELCOME15 at checkout for 15% off.' };
  };

  return (
    <StoreContext.Provider
      value={{
        ...state,
        currentUser,
        currentSeller,
        toasts,
        showToast,
        dismissToast,
        login,
        logout,
        registerCustomer,
        registerSeller,
        resetPasswordByEmail,
        changeCurrentUserPassword,
        updateCurrentUserProfile,
        addAddress,
        updateAddress,
        deleteAddress,
        addToCart,
        updateCartQty,
        removeFromCart,
        clearCart,
        toggleWishlist,
        trackProductView,
        toggleFollowSeller,
        validateCoupon,
        addCoupon,
        toggleCouponActive,
        deleteCoupon,
        placeOrder,
        updateOrderStatus,
        requestOrderReturn,
        canUserReviewProduct,
        addReview,
        editReview,
        replyToReview,
        toggleReviewVisibility,
        addProduct,
        updateProduct,
        deleteProduct,
        duplicateProduct,
        toggleProductActive,
        setProductApproval,
        toggleProductFeatured,
        updateSellerSettings,
        setSellerStatus,
        setSellerCommission,
        requestPayout,
        updatePayoutStatus,
        toggleBlockCustomer,
        addCategory,
        deleteCategory,
        addSubCategory,
        deleteSubCategory,
        updateBanners,
        addBlogPost,
        deleteBlogPost,
        addFaq,
        deleteFaq,
        updateSiteSettings,
        markNotificationRead,
        markAllNotificationsRead,
        subscribeNewsletter,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
};

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}
