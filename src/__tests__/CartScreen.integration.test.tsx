import React from 'react';
import { render, fireEvent, waitFor } from '@testing-library/react-native';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import CartScreen from '../screens/CartScreen';
import { Product, CartItem } from '../types';
import appReducer from '../store/slices/appSlice';

const mockProduct: Product = {
  id: '1',
  name: 'Test Product',
  description: 'A test product',
  price: 99.99,
  image: 'https://example.com/image.jpg',
  category: 'Electronics',
};

const mockCartItem: CartItem = {
  id: 'cart_1',
  productId: '1',
  quantity: 2,
  product: mockProduct,
};

const createMockStore = (initialState = {}) => {
  return configureStore({
    reducer: {
      app: appReducer,
    },
    preloadedState: {
      app: {
        products: [mockProduct],
        favorites: [],
        isLoading: false,
        error: null,
        searchQuery: '',
        selectedCategory: null,
        cart: [mockCartItem],
        isOffline: false,
        lastSyncTime: null,
        ...initialState,
      },
    },
  });
};

const renderWithProvider = (component: React.ReactElement, initialState = {}) => {
  const store = createMockStore(initialState);
  return render(
    <Provider store={store}>
      {component}
    </Provider>
  );
};

// Mock Alert
const mockAlert = jest.fn();
jest.mock('react-native', () => {
  const RN = jest.requireActual('react-native');
  return {
    ...RN,
    Alert: {
      alert: mockAlert,
    },
  };
});

describe('CartScreen Integration', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockAlert.mockClear();
  });

  it('renders cart items without crashing', () => {
    const { getByText } = renderWithProvider(<CartScreen />);
    
    expect(getByText('Test Product')).toBeTruthy();
    expect(getByText('$99.99 each')).toBeTruthy();
    expect(getByText('Total: $199.98')).toBeTruthy();
  });

  it('handles empty cart gracefully', () => {
    const { getByText } = renderWithProvider(
      <CartScreen />,
      { cart: [] }
    );

    expect(getByText('Your cart is empty')).toBeTruthy();
  });

  it('filters out invalid cart items', () => {
    const invalidCartItem: CartItem = {
      id: 'invalid',
      productId: '2',
      quantity: 1,
      product: undefined as any,
    };

    const { getByText } = renderWithProvider(
      <CartScreen />,
      { cart: [mockCartItem, invalidCartItem] }
    );

    // Should only show the valid item
    expect(getByText('Test Product')).toBeTruthy();
    expect(getByText('$199.98')).toBeTruthy(); // Total for valid item only
  });

  it('calculates totals correctly with mixed valid/invalid items', () => {
    const invalidCartItem: CartItem = {
      id: 'invalid',
      productId: '2',
      quantity: 1,
      product: undefined as any,
    };

    const { getByText } = renderWithProvider(
      <CartScreen />,
      { cart: [mockCartItem, invalidCartItem] }
    );

    // Should only calculate for valid items
    expect(getByText('Items (2):')).toBeTruthy(); // Only valid item quantity
    expect(getByText('$199.98')).toBeTruthy(); // Only valid item total
  });
});
