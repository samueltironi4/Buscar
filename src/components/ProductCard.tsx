'use client';

import Link from 'next/link';
import { formatPrice, calculateDiscount } from '@/lib/utils';
import BestOfferBadge from './BestOfferBadge';
import type { ProductType } from '@/types';

export default function ProductCard({ product }: { product: ProductType }) {
  const discount = product.discount || calculateDiscount(product.originalPrice || 0, product.bestPrice || 0);

  return (
    <Link href={`/produto/${product.slug}`} className="group">
      <div className="bg-white rounded-2xl border border-gray-100 hover:border-primary-200 hover:shadow-lg transition-all duration-200 overflow-hidden h-full flex flex-col">
        {/* Image */}
        <div className="relative p-4 pb-2">
          {discount > 0 && (
            <span className="absolute top-3 left-3 bg-red-500 text-white text-xs font-bold px-2 py-1 rounded-lg z-10">
              -{discount}%
            </span>
          )}
          <div className="aspect-square flex items-center justify-center bg-gray-50 rounded-xl overflow-hidden">
            <img
              src={product.imageUrl}
              alt={product.name}
              className="w-full h-full object-contain p-2 group-hover:scale-105 transition-transform duration-200"
            />
          </div>
        </div>

        {/* Info */}
        <div className="p-4 pt-2 flex-1 flex flex-col">
          <p className="text-xs text-gray-500 uppercase tracking-wide mb-1">{product.brand}</p>
          <h3 className="text-sm font-medium text-gray-900 line-clamp-2 mb-2 group-hover:text-primary-600 transition-colors">
            {product.name}
          </h3>

          <div className="mt-auto">
            {product.originalPrice && product.originalPrice > (product.bestPrice || 0) && (
              <p className="text-xs text-gray-400 line-through">
                {formatPrice(product.originalPrice)}
              </p>
            )}
            {product.bestPrice ? (
              <p className="text-xl font-bold text-gray-900">
                {formatPrice(product.bestPrice)}
              </p>
            ) : (
              <p className="text-sm text-gray-400">Indisponível</p>
            )}

            <div className="flex items-center justify-between mt-2">
              {product.storeCount && product.storeCount > 0 && (
                <span className="text-xs text-gray-500">
                  em {product.storeCount} {product.storeCount === 1 ? 'loja' : 'lojas'}
                </span>
              )}
              <BestOfferBadge />
            </div>
          </div>
        </div>
      </div>
    </Link>
  );
}
