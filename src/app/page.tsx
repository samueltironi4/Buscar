import SearchBar from '@/components/SearchBar';
import ProductCard from '@/components/ProductCard';
import { prisma } from '@/lib/prisma';

export default async function HomePage() {
  // Fetch featured products (best deals)
  const products = await prisma.product.findMany({
    include: {
      offers: {
        include: { store: true },
        orderBy: { price: 'asc' },
        where: { inStock: true },
      },
    },
    take: 8,
    orderBy: { updatedAt: 'desc' },
  });

  const enrichedProducts = products.map((product) => {
    const bestOffer = product.offers[0];
    return {
      ...product,
      bestPrice: bestOffer?.price || null,
      originalPrice: bestOffer?.originalPrice || null,
      discount: bestOffer?.originalPrice
        ? Math.round(((bestOffer.originalPrice - bestOffer.price) / bestOffer.originalPrice) * 100)
        : 0,
      storeCount: new Set(product.offers.map((o) => o.storeId)).size,
      createdAt: product.createdAt.toISOString(),
      updatedAt: product.updatedAt.toISOString(),
      offers: product.offers.map((o) => ({
        ...o,
        lastUpdatedAt: o.lastUpdatedAt.toISOString(),
      })),
    };
  });

  // Get categories for quick links
  const categories = await prisma.product.findMany({
    select: { category: true },
    distinct: ['category'],
    orderBy: { category: 'asc' },
  });

  const categoryIcons: Record<string, string> = {
    Smartphones: '📱',
    Notebooks: '💻',
    'Fones de Ouvido': '🎧',
    Consoles: '🎮',
    TVs: '📺',
    Tablets: '📋',
    Smartwatches: '⌚',
    'Caixas de Som': '🔊',
    Periféricos: '🖱️',
  };

  return (
    <div>
      {/* Hero Section */}
      <section className="relative bg-gradient-to-br from-primary-600 via-primary-700 to-primary-900 text-white">
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAiIGhlaWdodD0iMjAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PGRlZnM+PHBhdHRlcm4gaWQ9ImEiIHBhdHRlcm5Vbml0cz0idXNlclNwYWNlT25Vc2UiIHdpZHRoPSIyMCIgaGVpZ2h0PSIyMCI+PHBhdGggZD0iTTAgMGgyMHYyMEgweiIgZmlsbD0ibm9uZSIvPjxjaXJjbGUgY3g9IjEiIGN5PSIxIiByPSIxIiBmaWxsPSJyZ2JhKDI1NSwyNTUsMjU1LDAuMDUpIi8+PC9wYXR0ZXJuPjwvZGVmcz48cmVjdCBmaWxsPSJ1cmwoI2EpIiB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIi8+PC9zdmc+')] opacity-50" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-24 text-center">
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-extrabold mb-4 tracking-tight">
            Compare preços.
            <br />
            <span className="text-amber-300">Economize de verdade.</span>
          </h1>
          <p className="text-lg md:text-xl text-blue-100 mb-8 max-w-2xl mx-auto">
            Pesquise produtos, compare ofertas de diversas lojas e acompanhe o histórico de preços em tempo real.
          </p>
          <SearchBar />
        </div>
      </section>

      {/* Categories */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="flex flex-wrap justify-center gap-3">
          {categories.map((c) => (
            <a
              key={c.category}
              href={`/busca?category=${encodeURIComponent(c.category)}`}
              className="flex items-center gap-2 px-4 py-2 bg-white rounded-full border border-gray-200 hover:border-primary-300 hover:bg-primary-50 hover:shadow-sm transition-all text-sm text-gray-700 font-medium"
            >
              <span>{categoryIcons[c.category] || '📦'}</span>
              {c.category}
            </a>
          ))}
        </div>
      </section>

      {/* Featured Products */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-gray-900">🔥 Destaques</h2>
          <a
            href="/busca"
            className="text-sm text-primary-600 hover:text-primary-700 font-medium"
          >
            Ver todos →
          </a>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {enrichedProducts.map((product) => (
            <ProductCard key={product.id} product={product as any} />
          ))}
        </div>
      </section>

      {/* Stats */}
      <section className="bg-white border-t border-gray-100 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
            <div>
              <p className="text-3xl font-bold text-primary-600">15+</p>
              <p className="text-sm text-gray-500 mt-1">Produtos</p>
            </div>
            <div>
              <p className="text-3xl font-bold text-primary-600">3</p>
              <p className="text-sm text-gray-500 mt-1">Lojas parceiras</p>
            </div>
            <div>
              <p className="text-3xl font-bold text-primary-600">45+</p>
              <p className="text-sm text-gray-500 mt-1">Ofertas</p>
            </div>
            <div>
              <p className="text-3xl font-bold text-primary-600">24/7</p>
              <p className="text-sm text-gray-500 mt-1">Monitoramento</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
