import { ErrorState } from '../types';

/**
 * Error handling utility for consistent error management across the app
 */
export class ErrorHandler {
  /**
   * Creates a standardized error state from various error types
   */
  static createErrorState(error: unknown, context?: string): ErrorState {
    const timestamp = Date.now();
    
    if (error instanceof Error) {
      // Network errors
      if (error.message.includes('Network request failed') || 
          error.message.includes('fetch')) {
        return {
          message: 'Network connection failed. Please check your internet connection.',
          type: 'network',
          retryable: true,
          timestamp,
        };
      }
      
      // API errors
      if (error.message.includes('HTTP error') || 
          error.message.includes('API')) {
        return {
          message: 'Server error occurred. Please try again later.',
          type: 'api',
          retryable: true,
          timestamp,
        };
      }
      
      // Storage errors
      if (error.message.includes('AsyncStorage') || 
          error.message.includes('storage')) {
        return {
          message: 'Failed to save data locally. Some features may not work offline.',
          type: 'storage',
          retryable: false,
          timestamp,
        };
      }
      
      // Validation errors
      if (error.message.includes('Invalid') || 
          error.message.includes('validation')) {
        return {
          message: 'Invalid data provided. Please check your input.',
          type: 'validation',
          retryable: false,
          timestamp,
        };
      }
      
      // Generic error with context
      return {
        message: context ? `${context}: ${error.message}` : error.message,
        type: 'unknown',
        retryable: true,
        timestamp,
      };
    }
    
    // Non-Error objects
    return {
      message: context ? `${context}: Unknown error occurred` : 'An unexpected error occurred',
      type: 'unknown',
      retryable: true,
      timestamp,
    };
  }

  /**
   * Gets user-friendly error message for display
   */
  static getErrorMessage(errorState: ErrorState): string {
    return errorState.message;
  }

  /**
   * Determines if an error should trigger a retry mechanism
   */
  static shouldRetry(errorState: ErrorState): boolean {
    return errorState.retryable;
  }

  /**
   * Gets retry delay based on error type and attempt count
   */
  static getRetryDelay(attempt: number, errorType: ErrorState['type']): number {
    const baseDelay = 1000; // 1 second
    const maxDelay = 30000; // 30 seconds
    
    // Exponential backoff with jitter
    const delay = Math.min(baseDelay * Math.pow(2, attempt), maxDelay);
    const jitter = Math.random() * 1000; // Add up to 1 second of jitter
    
    // Network errors get longer delays
    const multiplier = errorType === 'network' ? 2 : 1;
    
    return Math.floor(delay * multiplier + jitter);
  }

  /**
   * Logs error for debugging purposes
   */
  static logError(error: unknown, context?: string): void {
    if (__DEV__) {
      console.error(`[ErrorHandler] ${context || 'Unknown context'}:`, error);
    }
  }
}

/**
 * Retry utility for async operations
 */
export class RetryManager {
  private static retryAttempts = new Map<string, number>();
  
  /**
   * Executes an async operation with retry logic
   */
  static async executeWithRetry<T>(
    operation: () => Promise<T>,
    context: string,
    maxAttempts: number = 3
  ): Promise<T> {
    const attempt = this.retryAttempts.get(context) || 0;
    
    try {
      const result = await operation();
      // Reset retry count on success
      this.retryAttempts.delete(context);
      return result;
    } catch (error) {
      const errorState = ErrorHandler.createErrorState(error, context);
      
      if (attempt < maxAttempts && ErrorHandler.shouldRetry(errorState)) {
        const delay = ErrorHandler.getRetryDelay(attempt, errorState.type);
        
        console.log(`Retrying ${context} in ${delay}ms (attempt ${attempt + 1}/${maxAttempts})`);
        
        this.retryAttempts.set(context, attempt + 1);
        
        await new Promise(resolve => setTimeout(resolve, delay));
        return this.executeWithRetry(operation, context, maxAttempts);
      }
      
      // Max attempts reached or non-retryable error
      this.retryAttempts.delete(context);
      throw error;
    }
  }
  
  /**
   * Clears retry state for a specific context
   */
  static clearRetryState(context: string): void {
    this.retryAttempts.delete(context);
  }
}
