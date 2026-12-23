import React from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { useStore } from '../context/StoreContext';
import { CURATED_COLLECTIONS } from '../data/categories';
import { ProductCatalogView } from '../components/ProductCatalogView';
import { EditorialImage } from '../components/EditorialImage';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { getEffectivePrice } from '../utils/format';

export const ShopPage: React.FC<{ mode: 'all' | 'category' | 'collection' }> = ({ mode }) => {
  const { slug } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const { products, categories } = useStore();

  const liveProducts = products.filter((p) => p.isActive && p.approvalStatus === 'approved');
  const activeSub = searchParams.get('sub') || '';

  const category = mode === 'category' ? categories.find((c) => c.slug === slug) : undefined;
  const collection = mode === 'collection' ? CURATED_COLLECTIONS.find((c) => c.slug === slug) : undefined;

  const title =
    mode === 'category'
      ? category?.name || 'Department'
      : mode === 'collection'
        ? collection?.name || 'Curated Edit'
        : 'All Women’s Collections';

  const subtitle =
    mode === 'category'
      ? category?.description || ''
      : mode === 'collection'
        ? collection?.description || ''
        : 'Explore every dress, saree, tailored piece, bag, jewel, and beauty ritual curated exclusively for her.';

  useDocumentTitle(title, subtitle);

  const scopedProducts = liveProducts.filter((p) => {
    if (mode === 'category' && category) return p.categorySlug === category.slug;
    if (mode === 'collection' && collection) {
      if (collection.slug === 'under-999') {
        return getEffectivePrice(p.price, p.discountPrice) <= 999 || p.collections.includes('under-999');
      }
      if (collection.slug === 'sale-clearance') {
        return (p.discountPrice && p.discountPrice < p.price) || p.collections.includes('sale-clearance');
      }
      return p.collections.includes(collection.slug);
    }
    return true;
  });

  return (
    <div>
      {/* Editorial Banner Header */}
      <section className="relative bg-[#FFF8F9] border-b border-[#F1E3E6] overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-8">
            <nav className="text-xs text-[#6B6B6B] mb-3 flex items-center gap-2">
              <Link to="/" className="hover:text-[#B76E79]">Home</Link>
              <span>/</span>
              <Link to="/shop" className="hover:text-[#B76E79]">Shop</Link>
              {mode !== 'all' && (
                <>
                  <span>/</span>
                  <span className="text-[#1A1A1A]">{title}</span>
                </>
              )}
            </nav>
            <p className="editorial-label text-[#B76E79]">
              {mode === 'collection' ? collection?.tag || 'Curated Edit' : mode === 'category' ? 'Department' : 'The Complete Edit'}
            </p>
            <h1 className="font-serif text-3xl sm:text-5xl text-[#1A1A1A] mt-2">{title}</h1>
            <p className="text-sm sm:text-base text-[#6B6B6B] mt-3 max-w-2xl leading-relaxed">{subtitle}</p>

            {/* Sub-category chips on Category Page */}
            {category && (
              <div className="mt-6 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setSearchParams({})}
                  className={`px-3.5 py-1.5 rounded-[8px] text-xs uppercase tracking-[0.12em] border transition-colors ${
                    !activeSub
                      ? 'bg-[#B76E79] text-white border-[#B76E79]'
                      : 'bg-white text-[#1A1A1A] border-[#F1E3E6] hover:border-[#B76E79]'
                  }`}
                >
                  All {category.name}
                </button>
                {category.subCategories.map((sub) => (
                  <button
                    key={sub.id}
                    type="button"
                    onClick={() => setSearchParams({ sub: sub.slug })}
                    className={`px-3.5 py-1.5 rounded-[8px] text-xs uppercase tracking-[0.12em] border transition-colors ${
                      activeSub === sub.slug
                        ? 'bg-[#B76E79] text-white border-[#B76E79]'
                        : 'bg-white text-[#1A1A1A] border-[#F1E3E6] hover:border-[#B76E79]'
                    }`}
                  >
                    {sub.name}
                  </button>
                ))}
              </div>
            )}
          </div>

          {(category?.bannerImage || collection?.bannerImage) && (
            <div className="hidden lg:block lg:col-span-4 aspect-[4/3] rounded-[8px] overflow-hidden border border-[#F1E3E6]">
              <EditorialImage
                src={category?.bannerImage || collection?.bannerImage || ''}
                alt={title}
                className="w-full h-full object-cover"
              />
            </div>
          )}
        </div>
      </section>

      <ProductCatalogView
        products={scopedProducts}
        lockedCategorySlug={category?.slug}
        initialSubCategory={activeSub}
      />
    </div>
  );
};
