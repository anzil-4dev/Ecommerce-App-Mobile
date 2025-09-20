import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import ProductCard from '../components/ProductCard';
import { Product } from '../types';

const mockProduct: Product = {
  id: '1',
  name: 'Test Product',
  description: 'A test product description',
  price: 99.99,
  image: 'https://example.com/image.jpg',
  category: 'Electronics',
};

const mockOnPress = jest.fn();
const mockOnToggleFavorite = jest.fn();

describe('ProductCard', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders product information correctly', () => {
    const { getByText, getByLabelText } = render(
      <ProductCard
        product={mockProduct}
        onPress={mockOnPress}
        onToggleFavorite={mockOnToggleFavorite}
        isFavorite={false}
      />
    );

    expect(getByText('Test Product')).toBeTruthy();
    expect(getByText('$99.99')).toBeTruthy();
    expect(getByText('Electronics')).toBeTruthy();
    expect(getByLabelText('Product image for Test Product')).toBeTruthy();
  });

  it('calls onPress when product is pressed', () => {
    const { getByLabelText } = render(
      <ProductCard
        product={mockProduct}
        onPress={mockOnPress}
        onToggleFavorite={mockOnToggleFavorite}
        isFavorite={false}
      />
    );

    const productCard = getByLabelText('View details for Test Product');
    fireEvent.press(productCard);

    expect(mockOnPress).toHaveBeenCalledWith('1');
  });

  it('calls onToggleFavorite when favorite button is pressed', () => {
    const { getByLabelText } = render(
      <ProductCard
        product={mockProduct}
        onPress={mockOnPress}
        onToggleFavorite={mockOnToggleFavorite}
        isFavorite={false}
      />
    );

    const favoriteButton = getByLabelText('Add to favorites');
    fireEvent.press(favoriteButton);

    expect(mockOnToggleFavorite).toHaveBeenCalledWith('1');
  });

  it('shows correct favorite icon based on isFavorite prop', () => {
    const { getByText, rerender } = render(
      <ProductCard
        product={mockProduct}
        onPress={mockOnPress}
        onToggleFavorite={mockOnToggleFavorite}
        isFavorite={false}
      />
    );

    expect(getByText('🤍')).toBeTruthy();

    rerender(
      <ProductCard
        product={mockProduct}
        onPress={mockOnPress}
        onToggleFavorite={mockOnToggleFavorite}
        isFavorite={true}
      />
    );

    expect(getByText('❤️')).toBeTruthy();
  });

  it('has correct accessibility properties', () => {
    const { getByLabelText } = render(
      <ProductCard
        product={mockProduct}
        onPress={mockOnPress}
        onToggleFavorite={mockOnToggleFavorite}
        isFavorite={false}
      />
    );

    const productCard = getByLabelText('View details for Test Product');
    expect(productCard.props.accessibilityRole).toBe('button');
    expect(productCard.props.accessibilityHint).toBe('Double tap to view product details');

    const favoriteButton = getByLabelText('Add to favorites');
    expect(favoriteButton.props.accessibilityRole).toBe('button');
    expect(favoriteButton.props.accessibilityHint).toBe('Double tap to toggle favorite status');
  });
});
