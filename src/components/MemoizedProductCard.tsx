import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
} from 'react-native';
import { ProductCardProps, CartItem } from '../types';
import { colors, spacing, borderRadius } from '../utils/colors';
import { getItemWidth } from '../utils/responsive';
import { OptimizedImage } from './OptimizedImage';
import ProductCard from './ProductCard';

const { width } = Dimensions.get('window');

interface ExtendedProductCardProps extends ProductCardProps {
  onAddToCart?: (productId: string) => void;
  onUpdateCartQuantity?: (productId: string, quantity: number) => void;
  cartItem?: CartItem;
}

/**
 * Memoized ProductCard component for better performance
 */
export const MemoizedProductCard: React.FC<ExtendedProductCardProps> = React.memo((props) => {
  return <ProductCard {...props} />;
}, (prevProps, nextProps) => {
  // Custom comparison function for better memoization
  return (
    prevProps.product.id === nextProps.product.id &&
    prevProps.product.name === nextProps.product.name &&
    prevProps.product.price === nextProps.product.price &&
    prevProps.product.image === nextProps.product.image &&
    prevProps.product.category === nextProps.product.category &&
    prevProps.isFavorite === nextProps.isFavorite &&
    prevProps.cartItem?.quantity === nextProps.cartItem?.quantity &&
    prevProps.onPress === nextProps.onPress &&
    prevProps.onToggleFavorite === nextProps.onToggleFavorite &&
    prevProps.onAddToCart === nextProps.onAddToCart &&
    prevProps.onUpdateCartQuantity === nextProps.onUpdateCartQuantity
  );
});

