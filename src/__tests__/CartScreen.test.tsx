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

describe('CartScreen', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockAlert.mockClear();
  });

  it('renders cart items correctly', () => {
    const { getByText } = renderWithProvider(<CartScreen />);

    expect(getByText('Test Product')).toBeTruthy();
    expect(getByText('$99.99 each')).toBeTruthy();
    expect(getByText('Total: $199.98')).toBeTruthy();
    expect(getByText('2')).toBeTruthy(); // Quantity
  });

  it('calculates totals correctly', () => {
    const { getByText } = renderWithProvider(<CartScreen />);

    expect(getByText('Items (2):')).toBeTruthy();
    expect(getByText('$199.98')).toBeTruthy(); // Subtotal
    expect(getByText('Tax:')).toBeTruthy();
    expect(getByText('$15.99')).toBeTruthy(); // Tax (8%)
    expect(getByText('Total:')).toBeTruthy();
    expect(getByText('$215.97')).toBeTruthy(); // Total
  });

  it('increases quantity when + button is pressed', () => {
    const { getByText } = renderWithProvider(<CartScreen />);

    const plusButton = getByText('+');
    fireEvent.press(plusButton);

    expect(getByText('3')).toBeTruthy(); // Updated quantity
  });

  it('decreases quantity when - button is pressed', () => {
    const { getByText } = renderWithProvider(<CartScreen />);

    const minusButton = getByText('-');
    fireEvent.press(minusButton);

    expect(getByText('1')).toBeTruthy(); // Updated quantity
  });

  it('removes item when quantity reaches 0', () => {
    const { getByText, queryByText } = renderWithProvider(<CartScreen />);

    const minusButton = getByText('-');
    fireEvent.press(minusButton); // Quantity becomes 1
    fireEvent.press(minusButton); // Quantity becomes 0, item should be removed

    expect(queryByText('Test Product')).toBeNull();
  });

  it('shows empty state when cart is empty', () => {
    const { getByText } = renderWithProvider(
      <CartScreen />,
      { cart: [] }
    );

    expect(getByText('Your cart is empty')).toBeTruthy();
    expect(getByText('Add some products to get started!')).toBeTruthy();
    expect(getByText('Continue Shopping')).toBeTruthy();
  });

  it('shows error display when there is an error', () => {
    const { getByText } = renderWithProvider(
      <CartScreen />,
      { error: 'Test error message' }
    );

    expect(getByText('Test error message')).toBeTruthy();
  });

  it('handles remove item action', () => {
    const { getByText } = renderWithProvider(<CartScreen />);

    const removeButton = getByText('Remove');
    fireEvent.press(removeButton);

    // Alert should be called
    expect(mockAlert).toHaveBeenCalledWith(
      'Remove Item',
      'Are you sure you want to remove this item from your cart?',
      expect.any(Array)
    );
  });

  it('handles clear cart action', () => {
    const { getByText } = renderWithProvider(<CartScreen />);

    const clearButton = getByText('Clear Cart');
    fireEvent.press(clearButton);

    // Alert should be called
    expect(mockAlert).toHaveBeenCalledWith(
      'Clear Cart',
      'Are you sure you want to remove all items from your cart?',
      expect.any(Array)
    );
  });

  it('handles checkout action', () => {
    const { getByText } = renderWithProvider(<CartScreen />);

    const checkoutButton = getByText('Checkout');
    fireEvent.press(checkoutButton);

    // Alert should be called
    expect(mockAlert).toHaveBeenCalledWith(
      'Checkout',
      'This was not implemented',
      expect.any(Array)
    );
  });
});
