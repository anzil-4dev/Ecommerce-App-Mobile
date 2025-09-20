import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { Product, AppState, CartItem, Category, ErrorState } from '../../types';
import { ApiService, sampleProducts } from '../../services/api';
import { ErrorHandler } from '../../utils/errorHandler';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Network from 'expo-network';

const FAVORITES_STORAGE_KEY = 'favorites';
const CART_STORAGE_KEY = 'cart';

/**
 * Async thunk to check network connectivity
 * 
 * Uses Expo Network API to determine if the device has an active internet connection.
 * This is used to show offline indicators and determine whether to use cached data.
 * 
 * @returns Promise resolving to boolean indicating internet connectivity
 */
export const checkNetworkStatus = createAsyncThunk(
  'app/checkNetworkStatus',
  async () => {
    try {
      const networkState = await Network.getNetworkStateAsync();
      return networkState.isConnected && networkState.isInternetReachable;
    } catch (error) {
      ErrorHandler.logError(error, 'checkNetworkStatus');
      return false;
    }
  }
);

/**
 * Async thunk to fetch products with enhanced error handling
 * 
 * This thunk implements a comprehensive product fetching strategy:
 * 1. Checks network connectivity
 * 2. Attempts to fetch from API if online
 * 3. Falls back to cached data if offline or API fails
 * 4. Uses sample data as last resort
 * 5. Handles all errors gracefully with user-friendly messages
 * 
 * @returns Promise resolving to object with products and cache status
 */
export const fetchProducts = createAsyncThunk(
  'app/fetchProducts',
  async (_, { rejectWithValue, dispatch }) => {
    try {
      // Check network status first
      const isOnline = await dispatch(checkNetworkStatus()).unwrap();
      
      if (!isOnline) {
        // Try to get cached products when offline
        const cachedProducts = await ApiService.getCachedProducts();
        if (cachedProducts) {
          return { products: cachedProducts, fromCache: true };
        }
        throw new Error('No internet connection and no cached data available');
      }
      
      const products = await ApiService.fetchProducts();
      return { products, fromCache: false };
    } catch (error) {
      const errorState = ErrorHandler.createErrorState(error, 'fetchProducts');
      
      // Try to get cached products as fallback
      try {
        const cachedProducts = await ApiService.getCachedProducts();
        if (cachedProducts) {
          return { products: cachedProducts, fromCache: true };
        }
      } catch (cacheError) {
        ErrorHandler.logError(cacheError, 'fetchProducts cache fallback');
      }
      
      // Last resort: use sample data
      return { products: sampleProducts, fromCache: false };
    }
  }
);

// Async thunk to load favorites from storage
export const loadFavorites = createAsyncThunk(
  'app/loadFavorites',
  async (_, { rejectWithValue }) => {
    try {
      const favoritesJson = await AsyncStorage.getItem(FAVORITES_STORAGE_KEY);
      return favoritesJson ? JSON.parse(favoritesJson) : [];
    } catch (error) {
      console.error('Error loading favorites:', error);
      return rejectWithValue('Failed to load favorites');
    }
  }
);

// Async thunk to save favorites to storage
export const saveFavorites = createAsyncThunk(
  'app/saveFavorites',
  async (favorites: string[], { rejectWithValue }) => {
    try {
      await AsyncStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify(favorites));
      return favorites;
    } catch (error) {
      console.error('Error saving favorites:', error);
      return rejectWithValue('Failed to save favorites');
    }
  }
);

// Async thunk to load cart from storage
export const loadCart = createAsyncThunk(
  'app/loadCart',
  async (_, { rejectWithValue }) => {
    try {
      const cartJson = await AsyncStorage.getItem(CART_STORAGE_KEY);
      return cartJson ? JSON.parse(cartJson) : [];
    } catch (error) {
      ErrorHandler.logError(error, 'loadCart');
      return rejectWithValue('Failed to load cart');
    }
  }
);

// Async thunk to save cart to storage
export const saveCart = createAsyncThunk(
  'app/saveCart',
  async (cart: CartItem[], { rejectWithValue }) => {
    try {
      await AsyncStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
      return cart;
    } catch (error) {
      ErrorHandler.logError(error, 'saveCart');
      return rejectWithValue('Failed to save cart');
    }
  }
);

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

