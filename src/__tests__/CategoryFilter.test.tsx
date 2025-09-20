import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import { CategoryFilter } from '../components/CategoryFilter';
import { Category } from '../types';

const mockCategories: Category[] = [
  { id: '1', name: 'Electronics', count: 5 },
  { id: '2', name: 'Clothing', count: 3 },
  { id: '3', name: 'Books', count: 2 },
];

const mockOnCategorySelect = jest.fn();

describe('CategoryFilter', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders all categories correctly', () => {
    const { getByText } = render(
      <CategoryFilter
        categories={mockCategories}
        selectedCategory={null}
        onCategorySelect={mockOnCategorySelect}
      />
    );

    expect(getByText('All')).toBeTruthy();
    expect(getByText('Electronics')).toBeTruthy();
    expect(getByText('Clothing')).toBeTruthy();
    expect(getByText('Books')).toBeTruthy();
  });

  it('shows correct item counts', () => {
    const { getByText } = render(
      <CategoryFilter
        categories={mockCategories}
        selectedCategory={null}
        onCategorySelect={mockOnCategorySelect}
      />
    );

    expect(getByText('(10)')).toBeTruthy(); // Total count
    expect(getByText('(5)')).toBeTruthy(); // Electronics count
    expect(getByText('(3)')).toBeTruthy(); // Clothing count
    expect(getByText('(2)')).toBeTruthy(); // Books count
  });

  it('calls onCategorySelect when category is pressed', () => {
    const { getByText } = render(
      <CategoryFilter
        categories={mockCategories}
        selectedCategory={null}
        onCategorySelect={mockOnCategorySelect}
      />
    );

    const electronicsChip = getByText('Electronics');
    fireEvent.press(electronicsChip);

    expect(mockOnCategorySelect).toHaveBeenCalledWith('1');
  });

  it('calls onCategorySelect with null when All is pressed', () => {
    const { getByText } = render(
      <CategoryFilter
        categories={mockCategories}
        selectedCategory="1"
        onCategorySelect={mockOnCategorySelect}
      />
    );

    const allChip = getByText('All');
    fireEvent.press(allChip);

    expect(mockOnCategorySelect).toHaveBeenCalledWith(null);
  });

  it('shows selected state correctly', () => {
    const { getByText } = render(
      <CategoryFilter
        categories={mockCategories}
        selectedCategory="1"
        onCategorySelect={mockOnCategorySelect}
      />
    );

    const electronicsChip = getByText('Electronics').parent;
    expect(electronicsChip?.props.style).toContainEqual(
      expect.objectContaining({ backgroundColor: expect.any(String) })
    );
  });

  it('handles empty categories array', () => {
    const { getByText } = render(
      <CategoryFilter
        categories={[]}
        selectedCategory={null}
        onCategorySelect={mockOnCategorySelect}
      />
    );

    expect(getByText('All')).toBeTruthy();
    expect(getByText('(0)')).toBeTruthy();
  });

  it('applies custom style', () => {
    const customStyle = { backgroundColor: 'red' };
    const { getByTestId } = render(
      <CategoryFilter
        categories={mockCategories}
        selectedCategory={null}
        onCategorySelect={mockOnCategorySelect}
        style={customStyle}
      />
    );

    const container = getByTestId('category-filter-container');
    expect(container.props.style).toContainEqual(customStyle);
  });
});
