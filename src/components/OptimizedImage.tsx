import React, { useState, useCallback } from 'react';
import { Image, View, Text, StyleSheet, ActivityIndicator } from 'react-native';
import { colors, spacing } from '../utils/colors';

interface OptimizedImageProps {
  uri: string;
  style?: any;
  resizeMode?: 'cover' | 'contain' | 'stretch' | 'repeat' | 'center';
  placeholder?: string;
  accessibilityLabel?: string;
}

/**
 * Optimized image component with lazy loading and error handling
 */
export const OptimizedImage: React.FC<OptimizedImageProps> = React.memo(({
  uri,
  style,
  resizeMode = 'cover',
  placeholder = 'https://via.placeholder.com/300x300?text=Loading...',
  accessibilityLabel,
}) => {
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);

  const handleLoadStart = useCallback(() => {
    setIsLoading(true);
    setHasError(false);
  }, []);

  const handleLoadEnd = useCallback(() => {
    setIsLoading(false);
  }, []);

  const handleError = useCallback(() => {
    setIsLoading(false);
    setHasError(true);
  }, []);

  return (
    <View style={[styles.container, style]}>
      <Image
        source={{ uri: hasError ? placeholder : uri }}
        style={[styles.image, style]}
        resizeMode={resizeMode}
        onLoadStart={handleLoadStart}
        onLoadEnd={handleLoadEnd}
        onError={handleError}
        accessibilityLabel={accessibilityLabel}
      />
      {isLoading && (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="small" color={colors.primary} />
        </View>
      )}
    </View>
  );
});

const styles = StyleSheet.create({
  container: {
    position: 'relative',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  loadingContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.surface,
  },
});
