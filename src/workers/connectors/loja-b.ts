import type { StoreConnector, ScrapedProduct } from './base';

/**
 * Loja B Connector - MegaShop (Mock Data)
 *
 * Simulates a store with slightly higher prices and occasional stock issues.
 */

const MOCK_PRODUCTS: ScrapedProduct[] = [
  {
    name: 'iPhone 15 Pro Max 256GB',
    ean: '0194253397120',
    price: 8399,
    originalPrice: 9659,
    installments: '10x de R$ 839,90',
    url: 'https://megashop.example.com/p/iphone-15-pro-max',
    inStock: true,
    brand: 'Apple',
    category: 'Smartphones',
  },
  {
    name: 'Samsung Galaxy S24 Ultra 256GB',
    ean: '8806095363820',
    price: 7874,
    originalPrice: 9055,
    installments: '10x de R$ 787,40',
    url: 'https://megashop.example.com/p/galaxy-s24-ultra',
    inStock: true,
    brand: 'Samsung',
    category: 'Smartphones',
  },
  {
    name: 'Dell Inspiron 15 i5-1335U 16GB 512GB',
    ean: '7899992123456',
    price: 4094,
    originalPrice: 4708,
    installments: '10x de R$ 409,40',
    url: 'https://megashop.example.com/p/dell-inspiron-15',
    inStock: true,
    brand: 'Dell',
    category: 'Notebooks',
  },
  {
    name: 'Xbox Series X 1TB',
    ean: '8896630574',
    price: 3674,
    originalPrice: 4225,
    installments: '10x de R$ 367,40',
    url: 'https://megashop.example.com/p/xbox-series-x',
    inStock: false,
    brand: 'Microsoft',
    category: 'Consoles',
  },
  {
    name: 'LG Smart TV 65" 4K OLED OLED65C3',
    ean: '7893489265889',
    price: 7874,
    originalPrice: 9055,
    installments: '10x de R$ 787,40',
    url: 'https://megashop.example.com/p/lg-oled65c3',
    inStock: true,
    brand: 'LG',
    category: 'TVs',
  },
];

export class LojaBConnector implements StoreConnector {
  storeId = 'megashop';
  storeName = 'MegaShop';

  async fetchProducts(options?: { query?: string; category?: string }): Promise<ScrapedProduct[]> {
    await new Promise((r) => setTimeout(r, 150 + Math.random() * 250));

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

    return products.map((p) => ({
      ...p,
      price: Math.round(p.price * (0.97 + Math.random() * 0.06) * 100) / 100,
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
