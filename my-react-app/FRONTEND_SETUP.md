# ShopHub E-Commerce Frontend Setup

Complete React frontend for the Node.js microservice e-commerce platform.

## 🎯 Features

### Pages
- **Home Page**: Hero section with featured products
- **Products Page**: Grid layout with filtering, sorting, and pagination
- **Product Detail**: Full product view with images and purchase options
- **Shopping Cart**: Manage items with quantity and removal
- **Checkout**: Shipping and payment information
- **Order Confirmation**: Order details after successful purchase
- **My Orders**: View all user orders with status tracking
- **Authentication**: Login and registration with JWT

### Components
- **Navbar**: Navigation with cart badge and user menu
- **ProductCard**: Reusable product display component
- **Footer**: Site footer with links
- **ProtectedRoute**: Authentication guard for protected pages

### State Management
- **AuthContext**: User authentication and profile
- **CartContext**: Shopping cart with localStorage persistence

## 📋 Prerequisites

- Node.js (v14 or higher)
- npm or yarn
- Running microservice (port 5000)

## 🚀 Installation

### 1. Install Dependencies

```bash
cd my-react-app
npm install
```

This will install:
- react and react-dom
- react-router-dom (routing)
- axios (API calls)
- All dev dependencies

### 2. Configure Environment

Create `.env.local` file:

```env
REACT_APP_API_URL=http://localhost:5000/api
```

