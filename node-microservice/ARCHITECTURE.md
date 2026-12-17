# E-commerce Microservice Architecture

## Overview

This is a production-ready Node.js Express microservice built for interview readiness, demonstrating enterprise-grade architecture patterns, best practices, and comprehensive feature implementation.

## Architecture Principles

### 1. Separation of Concerns
```
Request → Middleware → Controller → Service → Model → Database
  ↓          ↓            ↓          ↓        ↓         ↓
(Routing)  (Auth/Val)  (HTTP Logic) (Business) (Schema) (Persistence)
```

### 2. Layered Architecture

**Presentation Layer** (Controllers)
- Handle HTTP requests/responses
- Delegate business logic to services
- Catch and pass errors to middleware

**Business Logic Layer** (Services)
- Implement core business rules
- Manage data operations
- Handle validation and transactions
- Reusable across multiple controllers

**Data Access Layer** (Models)
- Define database schemas
- Handle database queries
- Enforce data constraints

**Cross-Cutting Concerns** (Middleware)
- Authentication (JWT)
- Validation (Joi)
- Error Handling
- Logging (Morgan)

## Directory Structure

```
src/
├── config/
│   ├── database.js           # MongoDB connection and setup
│   └── environment.js        # Environment variable validation
│
├── middleware/
│   ├── auth.js               # JWT authentication & authorization
│   ├── errorHandler.js       # Custom error classes & error middleware
│   └── validation.js         # Request validation middleware
│
├── models/
│   ├── User.js               # User schema with auth methods
│   ├── Product.js            # Product schema with business methods
│   └── Order.js              # Order schema with order logic
│
├── services/
│   ├── authService.js        # User registration, login, tokens
│   ├── productService.js     # Product CRUD & catalog operations
│   └── orderService.js       # Order creation & management
│
├── controllers/
│   ├── authController.js     # Auth endpoints
│   ├── productController.js  # Product endpoints
│   └── orderController.js    # Order endpoints
│
├── routes/
│   ├── auth.js               # POST /register, /login, /refresh-token
│   ├── products.js           # GET/POST/PATCH/DELETE products
│   └── orders.js             # Order CRUD and status management
│
├── utils/
│   ├── validators.js         # Joi validation schemas
│   └── logger.js             # Logging utility
│
└── server.js                 # Express app setup & route mounting
```

## Data Models

### User Schema
```javascript
{
  email: String (unique, indexed),
  password: String (hashed with bcrypt),
  firstName: String,
  lastName: String,
  role: String (enum: ['customer', 'admin']),
  phone: String,
  address: {
    street: String,
    city: String,
    state: String,
    zipCode: String,
    country: String
  },
  isActive: Boolean (default: true),
  timestamps: (createdAt, updatedAt)
}
```

### Product Schema
```javascript
{
  name: String (indexed, required),
  description: String,
  category: String (indexed),
  price: Number (min: 0),
  cost: Number (min: 0),
  inventory: {
    quantity: Number (min: 0),
    reorderLevel: Number,
    sku: String (unique)
  },
  rating: {
    average: Number (0-5),
    count: Number
  },
  images: [{ url, altText }],
  isActive: Boolean (indexed),
  tags: [String],
  timestamps: (createdAt, updatedAt)
}
```

### Order Schema
```javascript
{
  orderNumber: String (unique, auto-generated),
  userId: ObjectId (ref: User, indexed),
  items: [{
    productId: ObjectId,
    productName: String,
    quantity: Number,
    price: Number,
    subtotal: Number
  }],
  status: String (enum: pending, confirmed, processing, shipped, delivered, cancelled),
  pricing: {
    subtotal: Number,
    tax: Number,
    shipping: Number,
    discount: Number,
    total: Number
  },
  shippingAddress: { address fields },
  paymentMethod: String,
  paymentStatus: String,
  timestamps: (createdAt, updatedAt)
}
```

## Key Design Patterns

### 1. Service Pattern
```javascript
// Controller delegates to Service
productController.getAllProducts = async (req, res) => {
  const result = await productService.getAllProducts(filters);
  res.json(result);
};

// Service contains business logic
productService.getAllProducts = async (filters) => {
  // Complex query building, filtering, pagination
  // Return structured data
};
```

### 2. Middleware Pipeline
```javascript
app.use(cors());
app.use(express.json());
app.use(morgan('combined'));          // Logging
app.use(validate(schema));            // Validation
app.use(authenticate);                // JWT auth
app.use(authorize(['admin']));        // Role check
app.use(errorHandler);                // Error handling
```

### 3. Error Handling
```javascript
class AppError extends Error {
  constructor(message, statusCode) {
    super(message);
    this.statusCode = statusCode;
  }
}

// Specialized error classes
class ValidationError extends AppError {}
class AuthError extends AppError {}
class NotFoundError extends AppError {}

// Centralized error handler catches all
app.use((err, req, res, next) => {
  res.status(err.statusCode || 500).json({
    status: 'error',
    message: err.message,
    errors: err.errors
  });
});
```

