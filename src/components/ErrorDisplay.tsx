import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Platform } from 'react-native';
import { ErrorState } from '../types';
import { isWeb, isDesktop, getResponsiveSpacing, getResponsiveFontSize } from '../utils/responsive';

interface ErrorDisplayProps {
  error: ErrorState | null;
  onRetry?: () => void;
  onDismiss?: () => void;
  style?: any;
}

/**
 * Component to display error messages with retry functionality
 */
export const ErrorDisplay: React.FC<ErrorDisplayProps> = ({
  error,
  onRetry,
  onDismiss,
  style,
}) => {
  if (!error) return null;

  const getErrorIcon = (type: ErrorState['type']) => {
    switch (type) {
      case 'network':
        return '📡';
      case 'api':
        return '⚠️';
      case 'storage':
        return '💾';
      case 'validation':
        return '❌';
      default:
        return '❗';
    }
  };

  const getErrorColor = (type: ErrorState['type']) => {
    switch (type) {
      case 'network':
        return '#FF9500';
      case 'api':
        return '#FF3B30';
      case 'storage':
        return '#FF9500';
      case 'validation':
        return '#FF3B30';
      default:
        return '#FF3B30';
    }
  };

  return (
    <View style={[styles.container, style]}>
      <View style={styles.content}>
        <Text style={styles.icon}>{getErrorIcon(error.type)}</Text>
        <View style={styles.textContainer}>
          <Text style={styles.message}>{error.message}</Text>
          <Text style={styles.timestamp}>
            {new Date(error.timestamp).toLocaleTimeString()}
          </Text>
        </View>
        {onDismiss && (
          <TouchableOpacity onPress={onDismiss} style={styles.dismissButton} activeOpacity={0.8}>
            <Text style={styles.dismissText}>✕</Text>
          </TouchableOpacity>
        )}
      </View>
      {error.retryable && onRetry && (
        <TouchableOpacity style={styles.retryButton} onPress={onRetry} activeOpacity={0.8}>
          <Text style={styles.retryText}>Retry</Text>
        </TouchableOpacity>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#FFF2F2',
    borderLeftWidth: 4,
    borderLeftColor: '#FF3B30',
    borderRadius: 8,
    margin: 16,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
    ...Platform.select({
      web: {
        margin: getResponsiveSpacing(16),
        padding: getResponsiveSpacing(16),
        maxWidth: isDesktop ? 600 : '100%',
        alignSelf: 'center',
      },
    }),
  },
  content: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  icon: {
    fontSize: getResponsiveFontSize(20),
    marginRight: 12,
  },
  textContainer: {
    flex: 1,
  },
  message: {
    fontSize: getResponsiveFontSize(16),
    color: '#333',
    marginBottom: 4,
    lineHeight: getResponsiveFontSize(22),
  },
  timestamp: {
    fontSize: getResponsiveFontSize(12),
    color: '#666',
  },
  dismissButton: {
    padding: 4,
    marginLeft: 8,
  },
  dismissText: {
    fontSize: getResponsiveFontSize(16),
    color: '#666',
    fontWeight: 'bold',
  },
  retryButton: {
    backgroundColor: '#007AFF',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 6,
    alignSelf: 'flex-start',
    marginTop: 12,
    ...Platform.select({
      web: {
        paddingHorizontal: getResponsiveSpacing(16),
        paddingVertical: getResponsiveSpacing(8),
        marginTop: getResponsiveSpacing(12),
        cursor: 'pointer',
        transition: 'all 0.2s ease',
      },
    }),
  },
  retryText: {
    color: 'white',
    fontSize: getResponsiveFontSize(14),
    fontWeight: '600',
  },
});
