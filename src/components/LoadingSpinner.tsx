import React from 'react';
import {
  View,
  ActivityIndicator,
  Text,
  StyleSheet,
  Platform,
} from 'react-native';
import { colors, spacing } from '../utils/colors';
import { isWeb, isDesktop, getResponsiveSpacing, getResponsiveFontSize } from '../utils/responsive';

interface LoadingSpinnerProps {
  message?: string;
  size?: 'small' | 'large';
}

const LoadingSpinner: React.FC<LoadingSpinnerProps> = ({
  message = 'Loading...',
  size = 'large',
}) => {
  return (
    <View style={styles.container}>
      <ActivityIndicator size={size} color={colors.primary} />
      <Text style={styles.message}>{message}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.xl,
    ...Platform.select({
      web: {
        padding: getResponsiveSpacing(spacing.xl),
        maxWidth: isDesktop ? 400 : '100%',
        alignSelf: 'center',
      },
    }),
  },
  message: {
    marginTop: spacing.md,
    fontSize: getResponsiveFontSize(16),
    color: colors.textSecondary,
    ...Platform.select({
      web: {
        marginTop: getResponsiveSpacing(spacing.md),
        textAlign: 'center',
      },
    }),
  },
});

export default LoadingSpinner;
