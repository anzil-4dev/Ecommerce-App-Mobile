import React, { useEffect, useMemo } from 'react';
import {
  View,
  Text,
  Image,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Dimensions,
  Alert,
  Platform,
  ListRenderItem,
} from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import * as Linking from 'expo-linking';

import { RootState, AppDispatch } from '../store';
import { toggleFavorite, saveFavorites, addToCart, updateCartItemQuantity } from '../store/slices/appSlice';
import { NavigationParamList } from '../types';
import { colors, spacing, borderRadius } from '../utils/colors';
import { getContainerWidth, isWeb, isXLargeDesktop, getResponsiveSpacing, getResponsiveFontSize } from '../utils/responsive';
import { generateProductLink, shareProductLink } from '../utils/linking';

type ProductDetailsScreenNavigationProp = StackNavigationProp<NavigationParamList, 'ProductDetails'>;
type ProductDetailsScreenRouteProp = RouteProp<NavigationParamList, 'ProductDetails'>;

const { width } = Dimensions.get('window');

const ProductDetailsScreen: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();
  const navigation = useNavigation<ProductDetailsScreenNavigationProp>();
  const route = useRoute<ProductDetailsScreenRouteProp>();
  
  const { products, favorites, cart } = useSelector((state: RootState) => state.app);
  const { productId } = route.params;

  const product = useMemo(() => {
    return products.find(p => p.id === productId);
  }, [products, productId]);

  const isFavorite = useMemo(() => {
    return favorites.includes(productId);
  }, [favorites, productId]);

  const cartItem = useMemo(() => {
    return cart.find(item => item.productId === productId);
  }, [cart, productId]);

  // Create data array for FlatList rendering
  const productDetailsData = useMemo(() => {
    if (!product) return [];
    
    return [
      { id: 'image', type: 'image', product },
      { id: 'header', type: 'header', product, isFavorite, cartItem },
      { id: 'price', type: 'price', product },
      { id: 'category', type: 'category', product },
      { id: 'description', type: 'description', product },
      { id: 'actions', type: 'actions', product, cartItem },
    ];
  }, [product, isFavorite, cartItem]);

  useEffect(() => {
    if (product) {
      navigation.setOptions({
        title: product.name,
        headerRight: () => (
          <TouchableOpacity
            style={styles.shareButton}
            onPress={handleShare}
            accessibilityRole="button"
            accessibilityLabel="Share product"
            accessibilityHint="Double tap to share this product"
            activeOpacity={0.8}
          >
            <Text style={styles.shareButtonText}>Share</Text>
          </TouchableOpacity>
        ),
      });
    }
  }, [product, navigation]);

  // Handle deep linking when component mounts
  useEffect(() => {
    const handleDeepLink = (url: string) => {
      const parsed = Linking.parse(url);
      if (parsed.path?.includes('product/') && parsed.queryParams?.productId) {
        // Navigate to the product if it's different from current
        if (parsed.queryParams.productId !== productId) {
          navigation.navigate('ProductDetails', { 
            productId: parsed.queryParams.productId as string 
          });
        }
      }
    };

    // Listen for deep links while the app is running
    const subscription = Linking.addEventListener('url', ({ url }) => {
      handleDeepLink(url);
    });

    // Check if app was opened with a deep link
    Linking.getInitialURL().then((url) => {
      if (url) {
        handleDeepLink(url);
      }
    });

    return () => subscription?.remove();
  }, [navigation, productId]);

  const handleShare = async () => {
    if (product) {
      try {
        await shareProductLink(product.id, product.name);
        if (Platform.OS === 'web') {
          Alert.alert('Success', 'Product link copied to clipboard!');
        }
      } catch (error) {
        Alert.alert('Error', 'Failed to share product');
      }
    }
  };

  const handleToggleFavorite = async () => {
    try {
      dispatch(toggleFavorite(productId));
      // Save to storage
      const newFavorites = isFavorite
        ? favorites.filter(id => id !== productId)
        : [...favorites, productId];
      dispatch(saveFavorites(newFavorites));
    } catch (error) {
      Alert.alert('Error', 'Failed to update favorites');
    }
  };

  const handleAddToCart = () => {
    if (product) {
      dispatch(addToCart({ product }));
    }
  };

  const handleUpdateCartQuantity = (quantity: number) => {
    if (quantity <= 0) {
      // Find the cart item and remove it
      if (cartItem) {
        dispatch(updateCartItemQuantity({ cartItemId: cartItem.id, quantity: 0 }));
      }
    } else {
      if (cartItem) {
        // Update existing item
        dispatch(updateCartItemQuantity({ cartItemId: cartItem.id, quantity }));
      } else if (product) {
        // Add new item
        dispatch(addToCart({ product }));
      }
    }
  };

  const renderProductDetailItem: ListRenderItem<any> = ({ item }) => {
    switch (item.type) {
      case 'image':
        return (
          <View style={styles.imageContainer}>
            <Image
              source={{ uri: item.product.image }}
              style={styles.image}
              resizeMode="cover"
              accessibilityLabel={`Product image for ${item.product.name}`}
            />
          </View>
        );
      
      case 'header':
        return (
          <View style={styles.header}>
            <Text style={styles.name}>{item.product.name}</Text>
            <TouchableOpacity
              style={styles.favoriteButton}
              onPress={handleToggleFavorite}
              accessibilityRole="button"
              accessibilityLabel={item.isFavorite ? 'Remove from favorites' : 'Add to favorites'}
              accessibilityHint="Double tap to toggle favorite status"
              activeOpacity={0.8}
            >
              <Image
                source={require('../../assets/icons/favourite.png')}
                style={[
                  styles.favoriteIcon,
                  { tintColor: item.isFavorite ? colors.error : colors.textSecondary }
                ]}
                resizeMode="contain"
              />
            </TouchableOpacity>
          </View>
        );
      
      case 'price':
        return <Text style={styles.price}>${item.product.price.toFixed(2)}</Text>;
      
      case 'category':
        return item.product.category ? (
          <View style={styles.categoryContainer}>
            <Text style={styles.categoryLabel}>Category:</Text>
            <Text style={styles.category}>{item.product.category}</Text>
          </View>
        ) : null;
      
      case 'description':
        return (
          <View style={styles.descriptionContainer}>
            <Text style={styles.descriptionLabel}>Description:</Text>
            <Text style={styles.description}>{item.product.description}</Text>
          </View>
        );
      
      case 'actions':
        return item.cartItem && item.cartItem.quantity > 0 ? (
          <View style={styles.quantityControls}>
            <Text style={styles.quantityLabel}>Quantity:</Text>
            <View style={styles.quantityRow}>
              <TouchableOpacity
                style={styles.quantityButton}
                onPress={() => handleUpdateCartQuantity(item.cartItem.quantity - 1)}
                accessibilityRole="button"
                accessibilityLabel="Decrease quantity"
                activeOpacity={0.8}
              >
                <Text style={styles.quantityButtonText}>-</Text>
              </TouchableOpacity>
              
              <Text style={styles.quantityText}>{item.cartItem.quantity}</Text>
              
              <TouchableOpacity
                style={styles.quantityButton}
                onPress={() => handleUpdateCartQuantity(item.cartItem.quantity + 1)}
                accessibilityRole="button"
                accessibilityLabel="Increase quantity"
                activeOpacity={0.8}
              >
                <Text style={styles.quantityButtonText}>+</Text>
              </TouchableOpacity>
            </View>
          </View>
        ) : (
          <TouchableOpacity
            style={styles.addToCartButton}
            onPress={handleAddToCart}
            accessibilityRole="button"
            accessibilityLabel="Add to cart"
            accessibilityHint="Double tap to add this product to your cart"
            activeOpacity={0.8}
          >
            <Text style={styles.addToCartText}>Add to Cart</Text>
          </TouchableOpacity>
        );
      
      default:
        return null;
    }
  };

  if (!product) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorText}>Product not found</Text>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
          activeOpacity={0.8}
        >
          <Text style={styles.backButtonText}>Go Back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={[styles.content, isWeb && styles.webContent]}>
        <FlatList
          data={productDetailsData}
          renderItem={renderProductDetailItem}
          keyExtractor={(item) => item.id}
          showsVerticalScrollIndicator={false}
          style={styles.scrollView}
          contentContainerStyle={styles.detailsContainer}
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
    alignSelf: 'center',
    width: '100%',
    ...Platform.select({
      web: {
        flexDirection: isXLargeDesktop ? 'column' : 'row',
      },
    }),
  },
  scrollView: {
    flex: 1,
  },
  imageContainer: {
    width: '100%',
    height: 300,
    backgroundColor: colors.surface,
    ...Platform.select({
      web: {
        height: isXLargeDesktop ? 400 : 300,
        maxWidth: isXLargeDesktop ? 500 : '100%',
        alignSelf: isXLargeDesktop ? 'flex-start' : 'stretch',
      },
    }),
  },
  image: {
    width: '100%',
    height: '100%',
  },
  detailsContainer: {
    padding: spacing.lg,
    backgroundColor: colors.surface,
    marginTop: -spacing.lg,
    borderTopLeftRadius: borderRadius.xl,
    borderTopRightRadius: borderRadius.xl,
    minHeight: 400,
    ...Platform.select({
      web: {
        marginTop: isXLargeDesktop ? 0 : -spacing.lg,
        borderTopLeftRadius: isXLargeDesktop ? borderRadius.lg : borderRadius.xl,
        borderTopRightRadius: isXLargeDesktop ? borderRadius.lg : borderRadius.xl,
        borderBottomLeftRadius: isXLargeDesktop ? borderRadius.lg : 0,
        borderBottomRightRadius: isXLargeDesktop ? borderRadius.lg : 0,
        flex: isXLargeDesktop ? 1 : undefined,
        marginLeft: isXLargeDesktop ? spacing.lg : 0,
      },
    }),
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: spacing.md,
  },
  name: {
    fontSize: getResponsiveFontSize(24),
    fontWeight: '700',
    color: colors.text,
    flex: 1,
    marginRight: spacing.sm,
    lineHeight: getResponsiveFontSize(30),
  },
  favoriteButton: {
    width: 44,
    height: 44,
    borderRadius: borderRadius.round,
    backgroundColor: colors.background,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: colors.shadow,
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  favoriteIcon: {
    width: 20,
    height: 20,
  },
  price: {
    fontSize: getResponsiveFontSize(28),
    fontWeight: '800',
    color: colors.primary,
    marginBottom: getResponsiveSpacing(spacing.lg),
  },
  categoryContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.lg,
  },
  categoryLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.textSecondary,
    marginRight: spacing.sm,
  },
  category: {
    fontSize: 16,
    color: colors.text,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  descriptionContainer: {
    marginBottom: spacing.xl,
  },
  descriptionLabel: {
    fontSize: getResponsiveFontSize(18),
    fontWeight: '600',
    color: colors.text,
    marginBottom: spacing.sm,
  },
  description: {
    fontSize: getResponsiveFontSize(16),
    color: colors.textSecondary,
    lineHeight: getResponsiveFontSize(24),
  },
  addToCartButton: {
    backgroundColor: colors.primary,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg,
    borderRadius: borderRadius.md,
    alignItems: 'center',
    shadowColor: colors.shadow,
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 3,
  },
  addToCartText: {
    color: colors.textLight,
    fontSize: getResponsiveFontSize(18),
    fontWeight: '600',
  },
  quantityControls: {
    marginBottom: spacing.lg,
  },
  quantityLabel: {
    fontSize: getResponsiveFontSize(18),
    fontWeight: '600',
    color: colors.text,
    marginBottom: spacing.sm,
  },
  quantityRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  quantityButton: {
    backgroundColor: colors.primary,
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: colors.shadow,
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 3,
  },
  quantityButtonText: {
    color: colors.white,
    fontSize: getResponsiveFontSize(20),
    fontWeight: '600',
  },
  quantityText: {
    fontSize: getResponsiveFontSize(20),
    fontWeight: '600',
    color: colors.text,
    marginHorizontal: spacing.lg,
    minWidth: 40,
    textAlign: 'center',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.xl,
  },
  errorText: {
    fontSize: getResponsiveFontSize(18),
    color: colors.error,
    marginBottom: spacing.lg,
    textAlign: 'center',
  },
  backButton: {
    backgroundColor: colors.primary,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg,
    borderRadius: borderRadius.md,
  },
  backButtonText: {
    color: colors.textLight,
    fontSize: getResponsiveFontSize(16),
    fontWeight: '600',
  },
  shareButton: {
    backgroundColor: colors.primary,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    borderRadius: borderRadius.md,
    marginRight: spacing.sm,
  },
  shareButtonText: {
    color: colors.textLight,
    fontSize: getResponsiveFontSize(14),
    fontWeight: '600',
  },
});

export default ProductDetailsScreen;
