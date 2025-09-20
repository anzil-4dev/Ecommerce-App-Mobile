import { useEffect } from 'react';
import { useDispatch } from 'react-redux';
import * as Network from 'expo-network';
import { AppDispatch } from '../store';
import { checkNetworkStatus, setOfflineStatus } from '../store/slices/appSlice';

/**
 * Hook to monitor network status and update Redux state
 */
export const useNetworkStatus = () => {
  const dispatch = useDispatch<AppDispatch>();

  useEffect(() => {
    let isMounted = true;

    const checkStatus = async () => {
      try {
        const networkState = await Network.getNetworkStateAsync();
        const isOnline = networkState.isConnected && networkState.isInternetReachable;
        
        if (isMounted) {
          dispatch(setOfflineStatus(!isOnline));
        }
      } catch (error) {
        console.warn('Failed to check network status:', error);
        if (isMounted) {
          dispatch(setOfflineStatus(true)); // Assume offline on error
        }
      }
    };

    // Check initial status
    checkStatus();

    // Set up interval to check network status periodically
    const interval = setInterval(checkStatus, 10000); // Check every 10 seconds

    return () => {
      isMounted = false;
      clearInterval(interval);
    };
  }, [dispatch]);
};
