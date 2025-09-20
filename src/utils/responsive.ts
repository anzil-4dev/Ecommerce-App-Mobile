import { Dimensions, Platform } from 'react-native';

const { width, height } = Dimensions.get('window');

// Responsive breakpoints based on user requirements:
// < 640px  - 1 column (Small Mobile)
// 640-767px - 2 columns (Tablet)
// 768-979px - 3 columns (Desktop)
// 980-1439px - 4 columns (Large Desktop)
// >= 1440px - 5 columns (XLarge Desktop)
export const isSmallMobile = width < 640;
export const isTablet = width >= 640 && width < 768;
export const isDesktop = width >= 768 && width < 980;
export const isLargeDesktop = width >= 980 && width < 1440;
export const isXLargeDesktop = width >= 1440;
export const isMobile = width < 640;

// Web-specific responsive utilities
export const isWeb = Platform.OS === 'web';

export const getColumns = () => {
  if (isWeb) {
    if (isXLargeDesktop) {
      return 5; // 5 columns for > 1440px
    }
    if (isLargeDesktop) {
      return 4; // 4 columns for 980-1439px
    }
    if (isDesktop) {
      return 3; // 3 columns for 768-979px
    }
    if (isTablet) {
      return 2; // 2 columns for 640-767px
    }
    if (isSmallMobile) {
      return 1; // 1 column for < 640px
    }
    return 1; // 1 column for mobile
  }
  return isTablet ? 2 : 1; // Native mobile/tablet
};

// Get item width for flex-wrap layout
export const getFlexItemWidth = (padding: number = 20, gap: number = 20) => {
  if (isWeb) {
    if (isXLargeDesktop) {
      return `calc((100% - ${gap * 4}px) / 5)`; // 5 columns
    }
    if (isLargeDesktop) {
      return `calc((100% - ${gap * 3}px) / 4)`; // 4 columns
    }
    if (isDesktop) {
      return `calc((100% - ${gap * 2}px) / 3)`; // 3 columns
    }
    if (isTablet) {
      return `calc((100% - ${gap}px) / 2)`; // 2 columns
    }
    if (isSmallMobile) {
      return '100%'; // 1 column
    }
    return '100%';
  }
  
  if (isTablet) {
    return `calc((100% - ${gap}px) / 2)`;
  }

  return '100%';
};

// Get minimum item width for flex-wrap
export const getMinItemWidth = () => {
  if (isWeb) {
    if (isXLargeDesktop) {
      return 250; // Minimum width for > 1440px
    }
    if (isLargeDesktop) {
      return 280; // Minimum width for 980-1439px
    }
    if (isDesktop) {
      return 300; // Minimum width for 768-979px
    }
    if (isTablet) {
      return 320; // Minimum width for 640-767px
    }
    return 350; // Minimum width for < 640px
  }
  return isTablet ? 320 : 350;
};

export const getItemWidth = (padding: number = 20) => {
  const columns = getColumns();
  const gap = 20; // Gap between columns
  
  if (isWeb) {
    return (width - padding * 2 - gap * (columns - 1)) / columns;
  }
  
  if (isTablet) {
    return (width - padding * 3) / 2; // 2 columns with padding
  }
  return width - padding * 2; // 1 column with padding
};

// Container width for web layouts
export const getContainerWidth = () => {
  if (isWeb) {
    if (isXLargeDesktop) {
      return Math.min(width, 1600); // Max width for > 1440px
    }
    if (isLargeDesktop) {
      return Math.min(width, 1400); // Max width for 980-1439px
    }
    if (isDesktop) {
      return Math.min(width, 1200); // Max width for 768-979px
    }
    if (isTablet) {
      return Math.min(width, 900); // Max width for 640-767px
    }
    return width; // Full width for < 640px
  }
  return width;
};

// Responsive spacing
export const getResponsiveSpacing = (base: number) => {
  if (isWeb) {
    if (isXLargeDesktop) {
      return base * 1.6;
    }
    if (isLargeDesktop) {
      return base * 1.5;
    }
    if (isDesktop) {
      return base * 1.25;
    }
    if (isTablet) {
      return base * 1.1;
    }
  }
  return base;
};

// Responsive font size
export const getResponsiveFontSize = (base: number) => {
  if (isWeb) {
    if (isXLargeDesktop) {
      return Math.max(base * 1.2, base + 3); // Larger scaling for > 1440px
    }
    if (isLargeDesktop) {
      return Math.max(base * 1.15, base + 2); // More conservative scaling
    }
    if (isDesktop) {
      return Math.max(base * 1.08, base + 1); // Slight increase for desktop
    }
    if (isTablet) {
      return Math.max(base * 1.03, base + 0.5); // Very slight increase for tablet
    }
  }
  return base;
};
