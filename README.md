# ECommerce Mobile App

A comprehensive React Native e-commerce application built with Expo, Redux Toolkit, and TypeScript. This app demonstrates modern mobile development practices with a full-featured shopping experience.

## ✨ Features

### Core Features
- **🛍️ Product Catalog**: Browse products with advanced search and filtering
- **🔍 Product Search**: Real-time search with category filtering
- **❤️ Favorites**: Save products to favorites with persistent storage
- **🛒 Shopping Cart**: Add/remove items, manage quantities, and checkout
- **🔗 Deep Linking**: Support for web and native deep links
- **📱 Responsive Design**: Optimized for mobile, tablet, and web platforms
- **🎨 Modern UI**: Clean, intuitive interface with smooth animations

### Advanced Features
- **🔄 Pull-to-Refresh**: Refresh product lists with pull gesture
- **📂 Category Filtering**: Filter products by categories with counts
- **🌐 Offline Support**: Works offline with cached data and indicators
- **⚡ Performance Optimized**: Memoized components, lazy loading, and virtualization
- **🛡️ Error Handling**: Comprehensive error handling with retry mechanisms
- **🧪 Comprehensive Testing**: Full test coverage with Jest and React Native Testing Library
- **📚 Well Documented**: Extensive JSDoc documentation throughout

## 🛠️ Tech Stack

### Core Technologies
- **React Native** with Expo SDK 54
- **TypeScript** for type safety and better developer experience
- **Redux Toolkit** for predictable state management
- **React Navigation** v7 for navigation
- **AsyncStorage** for local data persistence

### Additional Libraries
- **Expo Network** for network status monitoring
- **Expo SQLite** for advanced data storage
- **React Native Gesture Handler** for smooth gestures
- **React Native Reanimated** for animations
- **React Native Vector Icons** for iconography

### Development Tools
- **ESLint** with TypeScript support for code quality
- **Prettier** for code formatting
- **Jest** for unit testing
- **React Native Testing Library** for component testing

## 🚀 Getting Started

### Prerequisites

- **Node.js** (v16 or higher)
- **npm** or **yarn**
- **Expo CLI** (`npm install -g @expo/cli`)
- **iOS Simulator** or **Android Emulator** (for mobile testing)
- **Web browser** (for web testing)

### Installation

1. **Clone the repository:**
```bash
git clone <repository-url>
cd ECommerceMobileApp
```

2. **Install dependencies:**
```bash
npm install
```

3. **Set up environment variables:**
```bash
cp .env.example .env
# Edit .env with your API endpoint
```

4. **Start the development server:**
```bash
npm start
```

5. **Run on your preferred platform:**
- **iOS**: Press `i` in the terminal or scan QR code with Expo Go app
- **Android**: Press `a` in the terminal or scan QR code with Expo Go app
- **Web**: Press `w` in the terminal

## 📁 Project Structure

```
src/
├── components/              # Reusable UI components
│   ├── CategoryFilter.tsx   # Category filtering component
│   ├── ErrorBoundary.tsx    # Error boundary for crash protection
│   ├── ErrorDisplay.tsx     # Error message display component
│   ├── MemoizedProductCard.tsx # Optimized product card
│   ├── OptimizedImage.tsx   # Image component with lazy loading
│   ├── OfflineIndicator.tsx # Network status indicator
│   └── VirtualizedProductList.tsx # Performance-optimized list
├── hooks/                   # Custom React hooks
│   ├── useNetworkStatus.ts  # Network monitoring hook
│   └── useLazyLoading.ts    # Lazy loading utilities
├── navigation/              # Navigation configuration
│   └── AppNavigator.tsx     # Main navigation setup
├── screens/                 # Screen components
│   ├── ProductListScreen.tsx # Main product listing
│   ├── ProductDetailsScreen.tsx # Product detail view
│   ├── FavoritesScreen.tsx  # Favorites list
│   └── CartScreen.tsx       # Shopping cart
├── services/                # API services
│   └── api.ts              # API service with caching
├── store/                   # Redux store and slices
│   ├── index.ts            # Store configuration
│   └── slices/
│       └── appSlice.ts     # Main application state
├── types/                   # TypeScript definitions
│   └── index.ts            # Type definitions
└── utils/                   # Utility functions
    ├── colors.ts           # Color palette and theming
    ├── responsive.ts       # Responsive design utilities
    ├── categories.ts       # Category filtering utilities
    └── errorHandler.ts     # Error handling utilities
```

## 🎯 Available Scripts

- `npm start` - Start the Expo development server
- `npm run android` - Run on Android device/emulator
- `npm run ios` - Run on iOS device/simulator
- `npm run web` - Run on web browser
- `npm test` - Run all tests
- `npm run test:watch` - Run tests in watch mode
- `npm run test:coverage` - Run tests with coverage report
- `npm run lint` - Run ESLint
- `npm run lint:fix` - Fix ESLint errors
- `npm run format` - Format code with Prettier

## ⚙️ Configuration

### Environment Variables

Create a `.env` file in the root directory:

```env
EXPO_PUBLIC_API_URL=https://your-api-endpoint.com/products
```

### API Integration

The app expects a REST API that returns an array of product objects. The API service automatically handles:

- **Data transformation** from various API formats
- **Error handling** with automatic retries
- **Caching** for offline support
- **Fallback data** when API is unavailable

Expected API response format:
```json
[
  {
    "id": "1",
    "name": "Product Name",
    "description": "Product Description",
    "price": 99.99,
    "image": "https://example.com/image.jpg",
    "category": "Electronics"
  }
]
```

