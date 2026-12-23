import React from 'react';
import { Link } from 'react-router-dom';
import { Heart, ArrowRight } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { ProductCard } from '../components/ProductCard';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

export const WishlistPage: React.FC = () => {
  const { wishlist, products } = useStore();
  useDocumentTitle('Wishlist');

  const savedProducts = wishlist
    .map((id) => products.find((p) => p.id === id))
    .filter((p): p is NonNullable<typeof p> => Boolean(p));

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
      <div className="border-b border-[#F1E3E6] pb-6 mb-10 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="editorial-label text-[#B76E79]">Saved Pieces</p>
          <h1 className="font-serif text-3xl sm:text-4xl text-[#1A1A1A] mt-1.5">
            Your Wishlist ({savedProducts.length})
          </h1>
        </div>
        <Link to="/shop" className="text-xs uppercase tracking-[0.16em] text-[#B76E79] hover:underline inline-flex items-center gap-1.5">
          Continue Exploring <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      {savedProducts.length === 0 ? (
        <div className="bg-[#FFF8F9] border border-[#F1E3E6] rounded-[8px] p-14 text-center max-w-xl mx-auto">
          <div className="w-14 h-14 rounded-full bg-white border border-[#F1E3E6] flex items-center justify-center mx-auto text-[#B76E79]">
            <Heart className="w-6 h-6" />
          </div>
          <h2 className="font-serif text-2xl text-[#1A1A1A] mt-5">Your wishlist is currently empty</h2>
          <p className="text-sm text-[#6B6B6B] mt-2">
            Tap the heart on any dress, Jamdani saree, handbag, or beauty ritual to curate your personal edit here.
          </p>
          <Link to="/shop" className="mt-7 inline-block btn-primary px-7 py-3 text-xs uppercase tracking-[0.16em]">
            Explore Collections
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-x-5 gap-y-10">
          {savedProducts.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      )}
    </div>
  );
};
