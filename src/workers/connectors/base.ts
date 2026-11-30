/**
 * StoreConnector Interface
 *
 * Base interface for all store connectors. Each new store should implement
 * this interface with its own scraping/API logic.
 *
 * To add a new store:
 * 1. Create a new file in src/workers/connectors/ (e.g., nova-loja.ts)
 * 2. Implement the StoreConnector interface
 * 3. Register the connector in collector.ts
 */

export interface ScrapedProduct {
  /** Product name as displayed in the store */
  name: string;
  /** EAN/GTIN code if available */
  ean?: string;
  /** Current price in BRL */
  price: number;
  /** Original price (before discount) if available */
  originalPrice?: number;
  /** Installment info string (e.g., "12x de R$ 99,90") */
  installments?: string;
  /** Direct URL to the product page */
  url: string;
  /** Whether the product is in stock */
  inStock: boolean;
  /** Product image URL */
  imageUrl?: string;
  /** Brand name */
  brand?: string;
  /** Category */
  category?: string;
}

export interface StoreConnector {
  /** Unique store identifier */
  storeId: string;
  /** Display name of the store */
  storeName: string;

  /**
   * Fetch products from the store.
   * Can be filtered by search query or category.
   */
  fetchProducts(options?: {
    query?: string;
    category?: string;
    page?: number;
    limit?: number;
  }): Promise<ScrapedProduct[]>;

  /**
   * Fetch a specific product by its URL or identifier.
   */
  fetchProduct(identifier: string): Promise<ScrapedProduct | null>;

  /**
   * Check if the connector is healthy/reachable.
   */
  healthCheck(): Promise<boolean>;
}
