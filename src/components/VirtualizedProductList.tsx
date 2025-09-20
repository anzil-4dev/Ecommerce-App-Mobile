import React, { useMemo, useCallback } from 'react';
import {
  FlatList,
  View,
  StyleSheet,
  Platform,
  ListRenderItem,
  RefreshControl,
} from 'react-native';
import { Product, CartItem } from '../types';
import { MemoizedProductCard } from './MemoizedProductCard';
import { getColumns, isWeb, isXLargeDesktop, getFlexItemWidth, getMinItemWidth } from '../utils/responsive';
import { colors, spacing } from '../utils/colors';

interface VirtualizedProductListProps {
  data: Product[];
  onProductPress: (productId: string) => void;
  onToggleFavorite: (productId: string) => void;
  onAddToCart?: (productId: string) => void;
  onUpdateCartQuantity?: (productId: string, quantity: number) => void;
  favorites: string[];
  cart: CartItem[];
  isLoading?: boolean;
  onRefresh?: () => void;
  refreshing?: boolean;
  ListEmptyComponent?: React.ComponentType<any>;
}

/**
 * Virtualized product list component with performance optimizations
 */
export const VirtualizedProductList: React.FC<VirtualizedProductListProps> = React.memo(({
  data,
  onProductPress,
  onToggleFavorite,
  onAddToCart,
  onUpdateCartQuantity,
  favorites,
  cart,
  isLoading = false,
  onRefresh,
  refreshing = false,
  ListEmptyComponent,
}) => {
  const renderProduct: ListRenderItem<Product> = useCallback(({ item, index }) => {
    const cartItem = cart.find(cartItem => cartItem.productId === item.id);
    const columns = getColumns();
    const isLastInRow = (index + 1) % columns === 0;
    
    return (
      <View style={[
        styles.productWrapper,
        isWeb && isLastInRow && styles.lastInRow
      ]}>
        <MemoizedProductCard
          product={item}
          onPress={onProductPress}
          onToggleFavorite={onToggleFavorite}
          onAddToCart={onAddToCart}
          onUpdateCartQuantity={onUpdateCartQuantity}
          isFavorite={favorites.includes(item.id)}
          cartItem={cartItem}
        />
      </View>
    );
  }, [onProductPress, onToggleFavorite, onAddToCart, onUpdateCartQuantity, favorites, cart]);

  const renderEmptyComponent = useCallback(() => {
    if (ListEmptyComponent) {
      return <ListEmptyComponent />;
    }
    return null;
  }, [ListEmptyComponent]);

  return (
    <FlatList
      data={data}
      renderItem={renderProduct}
      keyExtractor={(item) => item.id}
      numColumns={getColumns()}
      key={getColumns()} // Force re-render when columns change
      style={styles.container}
      contentContainerStyle={styles.scrollContent}
      showsVerticalScrollIndicator={false}
      refreshControl={
        onRefresh ? (
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={[colors.primary]}
            tintColor={colors.primary}
          />
        ) : undefined
      }
      ListEmptyComponent={renderEmptyComponent}
    />
  );
});

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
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

