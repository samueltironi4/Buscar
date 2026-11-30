'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { useState } from 'react';
import type { StoreType } from '@/types';

interface FilterProps {
  categories: string[];
  brands: string[];
  stores: StoreType[];
  priceRange: { min: number; max: number };
}

export default function FilterSidebar({ categories, brands, stores, priceRange }: FilterProps) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [minPrice, setMinPrice] = useState(searchParams.get('minPrice') || '');
  const [maxPrice, setMaxPrice] = useState(searchParams.get('maxPrice') || '');

  const currentCategory = searchParams.get('category') || '';
  const currentBrand = searchParams.get('brand') || '';
  const currentStore = searchParams.get('store') || '';
  const currentInStock = searchParams.get('inStock') || '';

  const updateFilter = (key: string, value: string) => {
    const params = new URLSearchParams(searchParams.toString());
    if (value) {
      params.set(key, value);
    } else {
      params.delete(key);
    }
    params.set('page', '1');
    router.push(`/busca?${params.toString()}`);
  };

  const applyPriceFilter = () => {
    const params = new URLSearchParams(searchParams.toString());
    if (minPrice) params.set('minPrice', minPrice);
    else params.delete('minPrice');
    if (maxPrice) params.set('maxPrice', maxPrice);
    else params.delete('maxPrice');
    params.set('page', '1');
    router.push(`/busca?${params.toString()}`);
  };

  const clearFilters = () => {
    const q = searchParams.get('q') || '';
    router.push(`/busca${q ? `?q=${encodeURIComponent(q)}` : ''}`);
  };

  const hasFilters = currentCategory || currentBrand || currentStore || currentInStock || minPrice || maxPrice;

  return (
    <aside className="w-full lg:w-64 space-y-6">
      {hasFilters && (
        <button
          onClick={clearFilters}
          className="w-full text-sm text-primary-600 hover:text-primary-700 font-medium py-2 px-4 border border-primary-200 rounded-xl hover:bg-primary-50 transition-colors"
        >
          ✕ Limpar filtros
        </button>
      )}

      {/* Categories */}
      <div className="bg-white rounded-xl border border-gray-100 p-4">
        <h3 className="font-semibold text-gray-900 mb-3 text-sm uppercase tracking-wide">Categorias</h3>
        <div className="space-y-1">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => updateFilter('category', currentCategory === cat ? '' : cat)}
              className={`w-full text-left px-3 py-2 text-sm rounded-lg transition-colors ${
                currentCategory === cat
                  ? 'bg-primary-100 text-primary-700 font-medium'
                  : 'text-gray-600 hover:bg-gray-50'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Brands */}
      <div className="bg-white rounded-xl border border-gray-100 p-4">
        <h3 className="font-semibold text-gray-900 mb-3 text-sm uppercase tracking-wide">Marcas</h3>
        <div className="space-y-1">
          {brands.map((brand) => (
            <button
              key={brand}
              onClick={() => updateFilter('brand', currentBrand === brand ? '' : brand)}
              className={`w-full text-left px-3 py-2 text-sm rounded-lg transition-colors ${
                currentBrand === brand
                  ? 'bg-primary-100 text-primary-700 font-medium'
                  : 'text-gray-600 hover:bg-gray-50'
              }`}
            >
              {brand}
            </button>
          ))}
        </div>
      </div>

      {/* Stores */}
      <div className="bg-white rounded-xl border border-gray-100 p-4">
        <h3 className="font-semibold text-gray-900 mb-3 text-sm uppercase tracking-wide">Lojas</h3>
        <div className="space-y-1">
          {stores.map((store) => (
            <button
              key={store.id}
              onClick={() => updateFilter('store', currentStore === store.name ? '' : store.name)}
              className={`w-full text-left flex items-center gap-2 px-3 py-2 text-sm rounded-lg transition-colors ${
                currentStore === store.name
                  ? 'bg-primary-100 text-primary-700 font-medium'
                  : 'text-gray-600 hover:bg-gray-50'
              }`}
            >
              <img src={store.logoUrl} alt="" className="w-5 h-5 rounded" />
              {store.name}
            </button>
          ))}
        </div>
      </div>

      {/* Price Range */}
      <div className="bg-white rounded-xl border border-gray-100 p-4">
        <h3 className="font-semibold text-gray-900 mb-3 text-sm uppercase tracking-wide">Faixa de Preço</h3>
        <div className="flex items-center gap-2 mb-3">
          <input
            type="number"
            placeholder={`Min ${Math.floor(priceRange.min)}`}
            value={minPrice}
            onChange={(e) => setMinPrice(e.target.value)}
            className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-primary-400"
          />
          <span className="text-gray-400">—</span>
          <input
            type="number"
            placeholder={`Max ${Math.ceil(priceRange.max)}`}
            value={maxPrice}
            onChange={(e) => setMaxPrice(e.target.value)}
            className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-primary-400"
          />
        </div>
        <button
          onClick={applyPriceFilter}
          className="w-full bg-gray-100 hover:bg-gray-200 text-gray-700 text-sm font-medium py-2 rounded-lg transition-colors"
        >
          Aplicar
        </button>
      </div>

      {/* In Stock */}
      <div className="bg-white rounded-xl border border-gray-100 p-4">
        <label className="flex items-center gap-3 cursor-pointer">
          <input
            type="checkbox"
            checked={currentInStock === 'true'}
            onChange={(e) => updateFilter('inStock', e.target.checked ? 'true' : '')}
            className="w-4 h-4 rounded border-gray-300 text-primary-600 focus:ring-primary-500"
          />
          <span className="text-sm text-gray-700">Apenas em estoque</span>
        </label>
      </div>
    </aside>
  );
}
