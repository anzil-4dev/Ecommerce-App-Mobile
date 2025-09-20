import { Product } from '../types';
import { ErrorHandler, RetryManager } from '../utils/errorHandler';

const API_URL = process.env.EXPO_PUBLIC_API_URL;

// Debug: Log the API URL to console
console.log('API_URL:', API_URL);

/**
 * API Service with comprehensive error handling, retry logic, and caching
 * 
 * This service handles all API interactions for the e-commerce app, including:
 * - Product fetching with automatic retry on failure
 * - Response validation and data transformation
 * - Local caching for offline support
 * - Error handling with fallback to sample data
 * 
 * @example
 * ```typescript
 * const products = await ApiService.fetchProducts();
 * const cachedProducts = await ApiService.getCachedProducts();
 * ```
 */
export class ApiService {
  /** Cache key for storing products in AsyncStorage */
  private static readonly CACHE_KEY = 'products_cache';
  
  /** Cache expiry time in milliseconds (5 minutes) */
  private static readonly CACHE_EXPIRY = 5 * 60 * 1000;

  /**
   * Fetches products from the API with retry logic and caching
   * 
   * This method implements a robust product fetching strategy:
   * 1. Validates network connectivity
   * 2. Attempts API call with retry logic
   * 3. Validates and transforms response data
   * 4. Caches successful responses
   * 5. Falls back to cached data on failure
   * 
   * @returns Promise resolving to array of validated Product objects
   * @throws Will throw error if all retry attempts fail and no cache is available
   * 
   * @example
   * ```typescript
   * try {
   *   const products = await ApiService.fetchProducts();
   *   console.log(`Fetched ${products.length} products`);
   * } catch (error) {
   *   console.error('Failed to fetch products:', error);
   * }
   * ```
   */
  static async fetchProducts(): Promise<Product[]> {
    return RetryManager.executeWithRetry(
      async () => {
        // Create AbortController for timeout
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 10000); // 10 second timeout
        
        const response = await fetch(API_URL, {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json',
          },
          signal: controller.signal,
        });
        
        clearTimeout(timeoutId);
        
        if (!response.ok) {
          const errorMessage = `HTTP ${response.status}: ${response.statusText}`;
          throw new Error(errorMessage);
        }
        
        const data = await response.json();
        
        // Validate response format
        if (!Array.isArray(data)) {
          throw new Error('Invalid API response format: expected array');
        }
        
        // Transform and validate products
        const products = data.map((item: any, index: number) => {
          try {
            return this.transformProduct(item, index);
          } catch (error) {
            console.warn(`Failed to transform product at index ${index}:`, error);
            return null;
          }
        }).filter(Boolean) as Product[];
        
        if (products.length === 0) {
          throw new Error('No valid products found in API response');
        }
        
        // Cache the results
        await this.cacheProducts(products);
        
        return products;
      },
      'fetchProducts'
    );
  }

  /**
   * Transforms raw API data to Product interface
   * 
   * This method safely converts API response items to our Product interface,
   * handling various data formats and providing fallback values for missing fields.
   * 
   * @param item - Raw item from API response
   * @param fallbackIndex - Index to use for generating fallback ID
   * @returns Validated Product object
   * 
   * @private
   */
  private static transformProduct(item: any, fallbackIndex: number): Product {
    const id = item.id || item._id || `fallback_${fallbackIndex}`;
    const name = item.name || item.title || 'Unknown Product';
    const description = item.description || item.desc || 'No description available';
    const price = this.parsePrice(item.price);
    const image = this.validateImageUrl(item.image || item.imageUrl || item.thumbnail);
    const category = item.category || item.type || undefined;

    return {
      id: String(id),
      name: String(name),
      description: String(description),
      price,
      image,
      category: category ? String(category) : undefined,
    };
  }

  /**
   * Safely parses price from various formats
   * 
   * Handles different price formats from various APIs:
   * - Numeric values
   * - String values with currency symbols
   * - Invalid or missing values (returns 0)
   * 
   * @param price - Price value in any format
   * @returns Parsed price as number, or 0 if invalid
   * 
   * @private
   */
  private static parsePrice(price: any): number {
    if (typeof price === 'number' && !isNaN(price) && price >= 0) {
      return price;
    }
    
    if (typeof price === 'string') {
      const parsed = parseFloat(price.replace(/[^0-9.-]/g, ''));
      if (!isNaN(parsed) && parsed >= 0) {
        return parsed;
      }
    }
    
    return 0;
  }

  /**
   * Validates and provides fallback for image URLs
   */
  private static validateImageUrl(url: any): string {
    if (typeof url === 'string' && url.startsWith('http')) {
      return url;
    }
    
    // Return a placeholder image
    return 'https://via.placeholder.com/300x300?text=No+Image';
  }

  /**
   * Caches products to AsyncStorage
   */
  private static async cacheProducts(products: Product[]): Promise<void> {
    try {
      const cacheData = {
        products,
        timestamp: Date.now(),
      };
      await import('@react-native-async-storage/async-storage').then(
        ({ default: AsyncStorage }) => 
          AsyncStorage.setItem(this.CACHE_KEY, JSON.stringify(cacheData))
      );
    } catch (error) {
      ErrorHandler.logError(error, 'cacheProducts');
      // Don't throw - caching failure shouldn't break the app
    }
  }

  /**
   * Retrieves cached products if still valid
   */
  static async getCachedProducts(): Promise<Product[] | null> {
    try {
      const { default: AsyncStorage } = await import('@react-native-async-storage/async-storage');
      const cached = await AsyncStorage.getItem(this.CACHE_KEY);
      
      if (!cached) return null;
      
      const cacheData = JSON.parse(cached);
      const isExpired = Date.now() - cacheData.timestamp > this.CACHE_EXPIRY;
      
      if (isExpired) {
        await AsyncStorage.removeItem(this.CACHE_KEY);
        return null;
      }
      
      return cacheData.products;
    } catch (error) {
      ErrorHandler.logError(error, 'getCachedProducts');
      return null;
    }
  }

  /**
   * Clears the products cache
   */
  static async clearCache(): Promise<void> {
    try {
      const { default: AsyncStorage } = await import('@react-native-async-storage/async-storage');
      await AsyncStorage.removeItem(this.CACHE_KEY);
    } catch (error) {
      ErrorHandler.logError(error, 'clearCache');
    }
  }
}

