import { Product, Category } from '../types';

/**
 * Extracts unique categories from products and creates category objects with counts
 */
export const extractCategories = (products: Product[]): Category[] => {
  const categoryMap = new Map<string, number>();
  
  // Count products per category
  products.forEach(product => {
    if (product.category) {
      const count = categoryMap.get(product.category) || 0;
      categoryMap.set(product.category, count + 1);
    }
  });
  
  // Convert to Category array
  const categories: Category[] = Array.from(categoryMap.entries()).map(
    ([name, count], index) => ({
      id: `category_${index}`,
      name,
      count,
    })
  );
  
  // Sort by count (descending) then by name
  return categories.sort((a, b) => {
    if (b.count !== a.count) {
      return b.count - a.count;
    }
    return a.name.localeCompare(b.name);
  });
};

/**
 * Filters products by category
 */
export const filterProductsByCategory = (
  products: Product[],
  categoryId: string | null
): Product[] => {
  if (!categoryId) {
    return products;
  }
  
  // Find category name by ID
  const categories = extractCategories(products);
  const selectedCategory = categories.find(cat => cat.id === categoryId);
  
  if (!selectedCategory) {
    return products;
  }
  
  return products.filter(product => product.category === selectedCategory.name);
};

/**
 * Filters products by search query
 */
export const filterProductsBySearch = (
  products: Product[],
  searchQuery: string
): Product[] => {
  if (!searchQuery.trim()) {
    return products;
  }
  
  const query = searchQuery.toLowerCase();
  return products.filter(product =>
    product.name.toLowerCase().includes(query) ||
    product.description.toLowerCase().includes(query) ||
    (product.category && product.category.toLowerCase().includes(query))
  );
};

/**
 * Combines category and search filtering
 */
export const filterProducts = (
  products: Product[],
  searchQuery: string,
  selectedCategory: string | null
): Product[] => {
  let filtered = products;
  
  // Apply category filter first
  filtered = filterProductsByCategory(filtered, selectedCategory);
  
  // Then apply search filter
  filtered = filterProductsBySearch(filtered, searchQuery);
  
  return filtered;
};
