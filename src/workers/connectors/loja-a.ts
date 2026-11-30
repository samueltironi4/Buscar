import type { StoreConnector, ScrapedProduct } from './base';

/**
 * Loja A Connector - TechStore (Mock Data)
 *
 * Simulates fetching product data from a tech store.
 * In production, this would use Cheerio/Playwright to scrape
 * or call the store's API.
 */

const MOCK_PRODUCTS: ScrapedProduct[] = [
  {
    name: 'iPhone 15 Pro Max 256GB',
    ean: '0194253397120',
    price: 7999,
    originalPrice: 9199,
    installments: '12x de R$ 666,58',
    url: 'https://techstore.example.com/produto/iphone-15-pro-max',
    inStock: true,
    brand: 'Apple',
    category: 'Smartphones',
  },
  {
    name: 'Samsung Galaxy S24 Ultra 256GB',
    ean: '8806095363820',
    price: 7499,
    originalPrice: 8624,
    installments: '12x de R$ 624,92',
    url: 'https://techstore.example.com/produto/galaxy-s24-ultra',
    inStock: true,
    brand: 'Samsung',
    category: 'Smartphones',
  },
  {
    name: 'MacBook Air M3 15" 16GB 512GB',
    ean: '0195949188954',
    price: 12999,
    originalPrice: 14949,
    installments: '12x de R$ 1.083,25',
    url: 'https://techstore.example.com/produto/macbook-air-m3',
    inStock: true,
    brand: 'Apple',
    category: 'Notebooks',
  },
  {
    name: 'Sony WH-1000XM5 Preto',
    ean: '4548736132351',
    price: 1899,
    originalPrice: 2184,
    installments: '12x de R$ 158,25',
    url: 'https://techstore.example.com/produto/wh-1000xm5',
    inStock: true,
    brand: 'Sony',
    category: 'Fones de Ouvido',
  },
  {
    name: 'PlayStation 5 Slim 1TB',
    ean: '7119020175823',
    price: 3699,
    originalPrice: 4254,
    installments: '12x de R$ 308,25',
    url: 'https://techstore.example.com/produto/ps5-slim',
    inStock: true,
    brand: 'Sony',
    category: 'Consoles',
  },
];

export class LojaAConnector implements StoreConnector {
  storeId = 'techstore';
  storeName = 'TechStore';

  async fetchProducts(options?: { query?: string; category?: string }): Promise<ScrapedProduct[]> {
    // Simulate API latency
    await new Promise((r) => setTimeout(r, 100 + Math.random() * 200));

    let products = [...MOCK_PRODUCTS];

    if (options?.query) {
      const q = options.query.toLowerCase();
      products = products.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.brand?.toLowerCase().includes(q) ||
          p.category?.toLowerCase().includes(q)
      );
    }

    if (options?.category) {
      products = products.filter((p) => p.category === options.category);
    }

    // Add some random price variation to simulate real-time data
    return products.map((p) => ({
      ...p,
      price: Math.round(p.price * (0.98 + Math.random() * 0.04) * 100) / 100,
    }));
  }

  async fetchProduct(identifier: string): Promise<ScrapedProduct | null> {
    const products = await this.fetchProducts();
    return products.find((p) => p.ean === identifier || p.url.includes(identifier)) || null;
  }

  async healthCheck(): Promise<boolean> {
    return true;
  }
}