### 4. Async Wrapper
```javascript
const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};

// Usage
router.get('/:id', asyncHandler(controller.getProductById));
```

## Authentication Flow

```
1. User registers
   ↓
2. Password hashed with bcryptjs (10 rounds)
   ↓
3. User stored in database
   ↓
4. User logs in
   ↓
5. Password verified with bcrypt.compare()
   ↓
6. JWT tokens generated:
   - accessToken: 15 minutes (for API access)
   - refreshToken: 7 days (for getting new accessToken)
   ↓
7. Tokens returned to client
   ↓
8. Client includes accessToken in Authorization header
   ↓
9. authenticate middleware verifies JWT
   ↓
10. User data attached to request object
```

## Authorization Pattern

```javascript
// Role-based access control
router.post(
  '/admin/products',
  authenticate,              // Verify token
  authorize(['admin']),      // Check role
  validate(schema),          // Validate input
  controller.createProduct   // Handle request
);

// Multiple roles
authorize(['admin', 'manager'])

// Optional authorization (authenticated users)
authenticate
```

## Validation Flow

```
1. Request received
   ↓
2. Joi schema validation middleware
   ↓
3. Validation passes → Proceed to controller
   ↓
4. Validation fails → Catch error
   ↓
5. ValidationError thrown with field errors
   ↓
6. Error handler formats and returns 400 response
```

## Database Query Optimization

### Indexes
```javascript
// Product indexes
userSchema.index({ email: 1 });
productSchema.index({ name: 'text', description: 'text' });
productSchema.index({ category: 1, price: 1 });
productSchema.index({ isActive: 1 });

// Order indexes
orderSchema.index({ userId: 1, createdAt: -1 });
orderSchema.index({ status: 1 });
```

### Relationships
```javascript
// Order references Products
{
  items: [{
    productId: mongoose.Schema.Types.ObjectId,  // ref: 'Product'
    // ... other fields
  }]
}

// Order references User
{
  userId: mongoose.Schema.Types.ObjectId,       // ref: 'User'
}
```

## Security Implementation

### Password Security
- Passwords hashed with bcryptjs (10 salt rounds)
- Never stored in plain text
- Compared during login using bcrypt.compare()

### JWT Security
- Tokens signed with secret keys
- Access tokens: 15 minutes (short-lived)
- Refresh tokens: 7 days (longer-lived)
- Stored in .env, never in code

### Input Validation
- Joi schemas validate all inputs
- Remove unknown fields
- Sanitize and trim strings

### Role-Based Access Control
- Two roles: customer, admin
- Middleware checks user role
- Different endpoints for different roles

### CORS
- Enabled for frontend integration
- Restrict in production to specific origins

## API Response Format

### Success Response
```json
{
  "status": "success",
  "message": "Operation description",
  "data": { /* actual data */ },
  "pagination": { /* if applicable */ }
}
```

### Error Response
```json
{
  "status": "error",
  "statusCode": 400,
  "message": "Error description",
  "errors": { /* field-level errors */ },
  "timestamp": "2024-01-15T14:30:00Z"
}
```

## Scalability Considerations

### Stateless Design
- No server-side sessions
- JWT tokens contain all needed info
- Can scale horizontally

### Database
- Proper indexing for query performance
- Connection pooling (Mongoose handles)
- Ready for database replication

### Containerization
- Docker for consistent environments
- Docker Compose for local dev + MongoDB
- Easy deployment to Kubernetes, cloud

### Future Improvements
- API versioning (/api/v2/)
- Rate limiting per user/IP
- Caching layer (Redis)
- Message queue (RabbitMQ)
- Microservice communication (gRPC)
- Event-driven architecture

## Testing Strategy

### Unit Tests
- Test individual service methods
- Mock database with jest
- Verify business logic

### Integration Tests
- Test complete request/response cycle
- Use test database
- Verify routes, middleware, services work together

### Test Coverage
- Target >80% coverage
- Focus on critical paths
- Error scenarios

## Deployment

### Local Development
```bash
npm install
npm run dev
```

### Docker Deployment
```bash
docker-compose up --build
```

### Production Checklist
- Update JWT secrets
- Set NODE_ENV=production
- Configure HTTPS
- Enable rate limiting
- Set up monitoring
- Configure backups
- Run security audit

## Interview Talking Points

1. **Architecture**: Explain layered architecture, separation of concerns
2. **Scalability**: Stateless design, containerized, ready for K8s
3. **Security**: JWT auth, password hashing, RBAC
4. **Error Handling**: Consistent responses, proper status codes
5. **Database**: Schema design, indexing, relationships
6. **Code Quality**: DRY, single responsibility, middleware reuse
7. **Testing**: Unit + integration tests, mocking
8. **DevOps**: Docker, containerization, deployment

---

**Built with best practices for production-grade code quality and interview readiness.**
