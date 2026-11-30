'use client';

import { formatPrice, calculateDiscount } from '@/lib/utils';
import type { OfferType } from '@/types';

export default function OfferCard({ offer, isBest = false }: { offer: OfferType; isBest?: boolean }) {
  const discount = calculateDiscount(offer.originalPrice || 0, offer.price);

  return (
    <div
      className={`relative flex items-center gap-4 p-4 rounded-xl border-2 transition-all ${
        isBest
          ? 'border-green-400 bg-green-50 shadow-md'
          : 'border-gray-100 bg-white hover:border-gray-200'
      }`}
    >
      {isBest && (
        <div className="absolute -top-3 left-4 bg-green-500 text-white text-xs font-bold px-3 py-1 rounded-full">
          🏆 Melhor Oferta
        </div>
      )}

      {/* Store Logo */}
      <div className="flex-shrink-0">
        <img
          src={offer.store?.logoUrl || ''}
          alt={offer.store?.name || 'Loja'}
          className="w-12 h-12 rounded-xl object-cover bg-gray-100"
        />
      </div>

      {/* Store Info */}
      <div className="flex-1 min-w-0">
        <p className="font-semibold text-gray-900">{offer.store?.name}</p>
        <div className="flex items-center gap-2 mt-1">
          {offer.inStock ? (
            <span className="text-xs text-green-600 bg-green-100 px-2 py-0.5 rounded-full">Em estoque</span>
          ) : (
            <span className="text-xs text-red-600 bg-red-100 px-2 py-0.5 rounded-full">Indisponível</span>
          )}
          {offer.installments && (
            <span className="text-xs text-gray-500">{offer.installments}</span>
          )}
        </div>
      </div>

      {/* Price */}
      <div className="text-right flex-shrink-0">
        {discount > 0 && offer.originalPrice && (
          <p className="text-xs text-gray-400 line-through">{formatPrice(offer.originalPrice)}</p>
        )}
        <p className={`text-xl font-bold ${isBest ? 'text-green-700' : 'text-gray-900'}`}>
          {formatPrice(offer.price)}
        </p>
        {discount > 0 && (
          <span className="text-xs font-semibold text-red-500">-{discount}%</span>
        )}
      </div>

      {/* CTA */}
      <a
        href={offer.url}
        target="_blank"
        rel="noopener noreferrer"
        className={`flex-shrink-0 px-4 py-2 rounded-xl text-sm font-semibold transition-colors ${
          isBest
            ? 'bg-green-600 hover:bg-green-700 text-white'
            : 'bg-primary-600 hover:bg-primary-700 text-white'
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        Ir à loja →
      </a>
    </div>
  );
}