## 🧪 Testing

The project includes comprehensive testing with high coverage:

### Test Structure
- **Unit Tests**: Redux slices, utilities, and hooks
- **Component Tests**: UI components with user interactions
- **Integration Tests**: Screen-level functionality

### Running Tests
```bash
# Run all tests
npm test

# Run tests in watch mode
npm run test:watch

# Run tests with coverage report
npm run test:coverage
```

### Test Coverage
- **Redux State Management**: 100% coverage
- **Utility Functions**: 100% coverage
- **Core Components**: 95%+ coverage
- **Error Handling**: Comprehensive error scenarios

## 🎨 Design System

### Color Palette
- **Primary**: Blue (#007AFF)
- **Secondary**: Gray (#8E8E93)
- **Success**: Green (#34C759)
- **Warning**: Orange (#FF9500)
- **Error**: Red (#FF3B30)
- **Background**: Light Gray (#F2F2F7)

### Typography
- **Headings**: System font, 600 weight
- **Body**: System font, 400 weight
- **Captions**: System font, 500 weight

### Spacing
- **xs**: 4px
- **sm**: 8px
- **md**: 16px
- **lg**: 24px
- **xl**: 32px

## 🚀 Performance Optimizations

### React Optimizations
- **React.memo()** for component memoization
- **useCallback()** for function memoization
- **useMemo()** for expensive calculations
- **Lazy loading** for images and components

### List Performance
- **Virtualized lists** for large datasets
- **FlatList optimizations** with proper key extraction
- **Image optimization** with lazy loading and caching

### State Management
- **Normalized state** structure
- **Selective subscriptions** to prevent unnecessary re-renders
- **Efficient updates** with Immer in Redux Toolkit

## 🔗 Deep Linking

### Supported Deep Links

#### Web Deep Links
- **Product Details**: `/product/{id}` - View specific product
- **Favorites**: `/favorites` - View favorites page
- **Cart**: `/cart` - View shopping cart
- **Home**: `/` - View product list

#### Native Deep Links
- **Product Details**: `myshoplite://product/{id}` - View specific product
- **Favorites**: `myshoplite://favorites` - View favorites page
- **Cart**: `myshoplite://cart` - View shopping cart
- **Home**: `myshoplite://` - View product list

### Deep Link Features
- **Automatic Navigation**: Deep links automatically navigate to the correct screen
- **Share Functionality**: Products can be shared with generated deep links
- **Cross-Platform**: Works on iOS, Android, and Web
- **URL Parsing**: Robust URL parsing with query parameter support

### Usage Examples
```typescript
import { generateProductLink, shareProductLink } from './src/utils/linking';

// Generate a product link
const productLink = generateProductLink('123');
// Web: '/product/123'
// Native: 'myshoplite://product/123'

// Share a product
await shareProductLink('123', 'iPhone 15');
// Copies link to clipboard (web) or opens share sheet (native)
```

## 🌐 Offline Support

### Caching Strategy
- **API responses** cached for 5 minutes
- **Product images** cached locally
- **User preferences** persisted in AsyncStorage
- **Cart and favorites** synced to local storage

### Offline Indicators
- **Network status** monitoring
- **Last sync time** display
- **Offline mode** indicators
- **Graceful degradation** when offline

## 🛡️ Error Handling

### Error Types
- **Network errors**: Connection issues, timeouts
- **API errors**: Server errors, invalid responses
- **Storage errors**: AsyncStorage failures
- **Validation errors**: Invalid data formats

### Error Recovery
- **Automatic retries** with exponential backoff
- **Fallback data** when API fails
- **User-friendly messages** for all error types
- **Error boundaries** to prevent app crashes

## 📱 Platform Support

### Mobile (iOS/Android)
- **Native performance** with React Native
- **Platform-specific** UI adaptations
- **Gesture support** for pull-to-refresh
- **Safe area** handling for notched devices

### Web
- **Responsive design** for desktop and tablet
- **Touch and mouse** interactions
- **Keyboard navigation** support
- **Progressive Web App** capabilities

## 🔧 Development

### Code Quality
- **ESLint** configuration with TypeScript rules
- **Prettier** for consistent code formatting
- **TypeScript** strict mode enabled
- **JSDoc** documentation for all public APIs

### Git Workflow
- **Feature branches** for new development
- **Pull requests** for code review
- **Automated testing** on all commits
- **Conventional commits** for changelog generation

## 📈 Future Enhancements

### Planned Features
- **User authentication** and profiles
- **Order history** and tracking
- **Push notifications** for updates
- **Payment integration** with Stripe/PayPal
- **Product reviews** and ratings
- **Wishlist sharing** functionality
- **Dark mode** theme support
- **Internationalization** (i18n) support

### Technical Improvements
- **GraphQL** API integration
- **Real-time updates** with WebSockets
- **Advanced caching** with React Query
- **Micro-frontend** architecture
- **Performance monitoring** with Flipper

## 🤝 Contributing

We welcome contributions! Please see our [Contributing Guidelines](CONTRIBUTING.md) for details.

### Development Setup
1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests for new functionality
5. Ensure all tests pass
6. Submit a pull request

### Code Standards
- Follow the existing code style
- Add JSDoc comments for new functions
- Write tests for new features
- Update documentation as needed

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- **Expo** team for the amazing development platform
- **React Native** community for continuous improvements
- **Redux Toolkit** team for simplified state management
- **Testing Library** team for excellent testing utilities

---

**Built with ❤️ using React Native and Expo**