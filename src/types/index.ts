export interface ProductType {
  id: string;
  name: string;
  slug: string;
  ean: string | null;
  brand: string;
  category: string;
  imageUrl: string;
  specs: Record<string, string> | null;
  createdAt: string;
  updatedAt: string;
  offers?: OfferType[];
  _count?: { offers: number };
  bestPrice?: number;
  originalPrice?: number;
  discount?: number;
  storeCount?: number;
}

export interface StoreType {
  id: string;
  name: string;
  logoUrl: string;
  baseUrl: string;
  affiliateParams: string | null;
}

export interface OfferType {
  id: string;
  productId: string;
  storeId: string;
  price: number;
  originalPrice: number | null;
  installments: string | null;
  url: string;
  inStock: boolean;
  lastUpdatedAt: string;
  store?: StoreType;
  product?: ProductType;
}

export interface PriceHistoryType {
  id: string;
  offerId: string;
  price: number;
  recordedAt: string;
}

export interface PriceAlertType {
  id: string;
  productId: string;
  userEmail: string;
  targetPrice: number;
  active: boolean;
  createdAt: string;
}

export interface SearchFilters {
  q?: string;
  category?: string;
  brand?: string;
  minPrice?: number;
  maxPrice?: number;
  store?: string;
  inStock?: boolean;
  sort?: 'price_asc' | 'price_desc' | 'relevance' | 'discount';
  page?: number;
  limit?: number;
}

export interface SearchResult {
  products: ProductType[];
  total: number;
  page: number;
  totalPages: number;
  filters: {
    categories: string[];
    brands: string[];
    stores: StoreType[];
    priceRange: { min: number; max: number };
  };
}
