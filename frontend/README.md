# Frontend

React.js frontend for the Marketplace application built with Vite and Tailwind CSS.

## Setup

1. Install dependencies:
```bash
npm install
```

2. Configure environment:
```bash
cp .env.example .env
# Edit .env with your configuration
```

3. Start development server:
```bash
npm run dev
```

The application will be available at http://localhost:5173

## Build for Production

```bash
npm run build
```

The optimized production build will be in the `dist` directory.

## Preview Production Build

```bash
npm run preview
```

## Project Structure

- `src/App.jsx` - Main application component with routing
- `src/main.jsx` - Application entry point
- `src/index.css` - Global styles and Tailwind imports
- `src/components/` - Reusable React components
  - `Layout.jsx` - Main layout with header and footer
  - `ProductCard.jsx` - Product card component
  - `ProtectedRoute.jsx` - Authentication guard
  - `AdminRoute.jsx` - Admin role guard
- `src/pages/` - Page components
  - `HomePage.jsx` - Home page with product feed
  - `LoginPage.jsx` - User login page
  - `RegisterPage.jsx` - User registration page
  - `ProductDetailPage.jsx` - Product details page
  - `SellPage.jsx` - Product listing page with AI features
  - `DashboardPage.jsx` - User dashboard
  - `ChatPage.jsx` - Real-time chat interface
  - `WishlistPage.jsx` - User wishlist
  - `AdminDashboardPage.jsx` - Admin dashboard
- `src/store/` - Zustand state management
  - `authStore.js` - Authentication state
  - `productStore.js` - Product state
- `src/services/` - API service functions
- `src/lib/` - Utility libraries (axios configuration)
- `src/utils/` - Helper functions

## State Management

We use Zustand for global state management:

- `authStore` - User authentication state
- `productStore` - Product data and operations

## Data Fetching

We use TanStack Query (React Query) for efficient data fetching, caching, and synchronization.

## Styling

Tailwind CSS is used for styling with custom configurations in `tailwind.config.js`.

## Environment Variables

- `VITE_API_URL` - Backend API URL (default: http://localhost:8000)

## Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint
