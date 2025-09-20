import React, { useEffect } from 'react';
import { StatusBar } from 'expo-status-bar';
import { Provider } from 'react-redux';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { View, StyleSheet } from 'react-native';

import { store } from './src/store';
import { loadFavorites, loadCart } from './src/store/slices/appSlice';
import AppNavigator from './src/navigation/AppNavigator';
import { OfflineIndicator } from './src/components/OfflineIndicator';
import { useNetworkStatus } from './src/hooks/useNetworkStatus';
import { ErrorBoundary } from './src/components/ErrorBoundary';

/**
 * Main app content component with network monitoring
 * 
 * This component handles the core app functionality including:
 * - Network status monitoring
 * - Offline indicator display
 * - Navigation and status bar setup
 * 
 * @returns JSX element containing the main app UI
 */
const AppContent: React.FC = () => {
  useNetworkStatus();

  return (
    <View style={styles.container}>
      <AppNavigator />
      <OfflineIndicator />
      <StatusBar style="auto" />
    </View>
  );
};

/**
 * Main App component
 * 
 * This is the root component of the e-commerce mobile application.
 * It sets up the Redux store, loads initial data from storage,
 * and provides error boundary protection for the entire app.
 * 
 * Features:
 * - Redux store provider
 * - Safe area context for device-specific layouts
 * - Error boundary for crash protection
 * - Initial data loading from AsyncStorage
 * - Network status monitoring
 * - Offline support indicators
 * 
 * @returns JSX element containing the complete app structure
 */
export default function App() {
  useEffect(() => {
    // Load data from storage when app starts
    store.dispatch(loadFavorites());
    store.dispatch(loadCart());
  }, []);

  return (
    <Provider store={store}>
      <SafeAreaProvider>
        <ErrorBoundary>
          <AppContent />
        </ErrorBoundary>
      </SafeAreaProvider>
    </Provider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});
