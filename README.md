# ECommerce Mobile App

A comprehensive React Native e-commerce application built with Expo, Redux Toolkit, and TypeScript. This app demonstrates modern mobile development practices with a full-featured shopping experience.

## 🚀 Project Setup Instructions

### Prerequisites
- **Node.js** (v16 or higher)
- **npm** or **yarn**
- **Expo CLI** (`npm install -g @expo/cli`)
- **iOS Simulator** or **Android Emulator** (for mobile testing)
- **Web browser** (for web testing)

### Installation & Running

1. **Clone the repository:**
```bash
git clone <repository-url>
cd Ecommerce-App-Mobile
```

2. **Install dependencies:**
```bash
npm install
```

3. **Run on iOS:**
```bash
npm run ios
```

4. **Run on Android:**
```bash
npm run android
```

5. **Run on Web:**
```bash
npm run web
```

## 📱 Project Overview

### Brief Description
This is a modern e-commerce mobile application that provides a complete shopping experience with product browsing, search functionality, favorites management, and shopping cart features. The app is built using React Native with Expo for cross-platform compatibility.

### Technologies Used
- **React Native** with Expo SDK 54
- **TypeScript** for type safety
- **Redux Toolkit** for state management
- **React Navigation** v7 for navigation
- **AsyncStorage** for local data persistence
- **Expo Network** for network monitoring
- **Jest** & **React Native Testing Library** for testing

### Key Features Implemented
- **🛍️ Product Catalog**: Browse products with advanced search and filtering
- **🔍 Product Search**: Real-time search with category filtering
- **❤️ Favorites**: Save products to favorites with persistent storage
- **🛒 Shopping Cart**: Add/remove items, manage quantities
- **🔗 Deep Linking**: Support for web and native deep links
- **📱 Responsive Design**: Optimized for mobile, tablet, and web platforms
- **🌐 Offline Support**: Works offline with cached data and indicators
- **⚡ Performance Optimized**: Memoized components, lazy loading, and virtualization

## 🏗️ Technical Decisions & Architecture

### State Management Approach and Rationale
**Redux Toolkit** was chosen for state management because:
- **Predictable state updates** with immutable patterns
- **Built-in middleware** for async operations and side effects
- **DevTools integration** for debugging and time-travel debugging
- **TypeScript support** with excellent type inference
- **Reduced boilerplate** compared to traditional Redux
- **Normalized state structure** for efficient data management

The app uses a single `appSlice` that manages:
- Product catalog and search state
- Favorites list with persistence
- Shopping cart with quantity management
- Network status and error states

### Component Architecture Decisions
**Functional Components with Hooks** approach:
- **Custom hooks** for reusable logic (`useNetworkStatus`, `useLazyLoading`)
- **Memoized components** (`React.memo`, `useCallback`, `useMemo`) for performance
- **Compound components** pattern for complex UI elements
- **Error boundaries** for graceful error handling
- **Higher-order components** for cross-cutting concerns

**Component hierarchy:**
```
App
├── AppNavigator (Navigation)
├── Screens (ProductList, ProductDetails, Favorites, Cart)
├── Components (ProductCard, SearchBar, CategoryFilter)
└── Hooks (Custom business logic)
```

### Data Persistence Strategy
**Multi-layer persistence approach:**
- **AsyncStorage** for user preferences and app state
- **Redux Persist** for automatic state hydration
- **API response caching** with 5-minute TTL
- **Image caching** with lazy loading
- **Offline-first** architecture with fallback data

**Persistence layers:**
1. **Memory**: Redux store for active session
2. **Local Storage**: AsyncStorage for user data
3. **Cache**: API responses and images
4. **Network**: Real-time API updates

### Performance Considerations
**React Native Performance Optimizations:**
- **Virtualized lists** (`VirtualizedProductList`) for large datasets
- **Image optimization** with lazy loading and caching
- **Component memoization** to prevent unnecessary re-renders
- **Lazy loading** for screens and components
- **FlatList optimizations** with proper key extraction
- **Memory management** with proper cleanup

**Bundle optimization:**
- **Tree shaking** for unused code elimination
- **Code splitting** for better loading times
- **Asset optimization** for images and icons
- **Metro bundler** configuration for optimal builds

