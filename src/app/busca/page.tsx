'use client';

import { useSearchParams } from 'next/navigation';
import { useState, useEffect, Suspense } from 'react';
import SearchBar from '@/components/SearchBar';
import ProductCard from '@/components/ProductCard';
import FilterSidebar from '@/components/FilterSidebar';
import SkeletonLoader from '@/components/SkeletonLoader';
import type { SearchResult } from '@/types';

function SearchContent() {
  const searchParams = useSearchParams();
  const [result, setResult] = useState<SearchResult | null>(null);
  const [loading, setLoading] = useState(true);

  const q = searchParams.get('q') || '';
  const sort = searchParams.get('sort') || 'relevance';

  useEffect(() => {
    setLoading(true);
    const params = new URLSearchParams(searchParams.toString());
    fetch(`/api/products?${params.toString()}`)
      .then((r) => r.json())
      .then(setResult)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [searchParams]);

  const handleSortChange = (newSort: string) => {
    const params = new URLSearchParams(searchParams.toString());
    params.set('sort', newSort);
    params.set('page', '1');
    window.location.href = `/busca?${params.toString()}`;
  };

  const handlePageChange = (newPage: number) => {
    const params = new URLSearchParams(searchParams.toString());
    params.set('page', newPage.toString());
    window.location.href = `/busca?${params.toString()}`;
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
      {/* Search Bar */}
      <div className="mb-6">
        <SearchBar initialQuery={q} />
      </div>

      {/* Results Header */}
      <div className="flex items-center justify-between mb-4">
        <div>
          {q && (
            <h1 className="text-xl font-semibold text-gray-900">
              Resultados para &ldquo;{q}&rdquo;
            </h1>
          )}
          {result && (
            <p className="text-sm text-gray-500 mt-1">
              {result.total} {result.total === 1 ? 'produto encontrado' : 'produtos encontrados'}
            </p>
          )}
        </div>

        {/* Sort */}
        <div className="flex items-center gap-2">
          <span className="text-sm text-gray-500">Ordenar:</span>
          <select
            value={sort}
            onChange={(e) => handleSortChange(e.target.value)}
            className="text-sm border border-gray-200 rounded-lg px-3 py-2 bg-white focus:outline-none focus:border-primary-400"
          >
            <option value="relevance">Relevância</option>
            <option value="price_asc">Menor preço</option>
            <option value="price_desc">Maior preço</option>
            <option value="discount">Maior desconto</option>
          </select>
        </div>
      </div>

      {/* Layout */}
      <div className="flex flex-col lg:flex-row gap-6">
        {/* Filters */}
        {result && (
          <FilterSidebar
            categories={result.filters.categories}
            brands={result.filters.brands}
            stores={result.filters.stores}
            priceRange={result.filters.priceRange}
          />
        )}

        {/* Products Grid */}
        <div className="flex-1">
          {loading ? (
            <SkeletonLoader type="card" />
          ) : result && result.products.length > 0 ? (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
                {result.products.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>

              {/* Pagination */}
              {result.totalPages > 1 && (
                <div className="flex justify-center items-center gap-2 mt-8">
                  <button
                    onClick={() => handlePageChange(result.page - 1)}
                    disabled={result.page <= 1}
                    className="px-4 py-2 text-sm border border-gray-200 rounded-lg hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                  >
                    ← Anterior
                  </button>
                  <span className="text-sm text-gray-500 px-4">
                    Página {result.page} de {result.totalPages}
                  </span>
                  <button
                    onClick={() => handlePageChange(result.page + 1)}
                    disabled={result.page >= result.totalPages}
                    className="px-4 py-2 text-sm border border-gray-200 rounded-lg hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                  >
                    Próxima →
                  </button>
                </div>
              )}
            </>
          ) : (
            <div className="text-center py-16">
              <p className="text-5xl mb-4">🔍</p>
              <h2 className="text-xl font-semibold text-gray-900 mb-2">Nenhum produto encontrado</h2>
              <p className="text-gray-500">
                Tente ajustar os filtros ou buscar por outro termo.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function BuscaPage() {
  return (
    <Suspense fallback={<div className="max-w-7xl mx-auto px-4 py-6"><SkeletonLoader type="card" /></div>}>
      <SearchContent />
    </Suspense>
  );
}
