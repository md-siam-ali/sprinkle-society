import React, { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Search } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { ProductCatalogView } from '../components/ProductCatalogView';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

export const SearchPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const q = searchParams.get('q') || '';
  const [input, setInput] = useState(q);
  const { products, categories, sellers } = useStore();

  useDocumentTitle(q ? `Search: ${q}` : 'Search');

  const query = q.trim().toLowerCase();
  const matched = products.filter((p) => {
    if (!p.isActive || p.approvalStatus !== 'approved') return false;
    if (!query) return true;
    const seller = sellers.find((s) => s.id === p.sellerId);
    const cat = categories.find((c) => c.slug === p.categorySlug);
    return (
      p.name.toLowerCase().includes(query) ||
      p.description.toLowerCase().includes(query) ||
      p.fabric.toLowerCase().includes(query) ||
      p.categorySlug.toLowerCase().includes(query) ||
      p.subCategorySlug.toLowerCase().includes(query) ||
      (cat?.name.toLowerCase().includes(query) ?? false) ||
      (seller?.name.toLowerCase().includes(query) ?? false)
    );
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSearchParams(input.trim() ? { q: input.trim() } : {});
  };

  return (
    <div>
      <section className="bg-[#FFF8F9] border-b border-[#F1E3E6] py-12">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <p className="editorial-label text-[#B76E79]">Search the Society</p>
          <h1 className="font-serif text-3xl sm:text-4xl text-[#1A1A1A] mt-2">
            {q ? `Results for “${q}”` : 'What are you looking for?'}
          </h1>

          <form onSubmit={handleSubmit} className="mt-6 flex flex-col sm:flex-row gap-2.5 max-w-xl mx-auto">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-[#6B6B6B] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Search Jamdani, silk dress, pearls, lipstick, heels..."
                className="w-full bg-white border border-[#F1E3E6] rounded-[8px] pl-10 pr-4 py-3 text-sm focus:border-[#B76E79] focus:outline-none"
              />
            </div>
            <button type="submit" className="btn-primary px-6 py-3 text-xs uppercase tracking-[0.16em]">
              Search
            </button>
          </form>

          <div className="mt-4 flex flex-wrap justify-center gap-2 text-xs">
            <span className="text-[#6B6B6B]">Try:</span>
            {['Jamdani', 'Silk', 'Bridal', 'Abaya', 'Serum', 'Handbag', 'Perfume'].map((term) => (
              <button
                key={term}
                type="button"
                onClick={() => { setInput(term); setSearchParams({ q: term }); }}
                className="px-2.5 py-1 rounded-[6px] bg-white border border-[#F1E3E6] text-[#1A1A1A] hover:border-[#B76E79]"
              >
                {term}
              </button>
            ))}
          </div>
        </div>
      </section>

      {matched.length === 0 ? (
        <div className="max-w-4xl mx-auto px-4 py-16 text-center">
          <h2 className="font-serif text-2xl text-[#1A1A1A]">No results found for “{q}”</h2>
          <p className="text-sm text-[#6B6B6B] mt-2">
            We couldn’t find any women’s pieces matching that term. Explore one of our popular departments below.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-2.5">
            {categories.map((cat) => (
              <Link
                key={cat.id}
                to={`/category/${cat.slug}`}
                className="btn-secondary px-4 py-2 text-xs uppercase tracking-[0.14em]"
              >
                {cat.name}
              </Link>
            ))}
          </div>
        </div>
      ) : (
        <ProductCatalogView products={matched} />
      )}
    </div>
  );
};