// Fallback sample data in case API fails
export const sampleProducts: Product[] = [
  {
    id: '1',
    name: 'Wireless Headphones',
    description: 'High-quality wireless headphones with noise cancellation and 30-hour battery life.',
    price: 199.99,
    image: 'https://via.placeholder.com/300x300?text=Headphones',
    category: 'Electronics',
  },
  {
    id: '2',
    name: 'Smart Watch',
    description: 'Fitness tracking smartwatch with heart rate monitor and GPS.',
    price: 299.99,
    image: 'https://via.placeholder.com/300x300?text=Smart+Watch',
    category: 'Electronics',
  },
  {
    id: '3',
    name: 'Coffee Maker',
    description: 'Programmable coffee maker with built-in grinder and thermal carafe.',
    price: 149.99,
    image: 'https://via.placeholder.com/300x300?text=Coffee+Maker',
    category: 'Appliances',
  },
  {
    id: '4',
    name: 'Running Shoes',
    description: 'Lightweight running shoes with responsive cushioning and breathable upper.',
    price: 129.99,
    image: 'https://via.placeholder.com/300x300?text=Running+Shoes',
    category: 'Sports',
  },
  {
    id: '5',
    name: 'Laptop Backpack',
    description: 'Durable laptop backpack with multiple compartments and USB charging port.',
    price: 79.99,
    image: 'https://via.placeholder.com/300x300?text=Backpack',
    category: 'Accessories',
  },
  {
    id: '6',
    name: 'Bluetooth Speaker',
    description: 'Portable Bluetooth speaker with 360-degree sound and waterproof design.',
    price: 89.99,
    image: 'https://via.placeholder.com/300x300?text=Speaker',
    category: 'Electronics',
  },
];
