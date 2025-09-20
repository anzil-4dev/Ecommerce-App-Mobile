import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Platform,
} from 'react-native';
import { colors, spacing, borderRadius } from '../utils/colors';
import { isWeb, isDesktop, getResponsiveSpacing, getResponsiveFontSize } from '../utils/responsive';

interface EmptyStateProps {
  title: string;
  message: string;
  actionText?: string;
  onAction?: () => void;
}

const EmptyState: React.FC<EmptyStateProps> = ({
  title,
  message,
  actionText,
  onAction,
}) => {
  return (
    <View style={styles.container}>
      <Text style={styles.emoji}>📦</Text>
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.message}>{message}</Text>
      {actionText && onAction && (
        <TouchableOpacity style={styles.actionButton} onPress={onAction} activeOpacity={0.8}>
          <Text style={styles.actionText}>{actionText}</Text>
        </TouchableOpacity>
      )}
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
        maxWidth: isDesktop ? 500 : '100%',
        alignSelf: 'center',
      },
    }),
  },
  emoji: {
    fontSize: getResponsiveFontSize(54),
    marginBottom: getResponsiveSpacing(spacing.lg),
  },
  title: {
    fontSize: getResponsiveFontSize(18),
    fontWeight: '600',
    color: colors.text,
    marginBottom: spacing.sm,
    textAlign: 'center',
  },
  message: {
    fontSize: getResponsiveFontSize(14),
    color: colors.textSecondary,
    textAlign: 'center',
    // lineHeight: getResponsiveFontSize(22),
    marginBottom: getResponsiveSpacing(spacing.lg),
    ...Platform.select({
      web: {
        maxWidth: isDesktop ? 400 : '100%',
      },
    }),
  },
  actionButton: {
    backgroundColor: colors.primary,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    borderRadius: borderRadius.md,
    ...Platform.select({
      web: {
        paddingHorizontal: getResponsiveSpacing(spacing.md),
        paddingVertical: getResponsiveSpacing(spacing.md),
        cursor: 'pointer',
        transition: 'all 0.2s ease',
      },
    }),
  },
  actionText: {
    color: colors.textLight,
    fontSize: getResponsiveFontSize(14),
    fontWeight: '600',
  },
});

export default EmptyState;
