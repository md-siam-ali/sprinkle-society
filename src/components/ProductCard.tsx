import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Eye, Heart, ShoppingBag, Star } from 'lucide-react';
import { Product } from '../types';
import { useStore } from '../context/StoreContext';
import { useUI } from '../context/UIContext';
import { formatBDT, getDiscountPercent, getEffectivePrice } from '../utils/format';
import { EditorialImage } from './EditorialImage';

interface ProductCardProps {
  product: Product;
  layout?: 'grid' | 'list';
}

export const ProductCard: React.FC<ProductCardProps> = ({ product, layout = 'grid' }) => {
  const { wishlist, toggleWishlist, addToCart, categories, sellers } = useStore();
  const { openQuickView, openMiniCart } = useUI();
  const isWishlisted = wishlist.includes(product.id);
  const discountPct = getDiscountPercent(product.price, product.discountPrice);
  const effectivePrice = getEffectivePrice(product.price, product.discountPrice);
  const category = categories.find((c) => c.slug === product.categorySlug);
  const seller = sellers.find((s) => s.id === product.sellerId);
  const isOutOfStock = product.stock <= 0;

  const handleQuickAdd = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const availableVariant = product.variants.find((v) => v.stock > 0);
    const chosenSize = availableVariant?.size || product.sizes[0] || 'Standard';
    const chosenColor = availableVariant?.color || product.colors[0]?.name || 'Default';
    addToCart(product.id, chosenSize, chosenColor, 1);
    openMiniCart();
  };

  const handleQuickView = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    openQuickView(product);
  };

  const handleWishlist = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    toggleWishlist(product.id);
  };

  if (layout === 'list') {
    return (
      <article className="group flex flex-col sm:flex-row gap-5 bg-white border border-[#F1E3E6] rounded-[8px] p-4 hover:border-[#B76E79]/60 transition-colors">
        <Link
          to={`/product/${product.slug}`}
          className="relative w-full sm:w-44 aspect-[3/4] shrink-0 overflow-hidden rounded-[6px] bg-[#FFF8F9]"
        >
          <EditorialImage
            src={product.images[0]}
            alt={product.name}
            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
          />
          {discountPct > 0 && (
            <span className="absolute top-2.5 left-2.5 bg-[#B76E79] text-white text-[10px] tracking-[0.14em] uppercase px-2 py-0.5 rounded-[4px]">
              -{discountPct}%
            </span>
          )}
        </Link>

        <div className="flex flex-col justify-between flex-1 py-1">
          <div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] uppercase tracking-[0.18em] text-[#B76E79]">
                {category?.name || product.categorySlug}
              </span>
              <button
                type="button"
                onClick={handleWishlist}
                aria-label={isWishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
                className="p-1.5 rounded-full hover:bg-[#FFF8F9] transition-colors"
              >
                <Heart
                  className={`w-4 h-4 ${isWishlisted ? 'fill-[#B76E79] text-[#B76E79]' : 'text-[#6B6B6B]'}`}
                />
              </button>
            </div>
            <Link to={`/product/${product.slug}`} className="block mt-1">
              <h3 className="font-serif text-lg text-[#1A1A1A] group-hover:text-[#B76E79] transition-colors">
                {product.name}
              </h3>
            </Link>
            {seller && (
              <Link to={`/store/${seller.slug}`} className="text-xs text-[#6B6B6B] hover:text-[#B76E79]">
                by {seller.name}
              </Link>
            )}
            <p className="text-sm text-[#6B6B6B] mt-2 line-clamp-2">{product.description}</p>
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
            <div>
              <div className="flex items-baseline gap-2.5">
                <span className="text-base font-medium text-[#1A1A1A]">{formatBDT(effectivePrice)}</span>
                {discountPct > 0 && (
                  <span className="text-xs text-[#6B6B6B] line-through">{formatBDT(product.price)}</span>
                )}
              </div>
              <div className="flex items-center gap-1 mt-1">
                <Star className="w-3.5 h-3.5 fill-[#B76E79] text-[#B76E79]" />
                <span className="text-xs text-[#1A1A1A] font-medium">{product.rating || 'New'}</span>
                <span className="text-xs text-[#6B6B6B]">({product.reviewCount})</span>
              </div>
            </div>

            <button
              type="button"
              disabled={isOutOfStock}
              onClick={handleQuickAdd}
              className="btn-primary px-5 py-2.5 text-xs uppercase tracking-[0.14em] inline-flex items-center gap-2"
            >
              <ShoppingBag className="w-3.5 h-3.5" />
              {isOutOfStock ? 'Out of Stock' : 'Add to Cart'}
            </button>
          </div>
        </div>
      </article>
    );
  }

  return (
    <article className="group flex flex-col bg-white">
      <div className="relative aspect-[3/4] w-full overflow-hidden rounded-[8px] bg-[#FFF8F9] border border-[#F1E3E6]/70">
        <Link to={`/product/${product.slug}`} className="block w-full h-full">
          <EditorialImage
            src={product.images[0]}
            alt={product.name}
            className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
          />
        </Link>

        {/* Badges */}
        <div className="absolute top-3 left-3 flex flex-col gap-1.5 pointer-events-none">
          {discountPct > 0 && (
            <span className="bg-[#B76E79] text-white text-[10px] tracking-[0.14em] uppercase px-2 py-0.5 rounded-[4px] font-medium">
              -{discountPct}%
            </span>
          )}
          {isOutOfStock && (
            <span className="bg-[#1A1A1A] text-white text-[10px] tracking-[0.14em] uppercase px-2 py-0.5 rounded-[4px]">
              Sold Out
            </span>
          )}
        </div>

        {/* Wishlist Heart & Quick View */}
        <div className="absolute top-3 right-3 flex flex-col gap-1.5">
          <motion.button
            type="button"
            whileTap={{ scale: 0.85 }}
            onClick={handleWishlist}
            aria-label={isWishlisted ? 'Remove from wishlist' : 'Save to wishlist'}
            className="w-8 h-8 rounded-full bg-white/95 hover:bg-white border border-[#F1E3E6] flex items-center justify-center transition-colors shadow-xs"
          >
            <Heart
              className={`w-4 h-4 transition-colors ${
                isWishlisted ? 'fill-[#B76E79] text-[#B76E79]' : 'text-[#1A1A1A] hover:text-[#B76E79]'
              }`}
            />
          </motion.button>
          <motion.button
            type="button"
            whileTap={{ scale: 0.88 }}
            onClick={handleQuickView}
            aria-label={`Quick view ${product.name}`}
            className="w-8 h-8 rounded-full bg-white/95 hover:bg-white border border-[#F1E3E6] flex items-center justify-center text-[#1A1A1A] hover:text-[#B76E79] opacity-100 md:opacity-0 md:group-hover:opacity-100 transition-all shadow-xs"
          >
            <Eye className="w-4 h-4" />
          </motion.button>
        </div>

        {/* Desktop hover Add to Cart */}
        <div className="hidden md:block absolute inset-x-3 bottom-3 opacity-0 translate-y-2 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-300">
          <button
            type="button"
            disabled={isOutOfStock}
            onClick={handleQuickAdd}
            className="w-full btn-primary py-2.5 text-[11px] tracking-[0.16em] uppercase font-medium inline-flex items-center justify-center gap-2"
          >
            <ShoppingBag className="w-3.5 h-3.5" />
            {isOutOfStock ? 'Out of Stock' : 'Add to Cart'}
          </button>
        </div>
      </div>

      {/* Product Info */}
      <div className="pt-3.5 flex flex-col flex-1">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[10.5px] uppercase tracking-[0.16em] text-[#B76E79] truncate">
            {category?.name || product.categorySlug}
          </span>
          {product.rating > 0 && (
            <span className="inline-flex items-center gap-1 text-[11.5px] text-[#6B6B6B] shrink-0">
              <Star className="w-3 h-3 fill-[#B76E79] text-[#B76E79]" />
              {product.rating.toFixed(1)}
            </span>
          )}
        </div>

        <Link to={`/product/${product.slug}`} className="mt-1">
          <h3 className="font-serif text-[15px] leading-snug text-[#1A1A1A] group-hover:text-[#B76E79] transition-colors line-clamp-1">
            {product.name}
          </h3>
        </Link>

        {seller && (
          <Link
            to={`/store/${seller.slug}`}
            className="text-[11.5px] text-[#6B6B6B] hover:text-[#B76E79] mt-0.5 truncate"
          >
            {seller.name}
          </Link>
        )}

        <div className="mt-2 flex items-baseline gap-2">
          <span className="text-[15px] font-medium text-[#1A1A1A]">{formatBDT(effectivePrice)}</span>
          {discountPct > 0 && (
            <span className="text-xs text-[#6B6B6B] line-through">{formatBDT(product.price)}</span>
          )}
        </div>

        {/* Always visible Add to Cart on mobile */}
        <button
          type="button"
          disabled={isOutOfStock}
          onClick={handleQuickAdd}
          className="md:hidden mt-3 w-full btn-secondary py-2 text-[11px] uppercase tracking-[0.14em] inline-flex items-center justify-center gap-1.5"
        >
          <ShoppingBag className="w-3.5 h-3.5" />
          {isOutOfStock ? 'Sold Out' : 'Add to Cart'}
        </button>
      </div>
    </article>
  );
};
