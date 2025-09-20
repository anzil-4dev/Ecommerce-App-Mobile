import { ErrorHandler, RetryManager } from '../utils/errorHandler';
import { ErrorState } from '../types';

describe('ErrorHandler', () => {
  describe('createErrorState', () => {
    it('should create network error state', () => {
      const error = new Error('Network request failed');
      const errorState = ErrorHandler.createErrorState(error, 'test');
      
      expect(errorState.type).toBe('network');
      expect(errorState.retryable).toBe(true);
      expect(errorState.message).toContain('Network connection failed');
    });

    it('should create API error state', () => {
      const error = new Error('HTTP error! status: 500');
      const errorState = ErrorHandler.createErrorState(error, 'test');
      
      expect(errorState.type).toBe('api');
      expect(errorState.retryable).toBe(true);
      expect(errorState.message).toContain('Server error occurred');
    });

    it('should create storage error state', () => {
      const error = new Error('AsyncStorage error');
      const errorState = ErrorHandler.createErrorState(error, 'test');
      
      expect(errorState.type).toBe('storage');
      expect(errorState.retryable).toBe(false);
      expect(errorState.message).toContain('Failed to save data locally');
    });

    it('should create validation error state', () => {
      const error = new Error('Invalid data provided');
      const errorState = ErrorHandler.createErrorState(error, 'test');
      
      expect(errorState.type).toBe('validation');
      expect(errorState.retryable).toBe(false);
      expect(errorState.message).toContain('Invalid data provided');
    });

    it('should create unknown error state for non-Error objects', () => {
      const error = 'String error';
      const errorState = ErrorHandler.createErrorState(error, 'test');
      
      expect(errorState.type).toBe('unknown');
      expect(errorState.retryable).toBe(true);
      expect(errorState.message).toContain('Unknown error occurred');
    });

    it('should include context in error message', () => {
      const error = new Error('Test error');
      const errorState = ErrorHandler.createErrorState(error, 'testContext');
      
      expect(errorState.message).toContain('testContext');
    });
  });

  describe('getErrorMessage', () => {
    it('should return error message', () => {
      const errorState: ErrorState = {
        message: 'Test error message',
        type: 'unknown',
        retryable: true,
        timestamp: Date.now(),
      };
      
      expect(ErrorHandler.getErrorMessage(errorState)).toBe('Test error message');
    });
  });

  describe('shouldRetry', () => {
    it('should return true for retryable errors', () => {
      const errorState: ErrorState = {
        message: 'Test error',
        type: 'network',
        retryable: true,
        timestamp: Date.now(),
      };
      
      expect(ErrorHandler.shouldRetry(errorState)).toBe(true);
    });

    it('should return false for non-retryable errors', () => {
      const errorState: ErrorState = {
        message: 'Test error',
        type: 'validation',
        retryable: false,
        timestamp: Date.now(),
      };
      
      expect(ErrorHandler.shouldRetry(errorState)).toBe(false);
    });
  });

  describe('getRetryDelay', () => {
    it('should return exponential backoff delay', () => {
      const delay1 = ErrorHandler.getRetryDelay(0, 'network');
      const delay2 = ErrorHandler.getRetryDelay(1, 'network');
      const delay3 = ErrorHandler.getRetryDelay(2, 'network');
      
      expect(delay2).toBeGreaterThan(delay1);
      expect(delay3).toBeGreaterThan(delay2);
    });

    it('should apply multiplier for network errors', () => {
      const networkDelay = ErrorHandler.getRetryDelay(1, 'network');
      const apiDelay = ErrorHandler.getRetryDelay(1, 'api');
      
      expect(networkDelay).toBeGreaterThan(apiDelay);
    });

    it('should cap delay at maximum', () => {
      const delay = ErrorHandler.getRetryDelay(10, 'network');
      
      expect(delay).toBeLessThanOrEqual(30000);
    });
  });
});

describe('RetryManager', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should execute operation successfully on first try', async () => {
    const mockOperation = jest.fn().mockResolvedValue('success');
    
    const result = await RetryManager.executeWithRetry(mockOperation, 'test');
    
    expect(result).toBe('success');
    expect(mockOperation).toHaveBeenCalledTimes(1);
  });

  it('should retry on failure and eventually succeed', async () => {
    const mockOperation = jest.fn()
      .mockRejectedValueOnce(new Error('Network error'))
      .mockRejectedValueOnce(new Error('Network error'))
      .mockResolvedValue('success');
    
    const result = await RetryManager.executeWithRetry(mockOperation, 'test', 3);
    
    expect(result).toBe('success');
    expect(mockOperation).toHaveBeenCalledTimes(3);
  });

  it('should throw error after max attempts', async () => {
    const mockOperation = jest.fn().mockRejectedValue(new Error('Network error'));
    
    await expect(
      RetryManager.executeWithRetry(mockOperation, 'test', 2)
    ).rejects.toThrow('Network error');
    
    expect(mockOperation).toHaveBeenCalledTimes(2);
  });

  it('should clear retry state', () => {
    RetryManager.clearRetryState('test');
    // This is a void function, so we just verify it doesn't throw
    expect(true).toBe(true);
  });
});
