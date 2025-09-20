import React, { useEffect, useMemo } from 'react';
import {
  View,
  FlatList,
  StyleSheet,
  TouchableOpacity,
  Text,
  Image,
  Alert,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';

import { RootState, AppDispatch } from '../store';
import { 
  removeFromCart, 
  updateCartItemQuantity, 
  clearCart,
  saveCart,
  loadCart,
  clearError
} from '../store/slices/appSlice';
import { CartItem, NavigationParamList } from '../types';
import { colors, spacing } from '../utils/colors';
import { ErrorDisplay } from '../components/ErrorDisplay';
import { ErrorHandler } from '../utils/errorHandler';
import { getContainerWidth, isWeb, isXLargeDesktop, getResponsiveSpacing, getResponsiveFontSize } from '../utils/responsive';

type CartScreenNavigationProp = StackNavigationProp<NavigationParamList, 'Cart'>;

const CartScreen: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();
  const navigation = useNavigation<CartScreenNavigationProp>();
  
  const { cart, isLoading, error } = useSelector((state: RootState) => state.app);

  // Load cart from storage on mount
  useEffect(() => {
    dispatch(loadCart());
  }, [dispatch]);

  // Auto-save cart changes to storage (only when cart changes)
  useEffect(() => {
    const timeoutId = setTimeout(() => {
      if (cart.length > 0) {
        dispatch(saveCart(cart));
      }
    }, 500); // Debounce to prevent too frequent saves

    return () => clearTimeout(timeoutId);
  }, [cart, dispatch]);

  // Filter valid cart items once
  const validCartItems = useMemo(() => {
    return cart.filter(item => item.product && typeof item.product.price === 'number');
  }, [cart]);

  // Calculate totals
  const { subtotal, tax, total, itemCount } = useMemo(() => {
    const subtotal = validCartItems.reduce((sum, item) => {
      return sum + (item.product.price * item.quantity);
    }, 0);
    const tax = subtotal * 0.08; // 8% tax
    const total = subtotal + tax;
    const itemCount = validCartItems.reduce((sum, item) => sum + item.quantity, 0);
    
    return { subtotal, tax, total, itemCount };
  }, [validCartItems]);

  const handleQuantityChange = (cartItemId: string, newQuantity: number) => {
    if (newQuantity <= 0) {
      handleRemoveItem(cartItemId);
    } else {
      dispatch(updateCartItemQuantity({ cartItemId, quantity: newQuantity }));
    }
  };

  const handleRemoveItem = (cartItemId: string) => {
    Alert.alert(
      'Remove Item',
      'Are you sure you want to remove this item from your cart?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Remove',
          style: 'destructive',
          onPress: () => {
            dispatch(removeFromCart(cartItemId));
          },
        },
      ]
    );
  };

  const handleClearCart = () => {
    Alert.alert(
      'Clear Cart',
      'Are you sure you want to remove all items from your cart?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Clear',
          style: 'destructive',
          onPress: () => {
            dispatch(clearCart());
          },
        },
      ]
    );
  };

  const handleCheckout = () => {
    Alert.alert(
      'Checkout',
      'This was not implemented',
      [{ text: 'OK' }]
    );
  };

  const renderCartItem = ({ item }: { item: CartItem }) => {
    // Handle cases where product might be undefined
    if (!item.product) {
      return null;
    }

    return (
      <View style={styles.cartItem}>
        <Image
          source={{ uri: item.product.image }}
          style={styles.itemImage as any}
          resizeMode="cover"
          accessibilityLabel={`Product image for ${item.product.name}`}
        />
        
        <View style={styles.itemContent}>
          <View style={styles.itemInfo}>
            <Text style={styles.itemName}>{item.product.name}</Text>
            <Text style={styles.itemPrice}>${item.product.price.toFixed(2)} each</Text>
            <Text style={styles.itemTotal}>
              Total: ${(item.product.price * item.quantity).toFixed(2)}
            </Text>
          </View>
        
          <View style={styles.quantityControls}>
            <TouchableOpacity
              style={styles.quantityButton}
              onPress={() => handleQuantityChange(item.id, item.quantity - 1)}
              activeOpacity={0.8}
            >
              <Text style={styles.quantityButtonText}>-</Text>
            </TouchableOpacity>
            
            <Text style={styles.quantityText}>{item.quantity}</Text>
            
            <TouchableOpacity
              style={styles.quantityButton}
              onPress={() => handleQuantityChange(item.id, item.quantity + 1)}
              activeOpacity={0.8}
            >
              <Text style={styles.quantityButtonText}>+</Text>
            </TouchableOpacity>
            
            <TouchableOpacity
              style={styles.removeButton}
              onPress={() => handleRemoveItem(item.id)}
              activeOpacity={0.8}
            >
              <Text style={styles.removeButtonText}>Remove</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    );
  };

  const renderEmptyCart = () => (
    <View style={styles.emptyContainer}>
      <Text style={styles.emptyTitle}>Your cart is empty</Text>
      <Text style={styles.emptyMessage}>
        Add some products to get started!
      </Text>
      <TouchableOpacity
        style={styles.shopButton}
        onPress={() => navigation.goBack()}
        activeOpacity={0.8}
      >
        <Text style={styles.shopButtonText}>Continue Shopping</Text>
      </TouchableOpacity>
    </View>
  );

  if (validCartItems.length === 0) {
    return (
      <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
        {error && (
          <ErrorDisplay
            error={ErrorHandler.createErrorState(error, 'cart')}
            onDismiss={() => dispatch(clearError())}
          />
        )}
        {renderEmptyCart()}
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
      {error && (
        <ErrorDisplay
          error={ErrorHandler.createErrorState(error, 'cart')}
          onDismiss={() => dispatch(clearError())}
        />
      )}
      
      <View style={[styles.content, isWeb && styles.webContent]}>
        <FlatList
          data={validCartItems}
          renderItem={renderCartItem}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          
        />
        
        <View style={styles.summary}>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Items ({itemCount}):</Text>
            <Text style={styles.summaryValue}>${subtotal.toFixed(2)}</Text>
          </View>
          
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Tax:</Text>
            <Text style={styles.summaryValue}>${tax.toFixed(2)}</Text>
          </View>
          
          <View style={[styles.summaryRow, styles.totalRow]}>
            <Text style={styles.totalLabel}>Total:</Text>
            <Text style={styles.totalValue}>${total.toFixed(2)}</Text>
          </View>
          
          <View style={styles.buttonContainer}>
            <TouchableOpacity
              style={styles.clearButton}
              onPress={handleClearCart}
              activeOpacity={0.8}
            >
              <Text style={styles.clearButtonText}>Clear Cart</Text>
            </TouchableOpacity>
            
            <TouchableOpacity
              style={styles.checkoutButton}
              onPress={handleCheckout}
              activeOpacity={0.8}
            >
              <Text style={styles.checkoutButtonText}>Checkout</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </SafeAreaView>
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
    ...Platform.select({
      web: {
        flexDirection: isXLargeDesktop ? 'row' : 'column',
        padding: getResponsiveSpacing(spacing.lg),
      },
    }),
  },
  listContent: {
    padding: 20, // 20px padding on all sides
    paddingBottom: 200, // Space for summary
    ...Platform.select({
      web: {
        flex: isXLargeDesktop ? 1 : undefined,
        paddingRight: isXLargeDesktop ? 24 : 20,
        paddingBottom: isXLargeDesktop ? 100 : 200, // Less padding on desktop since tab is relative
      },
    }),
  },
  cartItem: {
    backgroundColor: colors.white,
    borderRadius: 12,
    padding: spacing.md,
    marginBottom: spacing.sm,
    flexDirection: 'row',
    alignItems: 'flex-start',
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: {
          width: 0,
          height: 2,
        },
        shadowOpacity: 0.1,
        shadowRadius: 4,
      },
      android: {
        elevation: 3,
      },
    }),
  },
  itemImage: {
    width: 80,
    height: 80,
    borderRadius: 8,
    marginRight: spacing.md,
  },
  itemContent: {
    flex: 1,
    flexDirection: 'column',
  },
  itemInfo: {
    marginBottom: spacing.sm,
  },
  itemName: {
    fontSize: getResponsiveFontSize(16),
    fontWeight: '600',
    color: colors.text,
    marginBottom: 4,
  },
  itemPrice: {
    fontSize: getResponsiveFontSize(14),
    color: colors.textSecondary,
    marginBottom: 2,
  },
  itemTotal: {
    fontSize: getResponsiveFontSize(14),
    fontWeight: '500',
    color: colors.primary,
  },
  quantityControls: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  quantityButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginHorizontal: 4,
  },
  quantityButtonText: {
    color: colors.white,
    fontSize: getResponsiveFontSize(18),
    fontWeight: '600',
  },
  quantityText: {
    fontSize: getResponsiveFontSize(16),
    fontWeight: '500',
    color: colors.text,
    marginHorizontal: 8,
    minWidth: 20,
    textAlign: 'center',
  },
  removeButton: {
    marginLeft: spacing.sm,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
  },
  removeButtonText: {
    color: colors.error,
    fontSize: getResponsiveFontSize(14),
    fontWeight: '500',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.xl,
  },
  emptyTitle: {
    fontSize: getResponsiveFontSize(24),
    fontWeight: 'bold',
    color: colors.text,
    marginBottom: spacing.sm,
    textAlign: 'center',
  },
  emptyMessage: {
    fontSize: getResponsiveFontSize(16),
    color: colors.textSecondary,
    textAlign: 'center',
    marginBottom: spacing.xl,
    lineHeight: getResponsiveFontSize(24),
  },
  shopButton: {
    backgroundColor: colors.primary,
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.md,
    borderRadius: 8,
  },
  shopButtonText: {
    color: colors.white,
    fontSize: getResponsiveFontSize(16),
    fontWeight: '600',
  },
  summary: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: colors.white,
    padding: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: {
          width: 0,
          height: -2,
        },
        shadowOpacity: 0.1,
        shadowRadius: 4,
      },
      android: {
        elevation: 8,
      },
      web: {
        position: isXLargeDesktop ? 'sticky' : 'relative',
        top: isXLargeDesktop ? 0 : 'auto',
        bottom: isXLargeDesktop ? 'auto' : 'auto',
        left: isXLargeDesktop ? 'auto' : 'auto',
        right: isXLargeDesktop ? 'auto' : 'auto',
        width: isXLargeDesktop ? 400 : '100%',
        height: isXLargeDesktop ? 'fit-content' : 'auto',
        maxHeight: isXLargeDesktop ? '100vh' : 'auto',
        marginLeft: isXLargeDesktop ? spacing.lg : 0,
        borderRadius: 12,
        borderTopWidth: isXLargeDesktop ? 0 : 1,
        borderWidth: isXLargeDesktop ? 1 : 0,
        borderColor: colors.border,
        marginBottom: isXLargeDesktop ? 0 : spacing.lg, // Add margin for mobile web
      },
    }),
  } as any,
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: spacing.sm,
  },
  summaryLabel: {
    fontSize: getResponsiveFontSize(16),
    color: colors.text,
  },
  summaryValue: {
    fontSize: getResponsiveFontSize(16),
    color: colors.text,
    fontWeight: '500',
  },
  totalRow: {
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingTop: spacing.sm,
    marginTop: spacing.sm,
  },
  totalLabel: {
    fontSize: getResponsiveFontSize(18),
    fontWeight: 'bold',
    color: colors.text,
  },
  totalValue: {
    fontSize: getResponsiveFontSize(18),
    fontWeight: 'bold',
    color: colors.primary,
  },
  buttonContainer: {
    flexDirection: 'row',
    marginTop: spacing.md,
    gap: spacing.sm,
  },
  clearButton: {
    flex: 1,
    backgroundColor: colors.surface,
    paddingVertical: spacing.md,
    borderRadius: 8,
    alignItems: 'center',
  },
  clearButtonText: {
    color: colors.text,
    fontSize: getResponsiveFontSize(16),
    fontWeight: '600',
  },
  checkoutButton: {
    flex: 2,
    backgroundColor: colors.primary,
    paddingVertical: spacing.md,
    borderRadius: 8,
    alignItems: 'center',
  },
  checkoutButtonText: {
    color: colors.white,
    fontSize: getResponsiveFontSize(16),
    fontWeight: '600',
  },
});

export default CartScreen;
