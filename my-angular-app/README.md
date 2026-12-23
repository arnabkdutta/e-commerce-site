# E-Commerce Angular App

This is an Angular-based e-commerce application with the same features as the React version.

## Features

- **Product Catalog**: Browse and search products
- **Shopping Cart**: Add/remove items, manage quantities
- **User Authentication**: User registration and login
- **Checkout**: Secure checkout process with multiple payment methods (Credit Card, PayPal, Google Pay)
- **Order Management**: View order history and order details
- **Responsive Design**: Mobile-friendly interface

## Project Structure

```
src/
├── app/
│   ├── components/        # Reusable components (Navbar, Footer, ProductCard)
│   ├── pages/             # Page components (Home, Products, Cart, Checkout, etc.)
│   ├── services/          # API and business logic services
│   ├── guards/            # Route guards
│   ├── app.component.*    # Main component
│   └── app.routes.ts      # Routing configuration
├── styles.css             # Global styles
├── index.html             # HTML template
└── main.ts                # Application entry point
```

## Installation

1. Install dependencies:
```bash
npm install
```

2. Start the development server:
```bash
npm start
```

3. Navigate to `http://localhost:4200/`

## Available Scripts

- `npm start` - Start development server
- `npm build` - Build for production
- `npm test` - Run tests
- `npm watch` - Watch mode build

## API Configuration

The app connects to a backend API running on `http://localhost:5000`. Update the API URL in [src/app/services/api.service.ts](src/app/services/api.service.ts) if needed.

## Key Services

### ApiService
Handles all HTTP requests to the backend API for products, orders, and payments.

### AuthService
Manages user authentication, registration, and token storage.

### CartService
Manages shopping cart state using RxJS BehaviorSubject and localStorage.

## Routing

| Route | Component | Protection |
|-------|-----------|-----------|
| `/` | HomePage | - |
| `/products` | ProductsPage | - |
| `/products/:id` | ProductDetailPage | - |
| `/cart` | CartPage | - |
| `/checkout` | CheckoutPage | Auth Guard |
| `/login` | LoginPage | - |
| `/register` | RegisterPage | - |
| `/orders` | OrdersPage | Auth Guard |
| `/order-confirmation/:id` | OrderConfirmationPage | Auth Guard |
| `/payment-success` | PaymentSuccessPage | - |
| `/payment-failed` | PaymentFailedPage | - |

## Authentication

User authentication is handled via JWT tokens stored in localStorage. The auth interceptor automatically adds the token to all API requests.

## Development

The project uses standalone Angular components with the new Angular standalone API (Angular 14+). No NgModules are required.

## Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)