Or use the default (automatically uses http://localhost:5000/api)

## ▶️ Running the Application

### Development Mode

```bash
npm start
```

The app will open at `http://localhost:3000`

### Production Build

```bash
npm run build
```

Creates optimized production build in `build/` folder

## 🏗️ Project Structure

```
src/
├── components/
│   ├── Navbar.tsx           # Navigation bar
│   ├── Footer.tsx           # Footer component
│   ├── ProductCard.tsx      # Product display card
│   └── ProtectedRoute.tsx   # Auth guard
├── contexts/
│   ├── AuthContext.tsx      # Authentication state
│   └── CartContext.tsx      # Shopping cart state
├── pages/
│   ├── HomePage.tsx         # Home page
│   ├── ProductsPage.tsx     # Products listing
│   ├── ProductDetailPage.tsx # Product details
│   ├── CartPage.tsx         # Shopping cart
│   ├── CheckoutPage.tsx     # Checkout form
│   ├── OrdersPage.tsx       # User orders
│   ├── OrderConfirmationPage.tsx  # Order success
│   ├── LoginPage.tsx        # Login form
│   └── RegisterPage.tsx     # Registration form
├── services/
│   └── api.ts              # Axios API client with interceptors
├── styles/
│   ├── Navbar.css
│   ├── Footer.css
│   ├── HomePage.css
│   ├── ProductCard.css
│   ├── ProductsPage.css
│   ├── ProductDetailPage.css
│   ├── CartPage.css
│   ├── CheckoutPage.css
│   ├── OrdersPage.css
│   ├── AuthPage.css
│   └── OrderConfirmationPage.css
├── App.tsx                 # Main app with routes
├── App.css                 # Global styles
└── index.tsx              # Entry point
```

## 🔌 API Integration

The app connects to the microservice at `http://localhost:5000/api`

### Available Endpoints Used

**Authentication:**
- `POST /auth/register` - Create account
- `POST /auth/login` - Login user
- `POST /auth/refresh-token` - Refresh JWT token
- `GET /auth/profile` - Get user profile
- `PATCH /auth/profile` - Update profile

**Products:**
- `GET /products` - List products with filters
- `GET /products/:id` - Get product details
- `GET /products/category/:category` - Products by category

**Orders:**
- `POST /orders` - Create order
- `GET /orders/my-orders` - User's orders
- `GET /orders/:id` - Order details
- `DELETE /orders/:id/cancel` - Cancel order

## 🔐 Authentication Flow

1. User registers/logs in
2. JWT token received and stored in localStorage
3. Token automatically included in all API requests
4. If token expires, app automatically refreshes using refresh token
5. Protected routes redirect to login if not authenticated

### Demo Credentials

- **Email**: customer@example.com
- **Password**: password123

## 🛒 Shopping Cart

- Items persisted in localStorage
- Cart survives page refreshes
- Automatic quantity calculation
- Tax (10%) calculated on checkout
- Clear cart option available

## 🎨 Styling

- Responsive design (mobile-first)
- CSS files in `src/styles/`
- Color scheme:
  - Primary: #1976d2 (Blue)
  - Secondary: #ff6f00 (Orange)
  - Success: #2e7d32 (Green)
  - Error: #d32f2f (Red)

## 📱 Responsive Design

- Mobile: < 768px
- Tablet: 768px - 1024px
- Desktop: > 1024px

Navbar collapses to hamburger menu on mobile
Cart summary becomes full width on mobile
Grid layouts adapt to screen size

## 🧪 Testing

### Manual Testing Checklist

1. **Authentication**
   - [ ] Register new account
   - [ ] Login with credentials
   - [ ] Logout functionality
   - [ ] Protected routes redirect to login

2. **Products**
   - [ ] List all products
   - [ ] Filter by category
   - [ ] Search products
   - [ ] View product details
   - [ ] Image carousel works

3. **Shopping**
   - [ ] Add products to cart
   - [ ] Update quantities
   - [ ] Remove items
   - [ ] Clear cart
   - [ ] Cart persists on refresh

4. **Checkout**
   - [ ] Fill shipping info
   - [ ] Review order
   - [ ] Place order successfully
   - [ ] Order confirmation displays

5. **Orders**
   - [ ] View my orders
   - [ ] See order details
   - [ ] Track order status

## 🐛 Troubleshooting

### "Cannot connect to API"
- Ensure microservice is running on port 5000
- Check firewall/antivirus settings
- Verify CORS is enabled on backend

### "Login fails but credentials are correct"
- Check if user account exists
- Verify email format
- Clear browser cache and localStorage
- Check browser console for error details

### "Cart items disappear"
- localStorage might be disabled
- Try a different browser
- Clear browser cache

### "Images not loading"
- Verify image URLs in product data
- Check CORS headers on image source
- Ensure image files exist

## 🚀 Deployment

### Build for Production

```bash
npm run build
```

### Deploy Options

1. **Netlify**
   - Connect GitHub repo
   - Set build command: `npm run build`
   - Set publish folder: `build`

2. **Vercel**
   - Import project
   - Vercel auto-detects React settings
   - Set `REACT_APP_API_URL` in environment

3. **Traditional Server**
   - Run `npm run build`
   - Serve `build/` folder with web server
   - Configure API proxy in production

## 📚 Key Libraries

| Library | Purpose |
|---------|---------|
| react-router-dom | Client-side routing |
| axios | HTTP client for API |
| Context API | State management |

## 🤝 Integration with Backend

The frontend expects the microservice to be running with:

```bash
cd ../node-microservice
docker-compose up --build
```

Or:

```bash
npm run dev
```

## 📖 Additional Resources

- [React Documentation](https://react.dev)
- [React Router Guide](https://reactrouter.com)
- [Axios Documentation](https://axios-http.com)
- [Backend Microservice API](../node-microservice/API.md)

## ✨ Interview Talking Points

1. **State Management**: Explain use of Context API vs Redux
2. **Performance**: Component optimization, lazy loading
3. **Security**: JWT handling, XSS prevention
4. **User Experience**: Responsive design, error handling
5. **API Integration**: Error interceptors, token refresh
6. **Testing Strategy**: Manual, unit, integration tests
7. **Deployment**: Build optimization, CDN caching

## 📝 Development Tips

1. Use React DevTools browser extension
2. Use Redux DevTools for state debugging
3. Check Network tab for API debugging
4. Use localStorage inspection for cart debugging
5. Console logs help trace execution flow

---

**Happy Coding! 🚀**
