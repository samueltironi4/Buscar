import type { StoreConnector, ScrapedProduct } from './base';

/**
 * Loja C Connector - SuperOfertas (Mock Data)
 *
 * Simulates an aggressive discount store with generally lower prices.
 */

const MOCK_PRODUCTS: ScrapedProduct[] = [
  {
    name: 'iPhone 15 Pro Max 256GB',
    ean: '0194253397120',
    price: 7759,
    originalPrice: 8923,
    installments: '12x de R$ 646,58 sem juros',
    url: 'https://superofertas.example.com/item/iphone-15-pro-max',
    inStock: true,
    brand: 'Apple',
    category: 'Smartphones',
  },
  {
    name: 'AirPods Pro 2ª Geração USB-C',
    ean: '0194253415336',
    price: 1745,
    originalPrice: 2007,
    installments: '12x de R$ 145,42 sem juros',
    url: 'https://superofertas.example.com/item/airpods-pro-2',
    inStock: true,
    brand: 'Apple',
    category: 'Fones de Ouvido',
  },
  {
    name: 'Samsung Smart TV 55" 4K Neo QLED QN55QN85B',
    ean: '7892509115209',
    price: 4170,
    originalPrice: 4796,
    installments: '12x de R$ 347,50 sem juros',
    url: 'https://superofertas.example.com/item/samsung-55-qled',
    inStock: true,
    brand: 'Samsung',
    category: 'TVs',
  },
  {
    name: 'iPad Air M2 11" 128GB Wi-Fi',
    ean: '0194253354727',
    price: 5334,
    originalPrice: 6134,
    installments: '12x de R$ 444,50 sem juros',
    url: 'https://superofertas.example.com/item/ipad-air-m2',
    inStock: true,
    brand: 'Apple',
    category: 'Tablets',
  },
  {
    name: 'JBL Charge 5 Bluetooth Preto',
    ean: '6925281982378',
    price: 872,
    originalPrice: 1003,
    installments: '12x de R$ 72,67 sem juros',
    url: 'https://superofertas.example.com/item/jbl-charge-5',
    inStock: true,
    brand: 'JBL',
    category: 'Caixas de Som',
  },
  {
    name: 'Logitech MX Master 3S Mouse Sem Fio',
    ean: '5099206103115',
    price: 533,
    originalPrice: 613,
    installments: '12x de R$ 44,42 sem juros',
    url: 'https://superofertas.example.com/item/mx-master-3s',
    inStock: true,
    brand: 'Logitech',
    category: 'Periféricos',
  },
];

export class LojaCConnector implements StoreConnector {
  storeId = 'superofertas';
  storeName = 'SuperOfertas';

  async fetchProducts(options?: { query?: string; category?: string }): Promise<ScrapedProduct[]> {
    await new Promise((r) => setTimeout(r, 80 + Math.random() * 150));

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
      price: Math.round(p.price * (0.96 + Math.random() * 0.08) * 100) / 100,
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
