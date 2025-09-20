import React from 'react';
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
  Platform,
} from 'react-native';
import { ProductCardProps, CartItem } from '../types';

interface ExtendedProductCardProps extends ProductCardProps {
  onAddToCart?: (productId: string) => void;
  onUpdateCartQuantity?: (productId: string, quantity: number) => void;
  cartItem?: CartItem;
}
import { colors, spacing, borderRadius } from '../utils/colors';
import { isWeb, getResponsiveFontSize } from '../utils/responsive';

const ProductCard: React.FC<ExtendedProductCardProps> = ({
  product,
  onPress,
  onToggleFavorite,
  isFavorite,
  onAddToCart,
  onUpdateCartQuantity,
  cartItem,
}) => {
  return (
    <TouchableOpacity
      style={styles.container}
      onPress={() => onPress(product.id)}
      accessibilityRole="button"
      accessibilityLabel={`View details for ${product.name}`}
      accessibilityHint="Double tap to view product details"
      activeOpacity={0.8}
    >
      <View style={styles.imageContainer}>
        <Image
          source={{ uri: product.image }}
          style={styles.image as any}
          resizeMode="cover"
          accessibilityLabel={`Product image for ${product.name}`}
        />
        <TouchableOpacity
          style={styles.favoriteButton}
          onPress={() => onToggleFavorite(product.id)}
          accessibilityRole="button"
          accessibilityLabel={isFavorite ? 'Remove from favorites' : 'Add to favorites'}
          accessibilityHint="Double tap to toggle favorite status"
          activeOpacity={0.8}
        >
          <Image
            source={require('../../assets/icons/favourite.png')}
            style={[
              styles.favoriteIcon as any,
              { tintColor: isFavorite ? colors.error : colors.textSecondary }
            ]}
            resizeMode="contain"
          />
        </TouchableOpacity>
      </View>
      
      <View style={styles.content}>
        <Text style={styles.name} numberOfLines={2}>
          {product.name}
        </Text>
        <Text style={styles.price}>
          ${product.price.toFixed(2)}
        </Text>
        {product.category && (
          <Text style={styles.category} numberOfLines={1}>
            {product.category}
          </Text>
        )}
        
        {cartItem && cartItem.quantity > 0 ? (
          <View style={styles.quantityControls}>
            <TouchableOpacity
              style={styles.quantityButton}
              onPress={() => onUpdateCartQuantity?.(product.id, cartItem.quantity - 1)}
              accessibilityRole="button"
              accessibilityLabel={`Decrease quantity of ${product.name}`}
              activeOpacity={0.8}
            >
              <Text style={styles.quantityButtonText}>-</Text>
            </TouchableOpacity>
            
            <Text style={styles.quantityText}>{cartItem.quantity}</Text>
            
            <TouchableOpacity
              style={styles.quantityButton}
              onPress={() => onUpdateCartQuantity?.(product.id, cartItem.quantity + 1)}
              accessibilityRole="button"
              accessibilityLabel={`Increase quantity of ${product.name}`}
              activeOpacity={0.8}
            >
              <Text style={styles.quantityButtonText}>+</Text>
            </TouchableOpacity>
          </View>
        ) : onAddToCart ? (
          <TouchableOpacity
            style={styles.addToCartButton}
            onPress={() => onAddToCart(product.id)}
            accessibilityRole="button"
            accessibilityLabel={`Add ${product.name} to cart`}
            accessibilityHint="Double tap to add this product to your cart"
            activeOpacity={0.8}
          >
            <Text style={styles.addToCartText}>Add to Cart</Text>
          </TouchableOpacity>
        ) : null}
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.lg,
    marginBottom: spacing.md,
    shadowColor: colors.shadow,
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    ...Platform.select({
      default: {
        width: '100%',
      },
      web: {
        width: '100%',
        maxWidth: '100%',
        flex: '0 0 auto' as any,
      },
    }),
  },
  imageContainer: {
    position: 'relative',
    width: '100%',
    height: 200,
    borderTopLeftRadius: borderRadius.lg,
    borderTopRightRadius: borderRadius.lg,
    overflow: 'hidden',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  favoriteButton: {
    position: 'absolute',
    top: spacing.sm,
    right: spacing.sm,
    width: 32,
    height: 32,
    borderRadius: borderRadius.round,
    backgroundColor: colors.surface,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: colors.shadow,
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.2,
    shadowRadius: 2,
    elevation: 2,
  },
  favoriteIcon: {
    width: 16,
    height: 16,
  },
  content: {
    padding: spacing.md,
  },
  name: {
    fontSize: getResponsiveFontSize(14),
    fontWeight: '600',
    color: colors.text,
    marginBottom: spacing.xs,
    lineHeight: getResponsiveFontSize(20),
  },
  price: {
    fontSize: getResponsiveFontSize(16),
    fontWeight: '400',
    color: colors.primary,
    marginBottom: spacing.xs,
  },
  category: {
    fontSize: getResponsiveFontSize(12),
    color: colors.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: spacing.sm,
  },
  addToCartButton: {
    backgroundColor: colors.primary,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    borderRadius: borderRadius.md,
    alignItems: 'center',
    marginTop: spacing.xs,
  },
  addToCartText: {
    color: colors.white,
    fontSize: getResponsiveFontSize(14),
    fontWeight: '600',
  },
  quantityControls: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: spacing.xs,
  },
  quantityButton: {
    backgroundColor: colors.primary,
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  quantityButtonText: {
    color: colors.white,
    fontSize: getResponsiveFontSize(16),
    fontWeight: '600',
  },
  quantityText: {
    fontSize: getResponsiveFontSize(16),
    fontWeight: '600',
    color: colors.text,
    marginHorizontal: spacing.md,
    minWidth: 20,
    textAlign: 'center',
  },
});

export default ProductCard;
