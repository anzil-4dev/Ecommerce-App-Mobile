import * as Linking from 'expo-linking';
import { Platform } from 'react-native';

/**
 * Deep linking utilities for generating and handling deep links
 * Supports both web and native platforms
 */

/**
 * Generate a deep link for a product details page
 * @param productId - The ID of the product
 * @returns The deep link URL
 */
export const generateProductLink = (productId: string): string => {
  if (Platform.OS === 'web') {
    // Web deep link format: /product/{id}
    return `/product/${productId}`;
  } else {
    // Native deep link format: myshoplite://product/{id}
    return `myshoplite://product/${productId}`;
  }
};

/**
 * Generate a deep link for the favorites page
 * @returns The deep link URL
 */
export const generateFavoritesLink = (): string => {
  if (Platform.OS === 'web') {
    return '/favorites';
  } else {
    return 'myshoplite://favorites';
  }
};

/**
 * Generate a deep link for the cart page
 * @returns The deep link URL
 */
export const generateCartLink = (): string => {
  if (Platform.OS === 'web') {
    return '/cart';
  } else {
    return 'myshoplite://cart';
  }
};

/**
 * Generate a deep link for the home page
 * @returns The deep link URL
 */
export const generateHomeLink = (): string => {
  if (Platform.OS === 'web') {
    return '/';
  } else {
    return 'myshoplite://';
  }
};

/**
 * Open a deep link
 * @param url - The URL to open
 * @returns Promise that resolves when the link is opened
 */
export const openDeepLink = async (url: string): Promise<void> => {
  try {
    const supported = await Linking.canOpenURL(url);
    if (supported) {
      await Linking.openURL(url);
    } else {
      console.warn(`Cannot open URL: ${url}`);
    }
  } catch (error) {
    console.error('Error opening deep link:', error);
  }
};

/**
 * Share a product link
 * @param productId - The ID of the product
 * @param productName - The name of the product (for sharing text)
 * @returns Promise that resolves when the share action is completed
 */
export const shareProductLink = async (productId: string, productName: string): Promise<void> => {
  const link = generateProductLink(productId);
  const shareText = `Check out this product: ${productName}\n${link}`;
  
  try {
    if (Platform.OS === 'web') {
      // For web, copy to clipboard
      await navigator.clipboard.writeText(shareText);
      // You could also show a toast notification here
      console.log('Product link copied to clipboard');
    } else {
      // For native, use the built-in share functionality
      const { share } = await import('react-native');
      await share({
        message: shareText,
        url: link,
      });
    }
  } catch (error) {
    console.error('Error sharing product link:', error);
  }
};

/**
 * Parse a deep link URL to extract parameters
 * @param url - The URL to parse
 * @returns Object containing the parsed parameters
 */
export const parseDeepLink = (url: string): { screen?: string; params?: Record<string, string> } => {
  try {
    const parsed = Linking.parse(url);
    return {
      screen: parsed.path,
      params: parsed.queryParams,
    };
  } catch (error) {
    console.error('Error parsing deep link:', error);
    return {};
  }
};

/**
 * Check if the app was opened via a deep link
 * @returns Promise that resolves with the initial URL if available
 */
export const getInitialURL = async (): Promise<string | null> => {
  try {
    const url = await Linking.getInitialURL();
    return url;
  } catch (error) {
    console.error('Error getting initial URL:', error);
    return null;
  }
};

/**
 * Listen for incoming deep links while the app is running
 * @param callback - Function to call when a deep link is received
 * @returns Function to unsubscribe from deep link events
 */
export const addDeepLinkListener = (callback: (url: string) => void): (() => void) => {
  const subscription = Linking.addEventListener('url', ({ url }) => {
    callback(url);
  });

  return () => subscription?.remove();
};
