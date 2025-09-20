// Mock expo-linking before importing the utils
jest.mock('expo-linking', () => ({
  createURL: jest.fn((path) => `exp://localhost:19000${path}`),
  parse: jest.fn((url) => {
    try {
      if (url.startsWith('myshoplite://')) {
        const path = url.replace('myshoplite://', '');
        return {
          path: path,
          queryParams: {},
        };
      }
      const urlObj = new URL(url.startsWith('http') ? url : `https://example.com${url}`);
      return {
        path: urlObj.pathname,
        queryParams: Object.fromEntries(urlObj.searchParams),
      };
    } catch (error) {
      return {};
    }
  }),
  canOpenURL: jest.fn(() => Promise.resolve(true)),
  openURL: jest.fn(() => Promise.resolve()),
  getInitialURL: jest.fn(() => Promise.resolve(null)),
  addEventListener: jest.fn(() => ({ remove: jest.fn() })),
}));

// Mock Platform.OS
jest.mock('react-native', () => ({
  Platform: {
    OS: 'web', // Default to web for testing
  },
}));

import { generateProductLink, generateFavoritesLink, generateCartLink, generateHomeLink, parseDeepLink } from '../utils/linking';

describe('Linking Utils', () => {
  beforeEach(() => {
    // Reset Platform.OS to web before each test
    require('react-native').Platform.OS = 'web';
  });

  describe('generateProductLink', () => {
    it('should generate web deep link for product', () => {
      const link = generateProductLink('123');
      expect(link).toBe('/product/123');
    });

    it('should generate native deep link for product on mobile', () => {
      require('react-native').Platform.OS = 'ios';
      const link = generateProductLink('123');
      expect(link).toBe('myshoplite://product/123');
    });
  });

  describe('generateFavoritesLink', () => {
    it('should generate web deep link for favorites', () => {
      const link = generateFavoritesLink();
      expect(link).toBe('/favorites');
    });

    it('should generate native deep link for favorites on mobile', () => {
      require('react-native').Platform.OS = 'android';
      const link = generateFavoritesLink();
      expect(link).toBe('myshoplite://favorites');
    });
  });

  describe('generateCartLink', () => {
    it('should generate web deep link for cart', () => {
      const link = generateCartLink();
      expect(link).toBe('/cart');
    });

    it('should generate native deep link for cart on mobile', () => {
      require('react-native').Platform.OS = 'ios';
      const link = generateCartLink();
      expect(link).toBe('myshoplite://cart');
    });
  });

  describe('generateHomeLink', () => {
    it('should generate web deep link for home', () => {
      const link = generateHomeLink();
      expect(link).toBe('/');
    });

    it('should generate native deep link for home on mobile', () => {
      require('react-native').Platform.OS = 'android';
      const link = generateHomeLink();
      expect(link).toBe('myshoplite://');
    });
  });

  describe('parseDeepLink', () => {
    it('should parse web product deep link', () => {
      const result = parseDeepLink('/product/123');
      expect(result.screen).toBe('/product/123');
      expect(result.params).toEqual({});
    });

    it('should parse native product deep link', () => {
      const result = parseDeepLink('myshoplite://product/123');
      expect(result.screen).toBe('product/123');
      expect(result.params).toEqual({});
    });

    it('should parse deep link with query parameters', () => {
      const result = parseDeepLink('/product/123?source=share&utm_campaign=social');
      expect(result.screen).toBe('/product/123');
      expect(result.params).toEqual({
        source: 'share',
        utm_campaign: 'social',
      });
    });

    it('should handle invalid URLs gracefully', () => {
      const result = parseDeepLink('invalid-url');
      // The mock returns a default structure for invalid URLs
      expect(result).toEqual({
        screen: '/',
        params: {},
      });
    });
  });
});
