# E-commerce Microservice API

A production-ready Node.js Express microservice demonstrating enterprise-grade architecture with authentication, database design, error handling, logging, testing, and containerization.

## Table of Contents

- [Features](#features)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Setup & Installation](#setup--installation)
- [Running the Service](#running-the-service)
- [API Endpoints](#api-endpoints)
- [Testing](#testing)
- [Docker Deployment](#docker-deployment)
- [Architecture](#architecture)
- [Best Practices](#best-practices)

## Features

✅ **User Authentication** - JWT-based auth with access & refresh tokens  
✅ **Role-Based Access Control** - Admin and customer roles  
✅ **Product Catalog** - Full CRUD with pagination, filtering, and sorting  
✅ **Order Management** - Complete order lifecycle with inventory tracking  
✅ **Input Validation** - Joi schema validation on all endpoints  
✅ **Error Handling** - Centralized error handling with meaningful messages  
✅ **Request Logging** - Morgan middleware for HTTP request logging  
✅ **Database Design** - Optimized MongoDB schemas with indexes  
✅ **Containerization** - Docker & Docker Compose setup  
✅ **Security** - Password hashing, JWT tokens, CORS enabled  

## Tech Stack

- **Runtime:** Node.js v18+
- **Framework:** Express.js
- **Database:** MongoDB with Mongoose ODM
- **Authentication:** JWT (jsonwebtoken)
- **Validation:** Joi
- **Testing:** Jest, Supertest
- **Logging:** Morgan
- **Containerization:** Docker, Docker Compose

## Project Structure

```
src/
├── config/              # Environment and database config
│   ├── database.js      # MongoDB connection
│   └── environment.js   # Environment validation
├── controllers/         # Route handlers
│   ├── authController.js
│   ├── productController.js
│   └── orderController.js
├── middleware/          # Express middleware
│   ├── auth.js          # JWT authentication
│   ├── errorHandler.js  # Error handling
│   └── validation.js    # Request validation
├── models/              # Database schemas
│   ├── User.js
│   ├── Product.js
│   └── Order.js
├── routes/              # API routes
│   ├── auth.js
│   ├── products.js
│   └── orders.js
├── services/            # Business logic
│   ├── authService.js
│   ├── productService.js
│   └── orderService.js
├── utils/               # Helpers
│   ├── validators.js    # Joi schemas
│   └── logger.js        # Logging utility
└── server.js            # Express app setup
```

## Setup & Installation

### Prerequisites

- Node.js v18+
- MongoDB (local or Docker)
- npm or yarn

### Installation Steps

1. **Clone/Navigate to project:**
   ```bash
   cd node-microservice
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Configure environment:**
   ```bash
   cp .env.example .env
   ```
   Update `.env` with your configuration (especially JWT secrets).

4. **Start MongoDB:**
   ```bash
   # Option 1: Local MongoDB
   mongod
   
   # Option 2: Docker
   docker run -d -p 27017:27017 --name mongodb mongo:7.0
   ```

## Running the Service

### Development Mode (with auto-reload)
```bash
npm run dev
```

### Production Mode
```bash
npm start
```

The service will be available at `http://localhost:5000`

## API Endpoints

### Authentication

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| POST | `/api/auth/register` | Register new user | ❌ |
| POST | `/api/auth/login` | Login user | ❌ |
| POST | `/api/auth/refresh-token` | Refresh access token | ❌ |
| GET | `/api/auth/profile` | Get user profile | ✅ |
| PATCH | `/api/auth/profile` | Update user profile | ✅ |

### Products

| Method | Endpoint | Description | Auth | Role |
|--------|----------|-------------|------|------|
| GET | `/api/products` | List all products (paginated) | ❌ | - |
| GET | `/api/products/:id` | Get product details | ❌ | - |
| POST | `/api/products` | Create product | ✅ | admin |
| PATCH | `/api/products/:id` | Update product | ✅ | admin |
| DELETE | `/api/products/:id` | Delete product | ✅ | admin |
| GET | `/api/products/category/:category` | Get by category | ❌ | - |
| GET | `/api/products/low-stock` | Get low stock items | ✅ | admin |

### Orders

| Method | Endpoint | Description | Auth | Role |
|--------|----------|-------------|------|------|
| POST | `/api/orders` | Create order | ✅ | - |
| GET | `/api/orders/my-orders` | Get user's orders | ✅ | - |
| GET | `/api/orders` | List all orders (admin) | ✅ | admin |
| GET | `/api/orders/:id` | Get order details | ✅ | - |
| PATCH | `/api/orders/:id/status` | Update order status | ✅ | admin |
| DELETE | `/api/orders/:id/cancel` | Cancel order | ✅ | - |
| GET | `/api/orders/stats` | Order statistics | ✅ | admin |

## Example Requests

### Register User
```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "password": "password123",
    "confirmPassword": "password123",
    "firstName": "John",
    "lastName": "Doe"
  }'
```

### Login
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "password": "password123"
  }'
```

### Create Product (Admin Only)
```bash
curl -X POST http://localhost:5000/api/products \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Laptop",
    "description": "High-performance laptop",
    "category": "Electronics",
    "price": 999.99,
    "cost": 500,
    "inventory": {
      "quantity": 50,
      "reorderLevel": 10,
      "sku": "LAPTOP-001"
    }
  }'
```

### Create Order
```bash
curl -X POST http://localhost:5000/api/orders \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "items": [
      {
        "productId": "PRODUCT_ID",
        "quantity": 2
      }
    ],
    "shippingAddress": {
      "fullName": "John Doe",
      "street": "123 Main St",
      "city": "New York",
      "state": "NY",
      "zipCode": "10001",
      "country": "USA",
      "phone": "555-1234"
    },
    "paymentMethod": "credit_card"
  }'
```

## Testing

### Run Tests
```bash
npm test
```

### Run Tests in Watch Mode
```bash
npm run test:watch
```

### Test Coverage
Tests cover:
- Authentication flows (register, login, token refresh)
- Product CRUD operations
- Order creation and status updates
- Error handling and validation
- Authorization checks

## Docker Deployment

### Build and Run with Docker Compose
```bash
# Start services (MongoDB + API)
docker-compose up --build

# Stop services
docker-compose down

# View logs
docker-compose logs -f api
```

### Environment in Docker
Update `docker-compose.yml` with production JWT secrets before deployment.

## Architecture

### Code Organization Pattern

```
Request Flow:
Route → Validation Middleware → Controller → Service → Database → Response

Error Flow:
Any Error → Error Handler Middleware → Standardized Response
```

### Database Relationships

- **Users**: Store authentication and profile data
- **Products**: Catalog with inventory tracking
- **Orders**: Link users to products with order status and pricing

### Security Features

- Password hashing with bcryptjs (10 salt rounds)
- JWT tokens with expiry (15m access, 7d refresh)
- Role-based authorization middleware
- Input validation on all endpoints
- CORS enabled for frontend integration

## Best Practices Demonstrated

### 1. Separation of Concerns
- Controllers handle HTTP layer
- Services contain business logic
- Models define database schema
- Middleware handles cross-cutting concerns

### 2. Error Handling
- Custom error classes (ValidationError, AuthError, etc.)
- Centralized error handler middleware
- Consistent error response format
- Proper HTTP status codes

### 3. Validation
- Joi schemas for input validation
- Validation middleware before controllers
- Clear error messages for clients

### 4. Database Design
- Proper indexing for performance
- Schema relationships with ObjectId references
- Timestamps on all models
- Virtual fields for computed properties

### 5. Code Reusability
- Reusable service layer
- Shared validation schemas
- Common error classes
- Middleware composition

### 6. Security
- Password hashing before storage
- JWT token-based authentication
- Role-based access control
- Environment variable management

## Production Deployment Checklist

- [ ] Update JWT secrets in environment
- [ ] Configure MongoDB URI for production
- [ ] Set NODE_ENV to 'production'
- [ ] Enable HTTPS
- [ ] Set up monitoring and alerts
- [ ] Configure rate limiting
- [ ] Set up automated backups
- [ ] Enable request logging
- [ ] Run security audit
- [ ] Load test the API

## Interview Talking Points

1. **Architecture**: Explain separation of concerns, scalability through services layer
2. **Database Design**: Relationships, indexing for performance
3. **Security**: JWT, password hashing, role-based access
4. **Error Handling**: Consistent responses, proper HTTP status codes
5. **Testing**: Unit + integration tests, mocking databases
6. **Scalability**: Stateless design, containerized, ready for microservice mesh
7. **Code Quality**: DRY, single responsibility, middleware reuse

## Troubleshooting

### MongoDB Connection Error
- Ensure MongoDB is running: `mongod` or `docker ps`
- Check MONGODB_URI in .env
- Verify connection string format

### JWT Errors
- Ensure JWT_SECRET and JWT_REFRESH_SECRET are set
- Check token format: `Bearer <token>`
- Verify token hasn't expired

### Docker Issues
- Rebuild images: `docker-compose down && docker-compose up --build`
- Check logs: `docker-compose logs -f api`
- Ensure ports 5000 and 27017 are available

## License

ISC

---

Built with ❤️ for interview readiness and production-grade code quality.
