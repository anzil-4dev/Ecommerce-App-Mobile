import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Platform, Text, Image, View } from 'react-native';
import * as Linking from 'expo-linking';

import ProductListScreen from '../screens/ProductListScreen';
import ProductDetailsScreen from '../screens/ProductDetailsScreen';
import FavoritesScreen from '../screens/FavoritesScreen';
import CartScreen from '../screens/CartScreen';
import { NavigationParamList } from '../types';
import { colors, spacing } from '../utils/colors';
import { isWeb, isXLargeDesktop, getContainerWidth, getResponsiveFontSize } from '../utils/responsive';

const Stack = createStackNavigator<NavigationParamList>();
const Tab = createBottomTabNavigator();

const HomeStack = () => (
  <Stack.Navigator
    screenOptions={{
      headerStyle: {
        backgroundColor: colors.primary,
      },
      headerTintColor: colors.textLight,
      headerTitleStyle: {
        fontWeight: '600',
      },
    }}
  >
    <Stack.Screen
      name="Home"
      component={ProductListScreen}
      options={{
        title: 'Products',
        headerTitle: 'E-Commerce App',
      }}
    />
    <Stack.Screen
      name="ProductDetails"
      component={ProductDetailsScreen}
      options={{
        title: 'Product Details',
      }}
    />
    <Stack.Screen
      name="Cart"
      component={CartScreen}
      options={{
        title: 'Shopping Cart',
      }}
    />
  </Stack.Navigator>
);

const FavoritesStack = () => (
  <Stack.Navigator
    screenOptions={{
      headerStyle: {
        backgroundColor: colors.primary,
      },
      headerTintColor: colors.textLight,
      headerTitleStyle: {
        fontWeight: '600',
      },
    }}
  >
    <Stack.Screen
      name="Favorites"
      component={FavoritesScreen}
      options={{
        title: 'My Favorites',
        headerTitle: 'Favorites',
      }}
    />
  </Stack.Navigator>
);

const AppNavigator: React.FC = () => {
  // Deep linking configuration
  const linking = {
    prefixes: [
      Linking.createURL('/'),
      'myshoplite://',
      'https://ecommerce-mobile-app.vercel.app', // Replace with your actual web domain
    ],
    config: {
      screens: {
        HomeTab: {
          screens: {
            Home: '',
            ProductDetails: 'product/:productId',
          },
        },
        FavoritesTab: {
          screens: {
            Favorites: 'favorites',
          },
        },
        CartTab: 'cart',
      },
    },
  };

  return (
    <NavigationContainer linking={linking}>
      <View style={isWeb ? { flex: 1, width: getContainerWidth(), alignSelf: 'center' } : { flex: 1 }}>
        <Tab.Navigator
          screenOptions={{
            tabBarActiveTintColor: colors.primary,
            tabBarInactiveTintColor: colors.textSecondary,
            tabBarStyle: Platform.select({
              default: {
                backgroundColor: colors.surface,
                borderTopColor: colors.border,
                paddingBottom: Platform.OS === 'ios' ? spacing.sm : spacing.xs,
                paddingTop: spacing.xs,
                height: Platform.OS === 'ios' ? 88 : 64,
              },
              web: {
                backgroundColor: colors.surface,
                borderTopColor: colors.border,
                paddingBottom: Platform.OS === 'ios' ? spacing.sm : spacing.xs,
                paddingTop: spacing.xs,
                height: Platform.OS === 'ios' ? 88 : 64,
                position: 'relative',
                bottom: 'auto',
                left: 'auto',
                right: 'auto',
                width: '100%',
                alignSelf: 'center',
                marginTop: 'auto',
              },
            }),
            tabBarLabelStyle: {
              fontSize: getResponsiveFontSize(14),
              fontWeight: '500',
            },
            headerShown: false,
          }}
        >
          <Tab.Screen
            name="HomeTab"
            component={HomeStack}
            options={{
              title: 'Products',
              tabBarIcon: ({ color, size }) => (
                <Image
                  source={require('../../assets/icons/home.png')}
                  style={{ width: size, height: size, tintColor: color }}
                  resizeMode="contain"
                />
              ),
            }}
          />
          <Tab.Screen
            name="FavoritesTab"
            component={FavoritesStack}
            options={{
              title: 'Favorites',
              tabBarIcon: ({ color, size }) => (
                <Image
                  source={require('../../assets/icons/favourite.png')}
                  style={{ width: size, height: size, tintColor: color }}
                  resizeMode="contain"
                />
              ),
            }}
          />
          <Tab.Screen
            name="CartTab"
            component={CartScreen}
            options={{
              title: 'Cart',
              tabBarIcon: ({ color, size }) => (
                <Image
                source={require('../../assets/icons/cart.png')}
                style={{ width: size, height: size, tintColor: color }}
                resizeMode="contain"
              />
              ),
            }}
          />
        </Tab.Navigator>
      </View>
    </NavigationContainer>
  );
};

export default AppNavigator;
