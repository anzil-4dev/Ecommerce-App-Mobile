import React from 'react';
import {
  View,
  TextInput,
  StyleSheet,
  Text,
  Platform,
} from 'react-native';
import { SearchBarProps } from '../types';
import { colors, spacing, borderRadius } from '../utils/colors';
import { isWeb, isDesktop, getResponsiveSpacing, getResponsiveFontSize } from '../utils/responsive';

const SearchBar: React.FC<SearchBarProps> = ({
  value,
  onChangeText,
  placeholder = 'Search products...',
}) => {
  return (
    <View style={styles.container}>
      <TextInput
        style={styles.input}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={colors.textSecondary}
        accessibilityLabel="Search products"
        accessibilityHint="Type to search for products by name"
        returnKeyType="search"
        clearButtonMode="while-editing"
        autoCorrect={false}
        autoCapitalize="none"
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginHorizontal: spacing.md,
    marginVertical: spacing.sm,
    ...Platform.select({
      web: {
        width: '100%',
        alignSelf: 'center',
        paddingHorizontal: getResponsiveSpacing(spacing.sm),
      },
    }),
  },
  input: {
    height: 44,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: borderRadius.md,
    paddingHorizontal: spacing.md,
    fontSize: getResponsiveFontSize(16),
    backgroundColor: colors.surface,
    color: colors.text,
    ...Platform.select({
      web: {
        height: isDesktop ? 48 : 44,
        fontSize: getResponsiveFontSize(16),
        paddingHorizontal: getResponsiveSpacing(spacing.md),
      },
    }),
  },
});

export default SearchBar;
