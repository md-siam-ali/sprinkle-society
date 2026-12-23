import React, { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { CheckCircle2, MapPin, Star, Users, RefreshCw, Truck } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { ProductCard } from '../components/ProductCard';
import { EditorialImage } from '../components/EditorialImage';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { formatBDT, formatDate } from '../utils/format';

export const SellerStorePage: React.FC = () => {
  const { slug } = useParams();
  const { sellers, products, reviews, followedSellers, toggleFollowSeller } = useStore();
  const [tab, setTab] = useState<'products' | 'reviews' | 'about'>('products');

  const seller = sellers.find((s) => s.slug === slug);
  useDocumentTitle(seller ? seller.name : 'Boutique Not Found', seller?.description);

  if (!seller) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-24 text-center">
        <h1 className="font-serif text-3xl text-[#1A1A1A]">Boutique not found</h1>
        <Link to="/shop" className="mt-6 inline-block btn-primary px-6 py-3 text-xs uppercase tracking-[0.16em]">
          Explore All Boutiques
        </Link>
      </div>
    );
  }

  const sellerProducts = products.filter(
    (p) => p.sellerId === seller.id && p.isActive && p.approvalStatus === 'approved'
  );
  const sellerProductIds = new Set(sellerProducts.map((p) => p.id));
  const sellerReviews = reviews.filter((r) => sellerProductIds.has(r.productId) && r.status === 'approved');
  const isFollowing = followedSellers.includes(seller.id);

  return (
    <div>
      {/* Boutique Banner */}
      <section className="relative h-64 sm:h-80 overflow-hidden bg-[#FFF8F9] border-b border-[#F1E3E6]">
        <EditorialImage src={seller.bannerImage} alt={seller.name} className="w-full h-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/30 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-7 flex flex-col sm:flex-row sm:items-end justify-between gap-4 text-white">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-white border-2 border-[#F1E3E6] text-[#B76E79] font-serif text-2xl flex items-center justify-center shrink-0">
              {seller.logoText}
            </div>
            <div>
              <h1 className="font-serif text-2xl sm:text-4xl inline-flex items-center gap-2">
                {seller.name}
                {seller.verified && <CheckCircle2 className="w-5 h-5 text-[#F1E3E6]" />}
              </h1>
              <div className="flex flex-wrap items-center gap-4 text-xs text-white/90 mt-1.5">
                <span className="inline-flex items-center gap-1">
                  <Star className="w-3.5 h-3.5 fill-white" /> {seller.rating.toFixed(1)} ({seller.reviewCount} reviews)
                </span>
                <span className="inline-flex items-center gap-1">
                  <Users className="w-3.5 h-3.5" /> {seller.followers.toLocaleString()} followers
                </span>
                <span className="inline-flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5" /> {seller.address.split(',').slice(-2).join(',')}
                </span>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => toggleFollowSeller(seller.id)}
            className={`px-6 py-2.5 rounded-[8px] text-xs uppercase tracking-[0.16em] font-medium transition-colors ${
              isFollowing
                ? 'bg-white text-[#B76E79]'
                : 'bg-[#B76E79] text-white hover:bg-[#9B5862]'
            }`}
          >
            {isFollowing ? 'Following Boutique ✓' : '+ Follow Store'}
          </button>
        </div>
      </section>

      {seller.vacationMode && (
        <div className="bg-[#FFF8F9] border-b border-[#F1E3E6] py-3 text-center text-xs text-[#B76E79]">
          This boutique is currently in Vacation Mode — dispatch may take 2–3 additional days.
        </div>
      )}

      {/* Navigation Tabs */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
        <div className="flex gap-8 border-b border-[#F1E3E6]">
          {[
            { id: 'products', label: `Collection (${sellerProducts.length})` },
            { id: 'reviews', label: `Store Reviews (${sellerReviews.length})` },
            { id: 'about', label: 'About & Policies' },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id as typeof tab)}
              className={`pb-3.5 text-xs uppercase tracking-[0.16em] border-b-2 transition-colors ${
                tab === t.id ? 'border-[#B76E79] text-[#B76E79] font-medium' : 'border-transparent text-[#6B6B6B]'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="py-10">
          {tab === 'products' && (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-x-5 gap-y-10">
              {sellerProducts.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          )}

          {tab === 'reviews' && (
            <div className="max-w-3xl space-y-4">
              {sellerReviews.length === 0 ? (
                <p className="text-sm text-[#6B6B6B]">No reviews published for this boutique yet.</p>
              ) : (
                sellerReviews.map((r) => (
                  <div key={r.id} className="bg-white border border-[#F1E3E6] rounded-[8px] p-5">
                    <div className="flex items-center justify-between text-xs">
                      <div className="flex gap-0.5 text-[#B76E79]">
                        {Array.from({ length: r.rating }).map((_, i) => (
                          <Star key={i} className="w-3.5 h-3.5 fill-[#B76E79]" />
                        ))}
                      </div>
                      <span className="text-[#6B6B6B]">{formatDate(r.createdAt)}</span>
                    </div>
                    <h4 className="font-serif text-base text-[#1A1A1A] mt-2">{r.title}</h4>
                    <p className="text-sm text-[#6B6B6B] mt-1">{r.comment}</p>
                    <p className="text-xs text-[#1A1A1A] mt-2 font-medium">{r.userName}</p>
                  </div>
                ))
              )}
            </div>
          )}

          {tab === 'about' && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="md:col-span-2 bg-[#FFF8F9] border border-[#F1E3E6] rounded-[8px] p-6">
                <h2 className="font-serif text-2xl text-[#1A1A1A]">Our Story</h2>
                <p className="text-sm text-[#6B6B6B] mt-3 leading-relaxed">{seller.description}</p>
                <p className="text-xs text-[#6B6B6B] mt-4">
                  Founder: <strong className="text-[#1A1A1A]">{seller.ownerName}</strong> · Joined Sprinkle Society on{' '}
                  {formatDate(seller.joinedAt)}
                </p>
              </div>
              <div className="bg-white border border-[#F1E3E6] rounded-[8px] p-6 space-y-4 text-xs text-[#6B6B6B]">
                <div className="flex items-start gap-2.5">
                  <Truck className="w-4 h-4 text-[#B76E79] shrink-0 mt-0.5" />
                  <div>
                    <p className="font-medium text-[#1A1A1A]">Standard Shipping</p>
                    <p className="mt-0.5">Starts at {formatBDT(seller.deliveryCharge)} inside Dhaka.</p>
                  </div>
                </div>
                <div className="flex items-start gap-2.5">
                  <RefreshCw className="w-4 h-4 text-[#B76E79] shrink-0 mt-0.5" />
                  <div>
                    <p className="font-medium text-[#1A1A1A]">Return Policy</p>
                    <p className="mt-0.5">{seller.returnPolicy}</p>
                  </div>
                </div>
                <div className="flex items-start gap-2.5">
                  <MapPin className="w-4 h-4 text-[#B76E79] shrink-0 mt-0.5" />
                  <div>
                    <p className="font-medium text-[#1A1A1A]">Atelier Location</p>
                    <p className="mt-0.5">{seller.address}</p>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
