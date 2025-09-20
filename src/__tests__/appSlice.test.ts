import appReducer, { 
  toggleFavorite, 
  setSearchQuery, 
  clearError,
  setSelectedCategory,
  addToCart,
  removeFromCart,
  updateCartItemQuantity,
  clearCart,
  setOfflineStatus,
  setLastSyncTime
} from '../store/slices/appSlice';
import { AppState, Product, CartItem } from '../types';

const mockProduct: Product = {
  id: '1',
  name: 'Test Product',
  description: 'Test Description',
  price: 99.99,
  image: 'test.jpg',
  category: 'Electronics',
};

const mockCartItem: CartItem = {
  id: 'cart_1',
  productId: '1',
  quantity: 1,
  product: mockProduct,
};

const initialState: AppState = {
  products: [],
  favorites: [],
  isLoading: false,
  error: null,
  searchQuery: '',
  selectedCategory: null,
  cart: [],
  isOffline: false,
  lastSyncTime: null,
};

describe('appSlice', () => {
  it('should return the initial state', () => {
    expect(appReducer(undefined, { type: 'unknown' })).toEqual(initialState);
  });

  it('should handle toggleFavorite - add to favorites', () => {
    const state = { ...initialState, favorites: [] };
    const action = toggleFavorite('product1');
    const newState = appReducer(state, action);
    
    expect(newState.favorites).toEqual(['product1']);
  });

  it('should handle toggleFavorite - remove from favorites', () => {
    const state = { ...initialState, favorites: ['product1', 'product2'] };
    const action = toggleFavorite('product1');
    const newState = appReducer(state, action);
    
    expect(newState.favorites).toEqual(['product2']);
  });

  it('should handle toggleFavorite - add to existing favorites', () => {
    const state = { ...initialState, favorites: ['product1'] };
    const action = toggleFavorite('product2');
    const newState = appReducer(state, action);
    
    expect(newState.favorites).toEqual(['product1', 'product2']);
  });

  it('should handle setSearchQuery', () => {
    const state = { ...initialState, searchQuery: '' };
    const action = setSearchQuery('test search');
    const newState = appReducer(state, action);
    
    expect(newState.searchQuery).toBe('test search');
  });

  it('should handle clearError', () => {
    const state = { ...initialState, error: 'Some error message' };
    const action = clearError();
    const newState = appReducer(state, action);
    
    expect(newState.error).toBeNull();
  });

  it('should handle fetchProducts.pending', () => {
    const state = { ...initialState, isLoading: false, error: 'Previous error' };
    const action = { type: 'app/fetchProducts/pending' };
    const newState = appReducer(state, action);
    
    expect(newState.isLoading).toBe(true);
    expect(newState.error).toBeNull();
  });

  it('should handle fetchProducts.fulfilled', () => {
    const mockProducts = [
      { id: '1', name: 'Product 1', description: 'Desc 1', price: 10, image: 'img1' },
      { id: '2', name: 'Product 2', description: 'Desc 2', price: 20, image: 'img2' },
    ];
    const state = { ...initialState, isLoading: true };
    const action = { 
      type: 'app/fetchProducts/fulfilled', 
      payload: { products: mockProducts, fromCache: false }
    };
    const newState = appReducer(state, action);
    
    expect(newState.isLoading).toBe(false);
    expect(newState.products).toEqual(mockProducts);
    expect(newState.error).toBeNull();
  });

  it('should handle fetchProducts.rejected', () => {
    const state = { ...initialState, isLoading: true };
    const action = { 
      type: 'app/fetchProducts/rejected', 
      payload: 'Network error' 
    };
    const newState = appReducer(state, action);
    
    expect(newState.isLoading).toBe(false);
    expect(newState.error).toContain('Unknown error occurred');
  });

  it('should handle setSelectedCategory', () => {
    const state = { ...initialState, selectedCategory: null };
    const action = setSelectedCategory('electronics');
    const newState = appReducer(state, action);
    
    expect(newState.selectedCategory).toBe('electronics');
  });

  it('should handle addToCart - new item', () => {
    const state = { ...initialState, cart: [] };
    const action = addToCart({ product: mockProduct, quantity: 2 });
    const newState = appReducer(state, action);
    
    expect(newState.cart).toHaveLength(1);
    expect(newState.cart[0].productId).toBe('1');
    expect(newState.cart[0].quantity).toBe(2);
  });

  it('should handle addToCart - existing item', () => {
    const state = { ...initialState, cart: [mockCartItem] };
    const action = addToCart({ product: mockProduct, quantity: 1 });
    const newState = appReducer(state, action);
    
    expect(newState.cart).toHaveLength(1);
    expect(newState.cart[0].quantity).toBe(2);
  });

  it('should handle removeFromCart', () => {
    const state = { ...initialState, cart: [mockCartItem] };
    const action = removeFromCart('cart_1');
    const newState = appReducer(state, action);
    
    expect(newState.cart).toHaveLength(0);
  });

  it('should handle updateCartItemQuantity', () => {
    const state = { ...initialState, cart: [mockCartItem] };
    const action = updateCartItemQuantity({ cartItemId: 'cart_1', quantity: 5 });
    const newState = appReducer(state, action);
    
    expect(newState.cart[0].quantity).toBe(5);
  });

  it('should handle updateCartItemQuantity - remove when quantity is 0', () => {
    const state = { ...initialState, cart: [mockCartItem] };
    const action = updateCartItemQuantity({ cartItemId: 'cart_1', quantity: 0 });
    const newState = appReducer(state, action);
    
    expect(newState.cart).toHaveLength(0);
  });

  it('should handle clearCart', () => {
    const state = { ...initialState, cart: [mockCartItem] };
    const action = clearCart();
    const newState = appReducer(state, action);
    
    expect(newState.cart).toHaveLength(0);
  });

  it('should handle setOfflineStatus', () => {
    const state = { ...initialState, isOffline: false };
    const action = setOfflineStatus(true);
    const newState = appReducer(state, action);
    
    expect(newState.isOffline).toBe(true);
  });

  it('should handle setLastSyncTime', () => {
    const timestamp = Date.now();
    const state = { ...initialState, lastSyncTime: null };
    const action = setLastSyncTime(timestamp);
    const newState = appReducer(state, action);
    
    expect(newState.lastSyncTime).toBe(timestamp);
  });
});
