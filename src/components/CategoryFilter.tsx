import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  FlatList,
  Platform,
  ListRenderItem,
} from 'react-native';
import { Category } from '../types';
import { colors, spacing } from '../utils/colors';
import { isWeb, isXLargeDesktop, getResponsiveSpacing, getResponsiveFontSize } from '../utils/responsive';

interface CategoryFilterProps {
  categories: Category[];
  selectedCategory: string | null;
  onCategorySelect: (categoryId: string | null) => void;
  style?: any;
}

/**
 * Category filter component with horizontal scrollable chips
 */
export const CategoryFilter: React.FC<CategoryFilterProps> = ({
  categories,
  selectedCategory,
  onCategorySelect,
  style,
}) => {
  const handleCategoryPress = (categoryId: string | null) => {
    onCategorySelect(categoryId);
  };

  const renderCategoryChip: ListRenderItem<Category> = ({ item: category }) => {
    const isSelected = selectedCategory === category.id;
    
    return (
      <TouchableOpacity
        style={[
          styles.chip,
          isSelected && styles.selectedChip,
        ]}
        onPress={() => handleCategoryPress(category.id)}
        activeOpacity={0.8}
      >
        <Text
          style={[
            styles.chipText,
            isSelected && styles.selectedChipText,
          ]}
        >
          {category.name}
        </Text>
        <Text
          style={[
            styles.countText,
            isSelected && styles.selectedCountText,
          ]}
        >
          ({category.count})
        </Text>
      </TouchableOpacity>
    );
  };

  const renderAllCategoriesChip = () => {
    return (
      <TouchableOpacity
        style={[
          styles.chip,
          selectedCategory === null && styles.selectedChip,
        ]}
        onPress={() => handleCategoryPress(null)}
        activeOpacity={0.8}
      >
        <Text
          style={[
            styles.chipText,
            selectedCategory === null && styles.selectedChipText,
          ]}
        >
          All
        </Text>
        <Text
          style={[
            styles.countText,
            selectedCategory === null && styles.selectedCountText,
          ]}
        >
          ({categories.reduce((sum, cat) => sum + cat.count, 0)})
        </Text>
      </TouchableOpacity>
    );
  };

  const data = [{ id: 'all', name: 'All', count: categories.reduce((sum, cat) => sum + cat.count, 0) }, ...categories];

  return (
    <View style={[styles.container, style]} testID="category-filter-container">
      <FlatList
        data={data}
        renderItem={({ item, index }) => {
          if (index === 0) {
            return renderAllCategoriesChip();
          }
          return renderCategoryChip({ item, index: index - 1, separators: { highlight: () => {}, unhighlight: () => {}, updateProps: () => {} } });
        }}
        keyExtractor={(item) => item.id}
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
        style={styles.scrollView}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.background,
    paddingVertical: spacing.sm,
    ...Platform.select({
      web: {
        paddingVertical: getResponsiveSpacing(spacing.sm),
      },
    }),
  },
  scrollView: {
    flexGrow: 0,
  },
  scrollContent: {
    paddingHorizontal: spacing.md,
    alignItems: 'center',
    ...Platform.select({
      web: {
        paddingHorizontal: getResponsiveSpacing(spacing.md),
        flexWrap: isXLargeDesktop ? 'wrap' : 'nowrap',
        justifyContent: isXLargeDesktop ? 'center' : 'flex-start',
      },
    }),
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: 20,
    marginRight: spacing.sm,
    borderWidth: 1,
    borderColor: colors.border,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: {
          width: 0,
          height: 1,
        },
        shadowOpacity: 0.1,
        shadowRadius: 2,
      },
      android: {
        elevation: 2,
      },
      web: {
        paddingHorizontal: getResponsiveSpacing(spacing.md),
        paddingVertical: getResponsiveSpacing(spacing.sm),
        marginRight: getResponsiveSpacing(spacing.sm),
        marginBottom: isXLargeDesktop ? getResponsiveSpacing(spacing.xs) : 0,
        cursor: 'pointer',
        transition: 'all 0.2s ease',
      },
    }),
  },
  selectedChip: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  chipText: {
    fontSize: getResponsiveFontSize(14),
    fontWeight: '500',
    color: colors.text,
    marginRight: 4,
  },
  selectedChipText: {
    color: colors.white,
  },
  countText: {
    fontSize: getResponsiveFontSize(12),
    color: colors.textSecondary,
    fontWeight: '400',
  },
  selectedCountText: {
    color: colors.white,
    opacity: 0.8,
  },
});
