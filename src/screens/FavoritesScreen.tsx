import React, { useMemo } from 'react';
import {
  View,
  FlatList,
  StyleSheet,
  RefreshControl,
  Platform,
} from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigation } from '@react-navigation/native';
import { CompositeNavigationProp } from '@react-navigation/native';
import { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import { StackNavigationProp } from '@react-navigation/stack';
import { CommonActions } from '@react-navigation/native';

import ProductCard from '../components/ProductCard';
import LoadingSpinner from '../components/LoadingSpinner';
import EmptyState from '../components/EmptyState';
import { RootState, AppDispatch } from '../store';
import { toggleFavorite, saveFavorites, fetchProducts } from '../store/slices/appSlice';
import { Product, NavigationParamList } from '../types';
import { colors, spacing } from '../utils/colors';
import { getColumns, getContainerWidth, isWeb, isXLargeDesktop, getFlexItemWidth } from '../utils/responsive';

type TabParamList = {
  HomeTab: undefined;
  FavoritesTab: undefined;
};

type FavoritesScreenNavigationProp = CompositeNavigationProp<
  BottomTabNavigationProp<TabParamList, 'FavoritesTab'>,
  StackNavigationProp<NavigationParamList>
>;

const FavoritesScreen: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();
  const navigation = useNavigation<FavoritesScreenNavigationProp>();
  
  const { products, favorites, isLoading } = useSelector((state: RootState) => state.app);

  // Filter products to show only favorites
  const favoriteProducts = useMemo(() => {
    return products.filter(product => favorites.includes(product.id));
  }, [products, favorites]);

  const handleProductPress = (productId: string) => {
    // Use CommonActions to navigate to ProductDetails in the HomeTab
    navigation.dispatch(
      CommonActions.navigate({
        name: 'HomeTab',
        params: {
          screen: 'ProductDetails',
          params: { productId }
        }
      })
    );
  };

  const handleToggleFavorite = async (productId: string) => {
    dispatch(toggleFavorite(productId));
    // Save to storage
    const newFavorites = favorites.filter(id => id !== productId);
    dispatch(saveFavorites(newFavorites));
  };

  const handleRefresh = () => {
    dispatch(fetchProducts());
  };

  const renderProduct = ({ item, index }: { item: Product; index: number }) => {
    const columns = getColumns();
    const isLastInRow = (index + 1) % columns === 0;
    
    return (
      <View style={[
        styles.productWrapper,
        isWeb && isLastInRow && styles.lastInRow
      ]}>
        <ProductCard
          product={item}
          onPress={handleProductPress}
          onToggleFavorite={handleToggleFavorite}
          isFavorite={true} // Always true since we're showing favorites
        />
      </View>
    );
  };

  if (isLoading && products.length === 0) {
    return <LoadingSpinner message="Loading favorites..." />;
  }

  if (favoriteProducts.length === 0) {
    return (
      <View style={styles.container}>
        <EmptyState
          title="No favorites yet"
          message="Start adding products to your favorites by tapping the heart icon on any product"
          actionText="Browse Products"
          onAction={() => navigation.navigate('HomeTab')}
        />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={[styles.content, isWeb && styles.webContent]}>
        <FlatList
          data={favoriteProducts}
          renderItem={renderProduct}
          keyExtractor={(item) => item.id}
          numColumns={getColumns()}
          key={getColumns()} // Force re-render when columns change
          contentContainerStyle={styles.listContent}
          refreshControl={
            <RefreshControl
              refreshing={isLoading}
              onRefresh={handleRefresh}
              colors={[colors.primary]}
              tintColor={colors.primary}
            />
          }
          showsVerticalScrollIndicator={false}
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
  listContent: {
    padding: 20, // 20px padding on all sides
    ...Platform.select({
      web: {
        paddingBottom: isXLargeDesktop ? 32 : 24, // Extra padding for tab bar
      },
    }),
  },
  productWrapper: {
    ...Platform.select({
      default: {
        width: '100%',
        marginBottom: 20, // 20px bottom margin
      },
      web: {
        width: getFlexItemWidth(20, 20) as any, // 20px padding, 20px gap
        marginBottom: 20, // 20px bottom margin
        marginRight: 20, // 20px right margin for gap between cards
      },
    }),
  },
  lastInRow: {
    ...Platform.select({
      web: {
        marginRight: 0, // Remove right margin for last item in row
      },
    }),
  },
});

export default FavoritesScreen;
