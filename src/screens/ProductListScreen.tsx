import React, { useEffect, useMemo, useCallback } from 'react';
import {
  View,
  StyleSheet,
  Platform,
} from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';

import SearchBar from '../components/SearchBar';
import LoadingSpinner from '../components/LoadingSpinner';
import EmptyState from '../components/EmptyState';
import { CategoryFilter } from '../components/CategoryFilter';
import { VirtualizedProductList } from '../components/VirtualizedProductList';
import { RootState, AppDispatch } from '../store';
import { 
  fetchProducts, 
  setSearchQuery, 
  setSelectedCategory,
  toggleFavorite, 
  saveFavorites,
  addToCart,
  updateCartItemQuantity,
  saveCart
} from '../store/slices/appSlice';
import { Product, NavigationParamList } from '../types';
import { colors } from '../utils/colors';
import { extractCategories, filterProducts } from '../utils/categories';
import { getContainerWidth, isWeb } from '../utils/responsive';

type ProductListScreenNavigationProp = StackNavigationProp<NavigationParamList, 'Home'>;

const ProductListScreen: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();
  const navigation = useNavigation<ProductListScreenNavigationProp>();
  
  const { 
    products, 
    favorites, 
    cart,
    isLoading, 
    searchQuery, 
    selectedCategory 
  } = useSelector((state: RootState) => state.app);

  // Extract categories from products
  const categories = useMemo(() => extractCategories(products), [products]);

  // Filter products based on search query and category
  const filteredProducts = useMemo(() => {
    return filterProducts(products, searchQuery, selectedCategory);
  }, [products, searchQuery, selectedCategory]);

  useEffect(() => {
    dispatch(fetchProducts());
  }, [dispatch]);

  const handleProductPress = (productId: string) => {
    navigation.navigate('ProductDetails', { productId });
  };

  const handleToggleFavorite = async (productId: string) => {
    dispatch(toggleFavorite(productId));
    // Save to storage
    const newFavorites = favorites.includes(productId)
      ? favorites.filter(id => id !== productId)
      : [...favorites, productId];
    dispatch(saveFavorites(newFavorites));
  };

  const handleRefresh = () => {
    dispatch(fetchProducts());
  };

  const handleSearch = (text: string) => {
    dispatch(setSearchQuery(text));
  };

  const handleCategorySelect = (categoryId: string | null) => {
    dispatch(setSelectedCategory(categoryId));
  };

  const handleAddToCart = (productId: string) => {
    const product = products.find(p => p.id === productId);
    if (product) {
      dispatch(addToCart({ product }));
    }
  };

  const handleUpdateCartQuantity = (productId: string, quantity: number) => {
    if (quantity <= 0) {
      // Find the cart item and remove it
      const cartItem = cart.find(item => item.productId === productId);
      if (cartItem) {
        dispatch(updateCartItemQuantity({ cartItemId: cartItem.id, quantity: 0 }));
      }
    } else {
      // Find the cart item and update quantity
      const cartItem = cart.find(item => item.productId === productId);
      if (cartItem) {
        dispatch(updateCartItemQuantity({ cartItemId: cartItem.id, quantity }));
      }
    }
  };

  // Auto-save cart changes to storage (debounced)
  useEffect(() => {
    const timeoutId = setTimeout(() => {
      if (cart.length > 0) {
        dispatch(saveCart(cart));
      }
    }, 500); // Debounce to prevent too frequent saves

    return () => clearTimeout(timeoutId);
  }, [cart, dispatch]);

  const renderEmptyComponent = useCallback(() => (
    <EmptyState
      title={searchQuery || selectedCategory ? "No products found" : "No products available"}
      message={
        searchQuery || selectedCategory 
          ? "Try adjusting your search terms or category filter" 
          : "Check back later for new products"
      }
      actionText={searchQuery || selectedCategory ? "Clear filters" : "Refresh"}
      onAction={
        searchQuery || selectedCategory 
          ? () => {
              handleSearch('');
              handleCategorySelect(null);
            }
          : handleRefresh
      }
    />
  ), [searchQuery, selectedCategory, handleSearch, handleCategorySelect, handleRefresh]);

  if (isLoading && products.length === 0) {
    return <LoadingSpinner message="Loading products..." />;
  }

  return (
    <View style={styles.container}>
      <View style={[styles.content, isWeb && styles.webContent]}>
        <SearchBar value={searchQuery} onChangeText={handleSearch} />
        {categories.length > 0 && (
          <CategoryFilter
            categories={categories}
            selectedCategory={selectedCategory}
            onCategorySelect={handleCategorySelect}
          />
        )}
        <VirtualizedProductList
          data={filteredProducts}
          onProductPress={handleProductPress}
          onToggleFavorite={handleToggleFavorite}
          onAddToCart={handleAddToCart}
          onUpdateCartQuantity={handleUpdateCartQuantity}
          favorites={favorites}
          cart={cart}
          isLoading={isLoading}
          onRefresh={handleRefresh}
          refreshing={isLoading}
          ListEmptyComponent={renderEmptyComponent}
        />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    flex: 1,
  },
  webContent: {
    maxWidth: getContainerWidth(),
    alignSelf: 'center',
    width: '100%',
  },
});

export default ProductListScreen;
