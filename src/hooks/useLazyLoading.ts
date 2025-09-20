import { useState, useEffect, useCallback } from 'react';

interface UseLazyLoadingOptions {
  threshold?: number;
  rootMargin?: string;
  triggerOnce?: boolean;
}

/**
 * Hook for implementing lazy loading with Intersection Observer
 */
export const useLazyLoading = (
  options: UseLazyLoadingOptions = {}
) => {
  const {
    threshold = 0.1,
    rootMargin = '50px',
    triggerOnce = true,
  } = options;

  const [isIntersecting, setIsIntersecting] = useState(false);
  const [hasIntersected, setHasIntersected] = useState(false);
  const [ref, setRef] = useState<HTMLElement | null>(null);

  const handleIntersection = useCallback((entries: IntersectionObserverEntry[]) => {
    const [entry] = entries;
    const isVisible = entry.isIntersecting;
    
    setIsIntersecting(isVisible);
    
    if (isVisible && !hasIntersected) {
      setHasIntersected(true);
    }
  }, [hasIntersected]);

  useEffect(() => {
    if (!ref) return;

    // Check if IntersectionObserver is available
    if (typeof window === 'undefined' || !window.IntersectionObserver) {
      // Fallback for environments without IntersectionObserver
      setIsIntersecting(true);
      setHasIntersected(true);
      return;
    }

    const observer = new IntersectionObserver(handleIntersection, {
      threshold,
      rootMargin,
    });

    observer.observe(ref);

    return () => {
      observer.unobserve(ref);
    };
  }, [ref, handleIntersection, threshold, rootMargin]);

  const shouldLoad = triggerOnce ? hasIntersected : isIntersecting;

  return {
    ref: setRef,
    isIntersecting,
    hasIntersected,
    shouldLoad,
  };
};

/**
 * Hook for implementing pagination with lazy loading
 */
export const usePagination = <T>(
  initialData: T[] = [],
  pageSize: number = 20
) => {
  const [data, setData] = useState<T[]>(initialData);
  const [currentPage, setCurrentPage] = useState(1);
  const [isLoading, setIsLoading] = useState(false);
  const [hasMore, setHasMore] = useState(true);

  const loadMore = useCallback(async (loadFunction: (page: number, size: number) => Promise<T[]>) => {
    if (isLoading || !hasMore) return;

    setIsLoading(true);
    try {
      const newData = await loadFunction(currentPage + 1, pageSize);
      
      if (newData.length === 0) {
        setHasMore(false);
      } else {
        setData(prev => [...prev, ...newData]);
        setCurrentPage(prev => prev + 1);
      }
    } catch (error) {
      console.error('Error loading more data:', error);
    } finally {
      setIsLoading(false);
    }
  }, [currentPage, pageSize, isLoading, hasMore]);

  const reset = useCallback((newData: T[] = []) => {
    setData(newData);
    setCurrentPage(1);
    setIsLoading(false);
    setHasMore(true);
  }, []);

  return {
    data,
    currentPage,
    isLoading,
    hasMore,
    loadMore,
    reset,
  };
};
