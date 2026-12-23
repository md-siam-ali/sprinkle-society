import React from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import { useStore } from '../context/StoreContext';
import { CURATED_COLLECTIONS } from '../data/categories';
import { IMAGES } from '../data/images';
import { ProductCatalogView } from '../components/ProductCatalogView';
import { PageBanner } from '../components/PageBanner';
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

  const bannerImage =
    category?.bannerImage || collection?.bannerImage || IMAGES.heroMain;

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

  const breadcrumbs =
    mode === 'all'
      ? [{ label: 'Home', to: '/' }, { label: 'Shop' }]
      : [{ label: 'Home', to: '/' }, { label: 'Shop', to: '/shop' }, { label: title }];

  return (
    <div>
      <PageBanner
        eyebrow={
          mode === 'collection'
            ? collection?.tag || 'Curated Edit'
            : mode === 'category'
              ? 'Women’s Department'
              : 'The Complete Edit'
        }
        title={title}
        subtitle={subtitle}
        image={bannerImage}
        breadcrumbs={breadcrumbs}
      >
        {category && (
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setSearchParams({})}
              className={`px-3.5 py-1.5 rounded-[8px] text-xs uppercase tracking-[0.12em] border transition-colors ${
                !activeSub
                  ? 'bg-[#B76E79] text-white border-[#B76E79]'
                  : 'bg-white/15 backdrop-blur-sm text-white border-white/35 hover:bg-white hover:text-[#1A1A1A]'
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
                    : 'bg-white/15 backdrop-blur-sm text-white border-white/35 hover:bg-white hover:text-[#1A1A1A]'
                }`}
              >
                {sub.name}
              </button>
            ))}
          </div>
        )}
      </PageBanner>

      <ProductCatalogView
        products={scopedProducts}
        lockedCategorySlug={category?.slug}
        initialSubCategory={activeSub}
      />
    </div>
  );
};
