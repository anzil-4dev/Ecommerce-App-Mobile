export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  image: string;
  category?: string;
}

export interface AppState {
  products: Product[];
  favorites: string[];
  isLoading: boolean;
  error: string | null;
  searchQuery: string;
  selectedCategory: string | null;
  cart: CartItem[];
  isOffline: boolean;
  lastSyncTime: number | null;
}

export interface CartItem {
  id: string;
  productId: string;
  quantity: number;
  product: Product;
}

export interface ErrorState {
  message: string;
  type: 'network' | 'api' | 'storage' | 'validation' | 'unknown';
  retryable: boolean;
  timestamp: number;
}

export interface Category {
  id: string;
  name: string;
  count: number;
}

export interface RootState {
  app: AppState;
}

export type NavigationParamList = {
  HomeTab: undefined;
  FavoritesTab: undefined;
  CartTab: undefined;
  Home: undefined;
  ProductDetails: { productId: string };
  Favorites: undefined;
  Cart: undefined;
};

export interface ProductCardProps {
  product: Product;
  onPress: (productId: string) => void;
  onToggleFavorite: (productId: string) => void;
  isFavorite: boolean;
}

export interface SearchBarProps {
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
}
