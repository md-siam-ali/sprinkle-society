import React, { useMemo, useState } from 'react';
import { Drawer } from 'vaul';
import { SlidersHorizontal, LayoutGrid, List, X, Star, RotateCcw } from 'lucide-react';
import { Product } from '../types';
import { useStore } from '../context/StoreContext';
import { ProductCard } from './ProductCard';
import { getEffectivePrice } from '../utils/format';

interface ProductCatalogViewProps {
  products: Product[];
  lockedCategorySlug?: string;
  initialSubCategory?: string;
  emptyTitle?: string;
  emptySubtitle?: string;
}

export const ProductCatalogView: React.FC<ProductCatalogViewProps> = ({
  products,
  lockedCategorySlug,
  initialSubCategory = '',
  emptyTitle = 'No pieces match your selection',
  emptySubtitle = 'Try adjusting or clearing your filters to explore more from Sprinkle Society.',
}) => {
  const { categories, sellers } = useStore();

  const [selectedCategory, setSelectedCategory] = useState(lockedCategorySlug || '');
  const [selectedSub, setSelectedSub] = useState(initialSubCategory);
  const [selectedSeller, setSelectedSeller] = useState('');
  const [selectedSize, setSelectedSize] = useState('');
  const [selectedColor, setSelectedColor] = useState('');
  const [minRating, setMinRating] = useState(0);
  const [maxPrice, setMaxPrice] = useState(25000);
  const [discountOnly, setDiscountOnly] = useState(false);
  const [inStockOnly, setInStockOnly] = useState(false);
  const [sortBy, setSortBy] = useState<'newest' | 'price-asc' | 'price-desc' | 'popular' | 'rating'>('popular');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [visibleCount, setVisibleCount] = useState(12);
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);

  React.useEffect(() => {
    setSelectedCategory(lockedCategorySlug || '');
    setSelectedSub(initialSubCategory || '');
    setVisibleCount(12);
  }, [lockedCategorySlug, initialSubCategory]);

  const activeCategoryObj = categories.find((c) => c.slug === (lockedCategorySlug || selectedCategory));

  const availableSizes = useMemo(() => {
    const set = new Set<string>();
    products.forEach((p) => p.sizes.forEach((s) => { if (s.length <= 12) set.add(s); }));
    return Array.from(set).slice(0, 14);
  }, [products]);

  const availableColors = useMemo(() => {
    const map = new Map<string, string>();
    products.forEach((p) => p.colors.forEach((c) => map.set(c.name, c.hex)));
    return Array.from(map.entries()).slice(0, 12);
  }, [products]);

  const filtered = useMemo(() => {
    let list = products.filter((p) => {
      const eff = getEffectivePrice(p.price, p.discountPrice);
      if (selectedCategory && p.categorySlug !== selectedCategory) return false;
      if (selectedSub && p.subCategorySlug !== selectedSub) return false;
      if (selectedSeller && p.sellerId !== selectedSeller) return false;
      if (selectedSize && !p.sizes.includes(selectedSize)) return false;
      if (selectedColor && !p.colors.some((c) => c.name === selectedColor)) return false;
      if (minRating > 0 && p.rating < minRating) return false;
      if (eff > maxPrice) return false;
      if (discountOnly && !(p.discountPrice && p.discountPrice < p.price)) return false;
      if (inStockOnly && p.stock <= 0) return false;
      return true;
    });

    list = [...list].sort((a, b) => {
      const pa = getEffectivePrice(a.price, a.discountPrice);
      const pb = getEffectivePrice(b.price, b.discountPrice);
      if (sortBy === 'price-asc') return pa - pb;
      if (sortBy === 'price-desc') return pb - pa;
      if (sortBy === 'rating') return b.rating - a.rating;
      if (sortBy === 'newest') return b.createdAt.localeCompare(a.createdAt);
      return b.soldCount - a.soldCount;
    });

    return list;
  }, [
    products,
    selectedCategory,
    selectedSub,
    selectedSeller,
    selectedSize,
    selectedColor,
    minRating,
    maxPrice,
    discountOnly,
    inStockOnly,
    sortBy,
  ]);

  const clearFilters = () => {
    if (!lockedCategorySlug) setSelectedCategory('');
    setSelectedSub('');
    setSelectedSeller('');
    setSelectedSize('');
    setSelectedColor('');
    setMinRating(0);
    setMaxPrice(25000);
    setDiscountOnly(false);
    setInStockOnly(false);
  };

  const hasActiveFilters =
    (!lockedCategorySlug && !!selectedCategory) ||
    !!selectedSub ||
    !!selectedSeller ||
    !!selectedSize ||
    !!selectedColor ||
    minRating > 0 ||
    maxPrice < 25000 ||
    discountOnly ||
    inStockOnly;

  const filterPanel = (
    <div className="space-y-6 text-sm">
      <div className="flex items-center justify-between border-b border-[#F1E3E6] pb-3">
        <span className="editorial-label text-[#1A1A1A]">Refine Selection</span>
        {hasActiveFilters && (
          <button
            type="button"
            onClick={clearFilters}
            className="text-xs text-[#B76E79] hover:underline inline-flex items-center gap-1"
          >
            <RotateCcw className="w-3 h-3" /> Reset
          </button>
        )}
      </div>

      {/* Category Filter */}
      {!lockedCategorySlug && (
        <div>
          <p className="text-xs uppercase tracking-[0.14em] text-[#6B6B6B] mb-2.5">Department</p>
          <div className="space-y-1.5 max-h-52 overflow-y-auto pr-1">
            <button
              type="button"
              onClick={() => { setSelectedCategory(''); setSelectedSub(''); }}
              className={`block w-full text-left text-xs py-1 ${!selectedCategory ? 'text-[#B76E79] font-medium' : 'text-[#1A1A1A] hover:text-[#B76E79]'}`}
            >
              All Departments
            </button>
            {categories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => { setSelectedCategory(cat.slug); setSelectedSub(''); }}
                className={`block w-full text-left text-xs py-1 ${selectedCategory === cat.slug ? 'text-[#B76E79] font-medium' : 'text-[#1A1A1A] hover:text-[#B76E79]'}`}
              >
                {cat.name}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Sub-category Filter */}
      {activeCategoryObj && (
        <div>
          <p className="text-xs uppercase tracking-[0.14em] text-[#6B6B6B] mb-2.5">Sub-Category</p>
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => setSelectedSub('')}
              className={`text-xs px-2.5 py-1 rounded-[6px] border ${
                !selectedSub ? 'bg-[#B76E79] text-white border-[#B76E79]' : 'border-[#F1E3E6] text-[#1A1A1A] hover:border-[#B76E79]'
              }`}
            >
              All
            </button>
            {activeCategoryObj.subCategories.map((sub) => (
              <button
                key={sub.id}
                type="button"
                onClick={() => setSelectedSub(selectedSub === sub.slug ? '' : sub.slug)}
                className={`text-xs px-2.5 py-1 rounded-[6px] border ${
                  selectedSub === sub.slug
                    ? 'bg-[#B76E79] text-white border-[#B76E79]'
                    : 'border-[#F1E3E6] text-[#1A1A1A] hover:border-[#B76E79]'
                }`}
              >
                {sub.name}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Price Range */}
      <div>
        <div className="flex items-center justify-between text-xs mb-2">
          <span className="uppercase tracking-[0.14em] text-[#6B6B6B]">Max Price</span>
          <span className="font-medium text-[#1A1A1A]">৳{maxPrice.toLocaleString('en-IN')}</span>
        </div>
        <input
          type="range"
          min={500}
          max={25000}
          step={250}
          value={maxPrice}
          onChange={(e) => setMaxPrice(Number(e.target.value))}
          className="w-full accent-[#B76E79]"
        />
        <div className="flex justify-between text-[11px] text-[#6B6B6B] mt-1">
          <span>৳500</span>
          <button type="button" onClick={() => setMaxPrice(999)} className="text-[#B76E79] hover:underline">
            Under ৳999
          </button>
          <span>৳25,000</span>
        </div>
      </div>

      {/* Size Filter */}
      {availableSizes.length > 0 && (
        <div>
          <p className="text-xs uppercase tracking-[0.14em] text-[#6B6B6B] mb-2.5">Size</p>
          <div className="flex flex-wrap gap-1.5">
            {availableSizes.map((sz) => (
              <button
                key={sz}
                type="button"
                onClick={() => setSelectedSize(selectedSize === sz ? '' : sz)}
                className={`text-xs px-2.5 py-1 rounded-[6px] border ${
                  selectedSize === sz
                    ? 'bg-[#B76E79] text-white border-[#B76E79]'
                    : 'border-[#F1E3E6] text-[#1A1A1A] hover:border-[#B76E79]'
                }`}
              >
                {sz}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Color Filter */}
      {availableColors.length > 0 && (
        <div>
          <p className="text-xs uppercase tracking-[0.14em] text-[#6B6B6B] mb-2.5">Colour</p>
          <div className="flex flex-wrap gap-2">
            {availableColors.map(([name, hex]) => (
              <button
                key={name}
                type="button"
                title={name}
                onClick={() => setSelectedColor(selectedColor === name ? '' : name)}
                className={`w-6 h-6 rounded-full border-2 transition-transform ${
                  selectedColor === name ? 'border-[#B76E79] scale-110' : 'border-[#F1E3E6]'
                }`}
                style={{ backgroundColor: hex }}
                aria-label={`Filter by colour ${name}`}
              />
            ))}
          </div>
        </div>
      )}

      {/* Boutique / Seller */}
      <div>
        <p className="text-xs uppercase tracking-[0.14em] text-[#6B6B6B] mb-2">Boutique / Seller</p>
        <select
          value={selectedSeller}
          onChange={(e) => setSelectedSeller(e.target.value)}
          className="w-full border border-[#F1E3E6] rounded-[8px] px-3 py-2 text-xs bg-white focus:border-[#B76E79] focus:outline-none"
        >
          <option value="">All Boutiques</option>
          {sellers
            .filter((s) => s.status === 'approved')
            .map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
        </select>
      </div>

      {/* Rating Filter */}
      <div>
        <p className="text-xs uppercase tracking-[0.14em] text-[#6B6B6B] mb-2">Minimum Rating</p>
        <div className="flex gap-2">
          {[0, 4, 4.5].map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => setMinRating(r)}
              className={`text-xs px-2.5 py-1.5 rounded-[6px] border inline-flex items-center gap-1 ${
                minRating === r ? 'bg-[#B76E79] text-white border-[#B76E79]' : 'border-[#F1E3E6] text-[#1A1A1A]'
              }`}
            >
              {r === 0 ? 'Any' : (<>{r}+ <Star className="w-3 h-3 fill-current" /></>)}
            </button>
          ))}
        </div>
      </div>

      {/* Toggles */}
      <div className="space-y-2.5 pt-2 border-t border-[#F1E3E6]">
        <label className="flex items-center gap-2.5 text-xs text-[#1A1A1A] cursor-pointer">
          <input
            type="checkbox"
            checked={discountOnly}
            onChange={(e) => setDiscountOnly(e.target.checked)}
            className="accent-[#B76E79] rounded"
          />
          On Sale / Discounted Only
        </label>
        <label className="flex items-center gap-2.5 text-xs text-[#1A1A1A] cursor-pointer">
          <input
            type="checkbox"
            checked={inStockOnly}
            onChange={(e) => setInStockOnly(e.target.checked)}
            className="accent-[#B76E79] rounded"
          />
          In Stock Only
        </label>
      </div>
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-6 mb-8 border-b border-[#F1E3E6]">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setMobileFilterOpen(true)}
            className="lg:hidden btn-secondary px-3.5 py-2 text-xs uppercase tracking-[0.14em] inline-flex items-center gap-2"
          >
            <SlidersHorizontal className="w-3.5 h-3.5" /> Filters
          </button>
          <p className="text-xs uppercase tracking-[0.14em] text-[#6B6B6B]">
            Showing <strong className="text-[#1A1A1A]">{Math.min(visibleCount, filtered.length)}</strong> of{' '}
            <strong className="text-[#1A1A1A]">{filtered.length}</strong> pieces
          </p>
        </div>

        <div className="flex items-center gap-3">
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
            aria-label="Sort products"
            className="border border-[#F1E3E6] rounded-[8px] px-3 py-2 text-xs bg-white focus:border-[#B76E79] focus:outline-none"
          >
            <option value="popular">Sort: Popularity</option>
            <option value="newest">Sort: Newest</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
            <option value="rating">Sort: Highest Rated</option>
          </select>

          <div className="hidden sm:flex items-center border border-[#F1E3E6] rounded-[8px] overflow-hidden">
            <button
              type="button"
              onClick={() => setViewMode('grid')}
              aria-label="Grid view"
              className={`p-2 ${viewMode === 'grid' ? 'bg-[#FFF8F9] text-[#B76E79]' : 'text-[#6B6B6B]'}`}
            >
              <LayoutGrid className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setViewMode('list')}
              aria-label="List view"
              className={`p-2 ${viewMode === 'list' ? 'bg-[#FFF8F9] text-[#B76E79]' : 'text-[#6B6B6B]'}`}
            >
              <List className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Main Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        <aside className="hidden lg:block lg:col-span-3">{filterPanel}</aside>

        <div className="lg:col-span-9">
          {filtered.length === 0 ? (
            <div className="bg-[#FFF8F9] border border-[#F1E3E6] rounded-[8px] p-12 text-center">
              <h3 className="font-serif text-2xl text-[#1A1A1A]">{emptyTitle}</h3>
              <p className="text-sm text-[#6B6B6B] mt-2 max-w-md mx-auto">{emptySubtitle}</p>
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={clearFilters}
                  className="mt-6 btn-primary px-6 py-2.5 text-xs uppercase tracking-[0.16em]"
                >
                  Clear All Filters
                </button>
              )}
            </div>
          ) : (
            <>
              <div
                className={
                  viewMode === 'grid'
                    ? 'grid grid-cols-2 md:grid-cols-3 gap-x-5 gap-y-10'
                    : 'space-y-5'
                }
              >
                {filtered.slice(0, visibleCount).map((product) => (
                  <ProductCard key={product.id} product={product} layout={viewMode} />
                ))}
              </div>

              {visibleCount < filtered.length && (
                <div className="mt-12 text-center">
                  <button
                    type="button"
                    onClick={() => setVisibleCount((c) => c + 12)}
                    className="btn-secondary px-8 py-3 text-xs uppercase tracking-[0.18em]"
                  >
                    Load More Pieces ({filtered.length - visibleCount} remaining)
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {/* Vaul Swipeable Mobile Bottom Sheet Filter Drawer */}
      <Drawer.Root open={mobileFilterOpen} onOpenChange={setMobileFilterOpen}>
        <Drawer.Portal>
          <Drawer.Overlay className="fixed inset-0 bg-black/45 backdrop-blur-[2px] z-[80] lg:hidden" />
          <Drawer.Content className="fixed bottom-0 inset-x-0 z-[85] lg:hidden bg-white rounded-t-[16px] border-t border-[#F1E3E6] max-h-[86vh] flex flex-col outline-none">
            <div className="mx-auto w-11 h-1.5 rounded-full bg-[#E2C7CC] my-3 shrink-0" />
            <div className="px-6 pb-3 flex items-center justify-between border-b border-[#F1E3E6]">
              <Drawer.Title className="font-serif text-xl text-[#1A1A1A]">Refine Selection</Drawer.Title>
              <button type="button" onClick={() => setMobileFilterOpen(false)} aria-label="Close filters">
                <X className="w-5 h-5 text-[#6B6B6B]" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto px-6 py-5">{filterPanel}</div>
            <div className="p-4 border-t border-[#F1E3E6] bg-[#FFF8F9]">
              <button
                type="button"
                onClick={() => setMobileFilterOpen(false)}
                className="w-full btn-primary py-3 text-xs uppercase tracking-[0.16em]"
              >
                Show {filtered.length} Results
              </button>
            </div>
          </Drawer.Content>
        </Drawer.Portal>
      </Drawer.Root>
    </div>
  );
};