### Security Considerations
**Data Security Measures:**
- **Input validation** for all user inputs
- **XSS prevention** with proper text rendering
- **Secure storage** using AsyncStorage for sensitive data
- **API request validation** with TypeScript types
- **Error boundary** to prevent sensitive data exposure
- **Network security** with HTTPS enforcement

**Privacy Protection:**
- **No sensitive data logging** in production
- **Secure deep linking** with URL validation
- **Local data encryption** for user preferences
- **GDPR compliance** considerations for data handling

### Testing Strategy
**Comprehensive Testing Approach:**
- **Unit Tests**: Redux slices, utilities, and hooks (100% coverage)
- **Component Tests**: UI components with user interactions (95%+ coverage)
- **Integration Tests**: Screen-level functionality and navigation
- **E2E Tests**: Critical user flows and deep linking

**Testing Tools:**
- **Jest** for unit testing and mocking
- **React Native Testing Library** for component testing
- **Custom test utilities** for common patterns
- **Mock data** for consistent testing environment

**Test Coverage Goals:**
- Redux State Management: 100%
- Utility Functions: 100%
- Core Components: 95%+
- Error Handling: Comprehensive scenarios

## 📸 Screenshots

> **Note**: Screenshot files should be placed in the `screenshots/` directory. The images referenced below are examples of the app's key screens and functionality.

### Main Product List Screen
![Product List Screen](./screenshots/product-list-screen.png)
- Clean, modern interface with blue header and "E-Commerce App" title
- Search bar with "Search products..." placeholder
- Grid layout displaying 10 product cards in 2 rows
- Each product card shows image, name, price, and interaction controls
- Heart icons for favorites and quantity selectors for cart management
- Bottom navigation with Products, Favorites, and Cart tabs

### Shopping Cart Screen
![Shopping Cart Screen](./screenshots/cart-screen.png)
- Two-section layout: cart items on left, order summary on right
- Individual product cards with images, names, prices, and quantity controls
- Quantity selectors with minus/plus buttons and current quantity display
- Red "Remove" buttons for each cart item
- Order summary showing items count, subtotal, tax, and total
- "Clear Cart" and "Checkout" action buttons
- Bottom navigation highlighting the Cart tab

### Favorites Screen
![Favorites Screen](./screenshots/favorites-screen.png)
- Blue header with "Favorites" title
- Grid layout of favorited products with heart icons
- Product cards showing images, names, and prices
- Heart icons filled/outlined to indicate favorite status
- Clean, minimal design with proper spacing
- Bottom navigation highlighting the Favorites tab

### Product Details Screen
![Product Details Screen](./screenshots/product-details-screen.png)
- Large product image at the top
- Product name, price, and description
- Add to cart and favorite toggle functionality
- Quantity controls for cart management
- Share button in the header
- Responsive design for different screen sizes

### Responsive Design Examples
- **Mobile Layout**: Single column optimized for touch interaction
- **Web Layout**: Multiple-column layout for desktop viewing
- **Tablet Layout**: Adaptive design based on screen size
- **Cross-platform**: Consistent experience across iOS, Android, and Web


## 🎯 Available Scripts

- `npm start` - Start the Expo development server
- `npm run android` - Run on Android device/emulator
- `npm run ios` - Run on iOS device/simulator
- `npm run web` - Run on web browser
- `npm test` - Run all tests
- `npm run test:watch` - Run tests in watch mode
- `npm run test:coverage` - Run tests with coverage report

## ⚙️ Configuration

### Environment Variables
Create a `.env` file in the root directory:
```env
EXPO_PUBLIC_API_URL=https://your-api-endpoint.com/products
```

### API Integration
The app expects a REST API that returns an array of product objects:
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

## 📁 Project Structure

```
src/
├── components/              # Reusable UI components
├── hooks/                   # Custom React hooks
├── navigation/              # Navigation configuration
├── screens/                 # Screen components
├── services/                # API services
├── store/                   # Redux store and slices
├── types/                   # TypeScript definitions
└── utils/                   # Utility functions
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests for new functionality
5. Ensure all tests pass
6. Submit a pull request

## 📄 License

This project is licensed under the MIT License.

---

**Built with ❤️ using React Native and Expo**