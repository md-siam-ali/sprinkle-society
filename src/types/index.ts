export type UserRole = 'customer' | 'seller' | 'admin';

export interface Address {
  id: string;
  label: string;
  recipientName: string;
  phone: string;
  street: string;
  area: string;
  city: string;
  postalCode: string;
  isDefault?: boolean;
}

export interface User {
  id: string;
  role: UserRole;
  name: string;
  email: string;
  phone: string;
  password: string; // Stored for demo auth
  avatar?: string;
  joinedAt: string;
  rewardPoints: number;
  isBlocked?: boolean;
  addresses: Address[];
  sellerId?: string;
}

export type SellerStatus = 'approved' | 'pending' | 'suspended' | 'rejected';

export interface SellerStore {
  id: string;
  slug: string;
  ownerUserId: string;
  name: string;
  ownerName: string;
  email: string;
  phone: string;
  address: string;
  tradeLicense?: string;
  logoText: string;
  bannerImage: string;
  description: string;
  rating: number;
  reviewCount: number;
  followers: number;
  status: SellerStatus;
  commissionRate: number; // percentage e.g. 12
  deliveryCharge: number; // in BDT
  returnPolicy: string;
  vacationMode: boolean;
  joinedAt: string;
  payoutMethod: {
    type: 'bKash' | 'Nagad' | 'Bank Transfer';
    accountName: string;
    accountNumber: string;
    bankName?: string;
  };
  verified?: boolean;
}

export interface SubCategory {
  id: string;
  name: string;
  slug: string;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string;
  bannerImage: string;
  thumbnailImage: string;
  subCategories: SubCategory[];
}

export interface CuratedCollection {
  id: string;
  name: string;
  slug: string;
  subtitle: string;
  description: string;
  bannerImage: string;
  tag: string;
}

export interface ProductVariant {
  size: string;
  color: string;
  colorHex: string;
  stock: number;
}

export type ProductApprovalStatus = 'approved' | 'pending' | 'rejected';

export interface Product {
  id: string;
  slug: string;
  name: string;
  categorySlug: string;
  subCategorySlug: string;
  collections: string[];
  sellerId: string;
  price: number;
  discountPrice?: number;
  images: string[];
  sizes: string[];
  colors: { name: string; hex: string }[];
  variants: ProductVariant[];
  stock: number;
  rating: number;
  reviewCount: number;
  description: string;
  fabric: string;
  careInstructions: string;
  deliveryInfo: string;
  isActive: boolean;
  isFeatured?: boolean;
  isFlashSale?: boolean;
  approvalStatus: ProductApprovalStatus;
  createdAt: string;
  soldCount: number;
}

export interface Review {
  id: string;
  productId: string;
  userId: string;
  userName: string;
  rating: number;
  title: string;
  comment: string;
  createdAt: string;
  verifiedPurchase: boolean;
  status: 'approved' | 'hidden';
  sellerReply?: string;
  sellerReplyAt?: string;
}

export interface CartItem {
  id: string; // productId::size::color
  productId: string;
  size: string;
  color: string;
  quantity: number;
}

export type OrderStatus =
  | 'Placed'
  | 'Confirmed'
  | 'Shipped'
  | 'Out for Delivery'
  | 'Delivered'
  | 'Cancelled'
  | 'Return Requested'
  | 'Refunded';

export interface OrderItem {
  productId: string;
  productName: string;
  productSlug: string;
  productImage: string;
  sellerId: string;
  sellerName: string;
  size: string;
  color: string;
  quantity: number;
  unitPrice: number;
  commissionRate: number;
  commissionAmount: number;
  sellerEarning: number;
}

export interface OrderTimelineEvent {
  status: OrderStatus;
  timestamp: string;
  note: string;
}

export interface Order {
  id: string;
  orderNumber: string;
  customerId: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  shippingAddress: Address;
  deliveryMethod: 'standard' | 'express' | 'same-day';
  paymentMethod: 'Cash on Delivery' | 'bKash' | 'Nagad' | 'Card';
  paymentStatus: 'Paid' | 'Pending' | 'Refunded';
  items: OrderItem[];
  subtotal: number;
  discount: number;
  couponCode?: string;
  deliveryCharge: number;
  total: number;
  status: OrderStatus;
  timeline: OrderTimelineEvent[];
  createdAt: string;
  returnReason?: string;
}

export interface Coupon {
  id: string;
  code: string;
  description: string;
  type: 'percentage' | 'fixed';
  value: number;
  minOrder: number;
  expiresAt: string;
  usageLimit: number;
  usedCount: number;
  sellerId?: string; // undefined = site-wide
  isActive: boolean;
}

export interface PayoutRequest {
  id: string;
  sellerId: string;
  sellerName: string;
  amount: number;
  method: string;
  accountNumber: string;
  status: 'Pending' | 'Approved' | 'Paid' | 'Rejected';
  requestedAt: string;
  processedAt?: string;
}

export interface NotificationItem {
  id: string;
  userId?: string;
  role?: UserRole;
  title: string;
  message: string;
  createdAt: string;
  isRead: boolean;
  link?: string;
}

export interface BlogPost {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  category: string;
  author: string;
  readTime: string;
  publishedAt: string;
  coverImage: string;
  content: string[];
}

export interface FAQItem {
  id: string;
  category: 'Orders' | 'Delivery' | 'Returns' | 'Payments' | 'Selling';
  question: string;
  answer: string;
}

export interface HomepageBanner {
  id: string;
  eyebrow: string;
  title: string;
  subtitle: string;
  ctaLabel: string;
  ctaLink: string;
  image: string;
  isActive: boolean;
}

export interface SiteSettings {
  siteName: string;
  tagline: string;
  announcementText: string;
  contactEmail: string;
  contactPhone: string;
  address: string;
  defaultDeliveryDhaka: number;
  defaultDeliveryOutside: number;
  freeDeliveryThreshold: number;
  paymentMethods: {
    cod: boolean;
    bkash: boolean;
    nagad: boolean;
    card: boolean;
  };
  socialLinks: {
    instagram: string;
    facebook: string;
    pinterest: string;
    tiktok: string;
  };
  seoTitle: string;
  seoDescription: string;
}
