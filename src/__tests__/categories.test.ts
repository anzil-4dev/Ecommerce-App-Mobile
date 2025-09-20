import { extractCategories, filterProductsByCategory, filterProductsBySearch, filterProducts } from '../utils/categories';
import { Product } from '../types';

const mockProducts: Product[] = [
  {
    id: '1',
    name: 'iPhone',
    description: 'Apple smartphone',
    price: 999,
    image: 'iphone.jpg',
    category: 'Electronics',
  },
  {
    id: '2',
    name: 'T-Shirt',
    description: 'Cotton t-shirt',
    price: 29,
    image: 'tshirt.jpg',
    category: 'Clothing',
  },
  {
    id: '3',
    name: 'Laptop',
    description: 'Gaming laptop',
    price: 1299,
    image: 'laptop.jpg',
    category: 'Electronics',
  },
  {
    id: '4',
    name: 'Book',
    description: 'Programming book',
    price: 49,
    image: 'book.jpg',
    category: 'Books',
  },
  {
    id: '5',
    name: 'Headphones',
    description: 'Wireless headphones',
    price: 199,
    image: 'headphones.jpg',
    category: 'Electronics',
  },
];

describe('categories utils', () => {
  describe('extractCategories', () => {
    it('should extract unique categories with counts', () => {
      const categories = extractCategories(mockProducts);
      
      expect(categories).toHaveLength(3);
      expect(categories).toEqual([
        { id: 'category_0', name: 'Electronics', count: 3 },
        { id: 'category_1', name: 'Books', count: 1 },
        { id: 'category_2', name: 'Clothing', count: 1 },
      ]);
    });

    it('should handle empty products array', () => {
      const categories = extractCategories([]);
      
      expect(categories).toEqual([]);
    });

    it('should handle products without categories', () => {
      const productsWithoutCategory = mockProducts.map(p => ({ ...p, category: undefined }));
      const categories = extractCategories(productsWithoutCategory);
      
      expect(categories).toEqual([]);
    });

    it('should sort categories by count descending, then by name', () => {
      const products = [
        { ...mockProducts[0], category: 'Zebra' },
        { ...mockProducts[1], category: 'Apple' },
        { ...mockProducts[2], category: 'Apple' },
        { ...mockProducts[3], category: 'Banana' },
      ];
      
      const categories = extractCategories(products);
      
      expect(categories[0].name).toBe('Apple'); // Highest count
      expect(categories[1].name).toBe('Banana'); // Alphabetical
      expect(categories[2].name).toBe('Zebra'); // Alphabetical
    });
  });

  describe('filterProductsByCategory', () => {
    it('should return all products when categoryId is null', () => {
      const filtered = filterProductsByCategory(mockProducts, null);
      
      expect(filtered).toEqual(mockProducts);
    });

    it('should filter products by category', () => {
      const categories = extractCategories(mockProducts);
      const electronicsCategory = categories.find(c => c.name === 'Electronics');
      
      const filtered = filterProductsByCategory(mockProducts, electronicsCategory!.id);
      
      expect(filtered).toHaveLength(3);
      expect(filtered.every(p => p.category === 'Electronics')).toBe(true);
    });

    it('should return empty array for non-existent category', () => {
      const filtered = filterProductsByCategory(mockProducts, 'non-existent');
      
      expect(filtered).toEqual([]);
    });
  });

  describe('filterProductsBySearch', () => {
    it('should return all products when search query is empty', () => {
      const filtered = filterProductsBySearch(mockProducts, '');
      
      expect(filtered).toEqual(mockProducts);
    });

    it('should filter products by name', () => {
      const filtered = filterProductsBySearch(mockProducts, 'iPhone');
      
      expect(filtered).toHaveLength(1);
      expect(filtered[0].name).toBe('iPhone');
    });

    it('should filter products by description', () => {
      const filtered = filterProductsBySearch(mockProducts, 'gaming');
      
      expect(filtered).toHaveLength(1);
      expect(filtered[0].name).toBe('Laptop');
    });

    it('should filter products by category', () => {
      const filtered = filterProductsBySearch(mockProducts, 'electronics');
      
      expect(filtered).toHaveLength(3);
      expect(filtered.every(p => p.category === 'Electronics')).toBe(true);
    });

    it('should be case insensitive', () => {
      const filtered = filterProductsBySearch(mockProducts, 'IPHONE');
      
      expect(filtered).toHaveLength(1);
      expect(filtered[0].name).toBe('iPhone');
    });

    it('should return empty array for no matches', () => {
      const filtered = filterProductsBySearch(mockProducts, 'xyz');
      
      expect(filtered).toEqual([]);
    });
  });

  describe('filterProducts', () => {
    it('should apply both category and search filters', () => {
      const categories = extractCategories(mockProducts);
      const electronicsCategory = categories.find(c => c.name === 'Electronics');
      
      const filtered = filterProducts(mockProducts, 'phone', electronicsCategory!.id);
      
      expect(filtered).toHaveLength(1);
      expect(filtered[0].name).toBe('iPhone');
    });

    it('should return all products when no filters applied', () => {
      const filtered = filterProducts(mockProducts, '', null);
      
      expect(filtered).toEqual(mockProducts);
    });

    it('should return empty array when no matches', () => {
      const filtered = filterProducts(mockProducts, 'xyz', null);
      
      expect(filtered).toEqual([]);
    });
  });
});