const appSlice = createSlice({
  name: 'app',
  initialState,
  reducers: {
    setSearchQuery: (state, action: PayloadAction<string>) => {
      state.searchQuery = action.payload;
    },
    setSelectedCategory: (state, action: PayloadAction<string | null>) => {
      state.selectedCategory = action.payload;
    },
    clearError: (state) => {
      state.error = null;
    },
    toggleFavorite: (state, action: PayloadAction<string>) => {
      const productId = action.payload;
      const index = state.favorites.indexOf(productId);
      
      if (index > -1) {
        state.favorites.splice(index, 1);
      } else {
        state.favorites.push(productId);
      }
    },
    addToCart: (state, action: PayloadAction<{ product: Product; quantity?: number }>) => {
      const { product, quantity = 1 } = action.payload;
      const existingItem = state.cart.find(item => item.productId === product.id);
      
      if (existingItem) {
        existingItem.quantity += quantity;
      } else {
        const cartItem: CartItem = {
          id: `${product.id}_${Date.now()}`,
          productId: product.id,
          quantity,
          product,
        };
        state.cart.push(cartItem);
      }
    },
    removeFromCart: (state, action: PayloadAction<string>) => {
      const cartItemId = action.payload;
      state.cart = state.cart.filter(item => item.id !== cartItemId);
    },
    updateCartItemQuantity: (state, action: PayloadAction<{ cartItemId: string; quantity: number }>) => {
      const { cartItemId, quantity } = action.payload;
      const item = state.cart.find(item => item.id === cartItemId);
      
      if (item) {
        if (quantity <= 0) {
          state.cart = state.cart.filter(item => item.id !== cartItemId);
        } else {
          item.quantity = quantity;
        }
      }
    },
    clearCart: (state) => {
      state.cart = [];
    },
    setOfflineStatus: (state, action: PayloadAction<boolean>) => {
      state.isOffline = action.payload;
    },
    setLastSyncTime: (state, action: PayloadAction<number>) => {
      state.lastSyncTime = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      // Check network status
      .addCase(checkNetworkStatus.fulfilled, (state, action) => {
        state.isOffline = !action.payload;
      })
      // Fetch products
      .addCase(fetchProducts.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchProducts.fulfilled, (state, action) => {
        state.isLoading = false;
        state.products = action.payload.products;
        state.error = null;
        if (!action.payload.fromCache) {
          state.lastSyncTime = Date.now();
        }
      })
      .addCase(fetchProducts.rejected, (state, action) => {
        state.isLoading = false;
        const errorState = ErrorHandler.createErrorState(action.payload, 'fetchProducts');
        state.error = errorState.message;
        // Still set sample products as fallback
        state.products = sampleProducts;
      })
      // Load favorites
      .addCase(loadFavorites.fulfilled, (state, action) => {
        state.favorites = action.payload;
      })
      .addCase(loadFavorites.rejected, (state, action) => {
        const errorState = ErrorHandler.createErrorState(action.payload, 'loadFavorites');
        state.error = errorState.message;
      })
      // Save favorites
      .addCase(saveFavorites.fulfilled, (state, action) => {
        state.favorites = action.payload;
      })
      .addCase(saveFavorites.rejected, (state, action) => {
        const errorState = ErrorHandler.createErrorState(action.payload, 'saveFavorites');
        state.error = errorState.message;
      })
      // Load cart
      .addCase(loadCart.fulfilled, (state, action) => {
        state.cart = action.payload;
      })
      .addCase(loadCart.rejected, (state, action) => {
        const errorState = ErrorHandler.createErrorState(action.payload, 'loadCart');
        state.error = errorState.message;
      })
      // Save cart
      .addCase(saveCart.fulfilled, (state, action) => {
        state.cart = action.payload;
      })
      .addCase(saveCart.rejected, (state, action) => {
        const errorState = ErrorHandler.createErrorState(action.payload, 'saveCart');
        state.error = errorState.message;
      });
  },
});

export const { 
  setSearchQuery, 
  setSelectedCategory,
  clearError, 
  toggleFavorite,
  addToCart,
  removeFromCart,
  updateCartItemQuantity,
  clearCart,
  setOfflineStatus,
  setLastSyncTime
} = appSlice.actions;
export default appSlice.reducer;
