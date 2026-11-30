import { notFound } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import { formatPrice } from '@/lib/utils';
import OfferCard from '@/components/OfferCard';
import PriceHistoryChart from '@/components/PriceHistoryChart';
import PriceAlertForm from '@/components/PriceAlertForm';

interface Props {
  params: { slug: string };
}

export async function generateMetadata({ params }: Props) {
  const product = await prisma.product.findUnique({
    where: { slug: params.slug },
    select: { name: true, brand: true },
  });

  if (!product) return { title: 'Produto não encontrado' };

  return {
    title: `${product.name} - Comparar Preços | ComparaPreço`,
    description: `Compare preços do ${product.name} da ${product.brand} em diversas lojas e encontre a melhor oferta.`,
  };
}

export default async function ProductPage({ params }: Props) {
  const product = await prisma.product.findUnique({
    where: { slug: params.slug },
    include: {
      offers: {
        include: { store: true },
        orderBy: { price: 'asc' },
      },
    },
  });

  if (!product) {
    notFound();
  }

  const inStockOffers = product.offers.filter((o) => o.inStock);
  const outOfStockOffers = product.offers.filter((o) => !o.inStock);
  const bestOffer = inStockOffers[0];
  const specs = product.specs as Record<string, string> | null;

  const serializedOffers = product.offers.map((o) => ({
    ...o,
    lastUpdatedAt: o.lastUpdatedAt.toISOString(),
  }));

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Breadcrumb */}
      <nav className="text-sm text-gray-500 mb-6">
        <a href="/" className="hover:text-primary-600">Home</a>
        <span className="mx-2">›</span>
        <a href={`/busca?category=${encodeURIComponent(product.category)}`} className="hover:text-primary-600">
          {product.category}
        </a>
        <span className="mx-2">›</span>
        <span className="text-gray-900">{product.name}</span>
      </nav>

      {/* Product Header */}
      <div className="flex flex-col lg:flex-row gap-8 mb-10">
        {/* Image */}
        <div className="w-full lg:w-1/3">
          <div className="aspect-square bg-white rounded-2xl border border-gray-100 flex items-center justify-center p-8 sticky top-24">
            <img
              src={product.imageUrl}
              alt={product.name}
              className="w-full h-full object-contain"
            />
          </div>
        </div>

        {/* Info + Offers */}
        <div className="flex-1 space-y-6">
          <div>
            <p className="text-sm text-primary-600 font-medium uppercase tracking-wide mb-1">
              {product.brand}
            </p>
            <h1 className="text-2xl md:text-3xl font-bold text-gray-900 mb-2">
              {product.name}
            </h1>
            {product.ean && (
              <p className="text-xs text-gray-400">EAN: {product.ean}</p>
            )}
          </div>

          {/* Best Price Highlight */}
          {bestOffer && (
            <div className="bg-gradient-to-r from-green-50 to-emerald-50 rounded-2xl p-6 border border-green-200">
              <p className="text-sm text-green-700 font-medium mb-1">Melhor preço encontrado</p>
              <div className="flex items-baseline gap-3">
                <span className="text-4xl font-extrabold text-green-700">
                  {formatPrice(bestOffer.price)}
                </span>
                {bestOffer.originalPrice && bestOffer.originalPrice > bestOffer.price && (
                  <span className="text-lg text-gray-400 line-through">
                    {formatPrice(bestOffer.originalPrice)}
                  </span>
                )}
              </div>
              <p className="text-sm text-green-600 mt-1">
                na {bestOffer.store.name} {bestOffer.installments && `• ${bestOffer.installments}`}
              </p>
            </div>
          )}

          {/* Specs */}
          {specs && Object.keys(specs).length > 0 && (
            <div className="bg-white rounded-2xl border border-gray-100 p-6">
              <h3 className="font-semibold text-gray-900 mb-3">📋 Especificações</h3>
              <div className="grid grid-cols-2 gap-3">
                {Object.entries(specs).map(([key, value]) => (
                  <div key={key} className="flex flex-col">
                    <span className="text-xs text-gray-500 uppercase tracking-wide">{key}</span>
                    <span className="text-sm font-medium text-gray-900">{value}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* All Offers */}
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              🏪 Comparar ofertas ({product.offers.length} {product.offers.length === 1 ? 'loja' : 'lojas'})
            </h3>
            <div className="space-y-3">
              {inStockOffers.map((offer, i) => (
                <OfferCard
                  key={offer.id}
                  offer={{ ...offer, lastUpdatedAt: offer.lastUpdatedAt.toISOString() } as any}
                  isBest={i === 0}
                />
              ))}
              {outOfStockOffers.map((offer) => (
                <OfferCard
                  key={offer.id}
                  offer={{ ...offer, lastUpdatedAt: offer.lastUpdatedAt.toISOString() } as any}
                />
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Price History & Alert */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <PriceHistoryChart productId={product.id} />
        </div>
        <div>
          <PriceAlertForm productId={product.id} currentPrice={bestOffer?.price || 0} />
        </div>
      </div>
    </div>
  );
}
