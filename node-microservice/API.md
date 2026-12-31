# E-commerce Microservice API Documentation

Complete API reference with request/response examples.

## Base URL
```
http://localhost:5000/api
```

## Authentication

All protected endpoints require a Bearer token in the Authorization header:
```
Authorization: Bearer <access_token>
```

---

## Authentication Endpoints

### Register User
**POST** `/auth/register`

Create a new user account.

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "securePassword123",
  "confirmPassword": "securePassword123",
  "firstName": "John",
  "lastName": "Doe"
}
```

**Response:** `201 Created`
```json
{
  "status": "success",
  "message": "User registered successfully",
  "data": {
    "user": {
      "_id": "507f1f77bcf86cd799439011",
      "email": "user@example.com",
      "firstName": "John",
      "lastName": "Doe",
      "role": "customer",
      "createdAt": "2024-01-15T10:30:00Z"
    },
    "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

**Error Response:** `400 Bad Request`
```json
{
  "status": "error",
  "statusCode": 400,
  "message": "Validation failed",
  "errors": {
    "email": "Invalid email format"
  }
}
```

---

### Login
**POST** `/auth/login`

Authenticate user and receive tokens.

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "securePassword123"
}
```

**Response:** `200 OK`
```json
{
  "status": "success",
  "message": "Login successful",
  "data": {
    "user": {
      "_id": "507f1f77bcf86cd799439011",
      "email": "user@example.com",
      "firstName": "John",
      "lastName": "Doe",
      "role": "customer"
    },
    "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

---

### Google Sign-In
**POST** `/auth/google`

Verify a Google Identity Services ID token and create or sign into a ShopHub account.

**Request Body:**
```json
{
  "credential": "<Google ID token>"
}
```

The API must be configured with `GOOGLE_CLIENT_ID`. It verifies the token signature, issuer, audience, and expiry before using the verified account details.

---

### Refresh Token
**POST** `/auth/refresh-token`

Get a new access token using refresh token.

**Request Body:**
```json
{
  "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

**Response:** `200 OK`
```json
{
  "status": "success",
  "message": "Token refreshed successfully",
  "data": {
    "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

---

### Get Profile
**GET** `/auth/profile`

Get current user's profile. **Requires authentication.**

**Response:** `200 OK`
```json
{
  "status": "success",
  "data": {
    "_id": "507f1f77bcf86cd799439011",
    "email": "user@example.com",
    "firstName": "John",
    "lastName": "Doe",
    "role": "customer",
    "phone": "+1-555-123-4567",
    "address": {
      "street": "123 Main St",
      "city": "New York",
      "state": "NY",
      "zipCode": "10001",
      "country": "USA"
    },
    "isActive": true,
    "createdAt": "2024-01-15T10:30:00Z",
    "updatedAt": "2024-01-15T10:30:00Z"
  }
}
```

---

### Update Profile
**PATCH** `/auth/profile`

Update user profile. **Requires authentication.**

**Request Body:**
```json
{
  "firstName": "Jane",
  "phone": "+1-555-123-4567",
  "address": {
    "street": "456 Oak Ave",
    "city": "Boston",
    "state": "MA",
    "zipCode": "02101",
    "country": "USA"
  }
}
```

**Response:** `200 OK`
```json
{
  "status": "success",
  "message": "Profile updated successfully",
  "data": {
    "_id": "507f1f77bcf86cd799439011",
    "email": "user@example.com",
    "firstName": "Jane",
    "lastName": "Doe",
    "phone": "+1-555-123-4567",
    "address": {
      "street": "456 Oak Ave",
      "city": "Boston",
      "state": "MA",
      "zipCode": "02101",
      "country": "USA"
    }
  }
}
```

---

## Product Endpoints

### List Products
**GET** `/products?page=1&limit=10&category=Electronics&minPrice=100&maxPrice=1000&search=laptop`

Get paginated list of products with optional filters.

**Query Parameters:**
- `page` (number, default: 1)
- `limit` (number, default: 10, max: 100)
- `category` (string, optional)
- `minPrice` (number, optional)
- `maxPrice` (number, optional)
- `search` (string, optional)

**Response:** `200 OK`
```json
{
  "status": "success",
  "data": [
    {
      "_id": "507f1f77bcf86cd799439012",
      "name": "Gaming Laptop",
      "description": "High-performance gaming laptop",
      "category": "Electronics",
      "price": 1299.99,
      "cost": 800,
      "inventory": {
        "quantity": 45,
        "reorderLevel": 10,
        "sku": "LAPTOP-001"
      },
      "rating": {
        "average": 4.5,
        "count": 128
      },
      "isActive": true,
      "profit": 499.99,
      "profitMargin": 62.49,
      "createdAt": "2024-01-10T08:00:00Z"
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 10,
    "total": 150,
    "pages": 15
  }
}
```

---

### Get Product Details
**GET** `/products/:id`

Get detailed information about a specific product.

**Response:** `200 OK`
```json
{
  "status": "success",
  "data": {
    "_id": "507f1f77bcf86cd799439012",
    "name": "Gaming Laptop",
    "description": "High-performance gaming laptop with RTX 4080",
    "category": "Electronics",
    "price": 1299.99,
    "cost": 800,
    "inventory": {
      "quantity": 45,
      "reorderLevel": 10,
      "sku": "LAPTOP-001"
    },
    "rating": {
      "average": 4.5,
      "count": 128
    },
    "images": [
      {
        "url": "https://example.com/laptop-1.jpg",
        "altText": "Front view"
      }
    ],
    "isActive": true,
    "tags": ["gaming", "laptop", "electronics"],
    "createdAt": "2024-01-10T08:00:00Z",
    "updatedAt": "2024-01-15T10:30:00Z"
  }
}
```

---

### Create Product
**POST** `/products`

Create a new product. **Requires admin role.**

**Request Body:**
```json
{
  "name": "Wireless Mouse",
  "description": "Ergonomic wireless mouse with 2.4GHz connection",
  "category": "Accessories",
  "price": 29.99,
  "cost": 10,
  "inventory": {
    "quantity": 500,
    "reorderLevel": 50,
    "sku": "MOUSE-001"
  },
  "images": [
    {
      "url": "https://example.com/mouse-1.jpg",
      "altText": "Product image"
    }
  ],
  "tags": ["wireless", "mouse", "computer"]
}
```

**Response:** `201 Created`
```json
{
  "status": "success",
  "message": "Product created successfully",
  "data": {
    "_id": "507f1f77bcf86cd799439020",
    "name": "Wireless Mouse",
    "description": "Ergonomic wireless mouse with 2.4GHz connection",
    "category": "Accessories",
    "price": 29.99,
    "cost": 10,
    "inventory": {
      "quantity": 500,
      "reorderLevel": 50,
      "sku": "MOUSE-001"
    },
    "rating": {
      "average": 0,
      "count": 0
    },
    "isActive": true,
    "createdAt": "2024-01-15T14:00:00Z"
  }
}
```

---

### Update Product
**PATCH** `/products/:id`

Update product details. **Requires admin role.**

**Request Body:**
```json
{
  "price": 24.99,
  "inventory": {
    "quantity": 400
  }
}
```

**Response:** `200 OK`
```json
{
  "status": "success",
  "message": "Product updated successfully",
  "data": {
    "_id": "507f1f77bcf86cd799439020",
    "name": "Wireless Mouse",
    "price": 24.99,
    "inventory": {
      "quantity": 400,
      "reorderLevel": 50,
      "sku": "MOUSE-001"
    },
    "updatedAt": "2024-01-15T14:30:00Z"
  }
}
```

---

### Delete Product
**DELETE** `/products/:id`

Soft delete a product (marks as inactive). **Requires admin role.**

**Response:** `200 OK`
```json
{
  "status": "success",
  "message": "Product deleted successfully"
}
```

---

### Get Products by Category
**GET** `/products/category/:category?page=1&limit=10`

Get all products in a specific category.

**Response:** `200 OK`
```json
{
  "status": "success",
  "data": [...],
  "pagination": {
    "page": 1,
    "limit": 10,
    "total": 45,
    "pages": 5
  }
}
```

---

### Get Low Stock Products
**GET** `/products/low-stock?limit=10`

Get products with inventory below reorder level. **Requires admin role.**

**Response:** `200 OK`
```json
{
  "status": "success",
  "data": [
    {
      "_id": "507f1f77bcf86cd799439030",
      "name": "USB-C Cable",
      "inventory": {
        "quantity": 8,
        "reorderLevel": 20
      }
    }
  ]
}
```

---

## Order Endpoints

### Create Order
**POST** `/orders`

Create a new order. **Requires authentication.**

**Request Body:**
```json
{
  "items": [
    {
      "productId": "507f1f77bcf86cd799439012",
      "quantity": 1
    },
    {
      "productId": "507f1f77bcf86cd799439020",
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
    "phone": "+1-555-123-4567"
  },
  "paymentMethod": "credit_card"
}
```

**Response:** `201 Created`
```json
{
  "status": "success",
  "message": "Order created successfully",
  "data": {
    "_id": "607f1f77bcf86cd799439040",
    "orderNumber": "ORD-1705338000000-abc123def",
    "userId": "507f1f77bcf86cd799439011",
    "items": [
      {
        "productId": "507f1f77bcf86cd799439012",
        "productName": "Gaming Laptop",
        "quantity": 1,
        "price": 1299.99,
        "subtotal": 1299.99
      }
    ],
    "status": "pending",
    "pricing": {
      "subtotal": 1299.99,
      "tax": 130.00,
      "shipping": 0,
      "discount": 0,
      "total": 1429.99
    },
    "paymentStatus": "pending",
    "createdAt": "2024-01-15T14:30:00Z"
  }
}
```

---

### Get User's Orders
**GET** `/orders/my-orders?page=1&limit=10`

Get all orders for the authenticated user.

**Response:** `200 OK`
```json
{
  "status": "success",
  "data": [
    {
      "_id": "607f1f77bcf86cd799439040",
      "orderNumber": "ORD-1705338000000-abc123def",
      "status": "pending",
      "pricing": {
        "total": 1429.99
      },
      "createdAt": "2024-01-15T14:30:00Z"
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 10,
    "total": 5,
    "pages": 1
  }
}
```

---

### Get Order Details
**GET** `/orders/:id`

Get detailed information about a specific order.

**Response:** `200 OK`
```json
{
  "status": "success",
  "data": {
    "_id": "607f1f77bcf86cd799439040",
    "orderNumber": "ORD-1705338000000-abc123def",
    "userId": {
      "_id": "507f1f77bcf86cd799439011",
      "email": "user@example.com",
      "firstName": "John",
      "lastName": "Doe"
    },
    "items": [
      {
        "productId": "507f1f77bcf86cd799439012",
        "productName": "Gaming Laptop",
        "quantity": 1,
        "price": 1299.99,
        "subtotal": 1299.99
      }
    ],
    "status": "pending",
    "pricing": {
      "subtotal": 1299.99,
      "tax": 130.00,
      "shipping": 0,
      "discount": 0,
      "total": 1429.99
    },
    "shippingAddress": {
      "fullName": "John Doe",
      "street": "123 Main St",
      "city": "New York",
      "state": "NY",
      "zipCode": "10001",
      "country": "USA",
      "phone": "+1-555-123-4567"
    },
    "paymentMethod": "credit_card",
    "paymentStatus": "pending",
    "createdAt": "2024-01-15T14:30:00Z",
    "updatedAt": "2024-01-15T14:30:00Z"
  }
}
```

---

### Update Order Status
**PATCH** `/orders/:id/status`

Update the status of an order. **Requires admin role.**

**Request Body:**
```json
{
  "status": "shipped"
}
```

**Valid Statuses:**
- `pending` - Initial state
- `confirmed` - Payment confirmed
- `processing` - Being prepared
- `shipped` - Sent to customer
- `delivered` - Received by customer
- `cancelled` - Order cancelled

**Response:** `200 OK`
```json
{
  "status": "success",
  "message": "Order status updated successfully",
  "data": {
    "_id": "607f1f77bcf86cd799439040",
    "status": "shipped",
    "updatedAt": "2024-01-15T16:00:00Z"
  }
}
```

---

### Cancel Order
**DELETE** `/orders/:id/cancel`

Cancel a pending or confirmed order. **Requires authentication.**

**Response:** `200 OK`
```json
{
  "status": "success",
  "message": "Order cancelled successfully",
  "data": {
    "_id": "607f1f77bcf86cd799439040",
    "status": "cancelled",
    "cancelledAt": "2024-01-15T16:30:00Z"
  }
}
```

---

### Get All Orders (Admin)
**GET** `/orders?page=1&limit=10&status=pending`

Get all orders in the system. **Requires admin role.**

**Query Parameters:**
- `page` (number, default: 1)
- `limit` (number, default: 10)
- `status` (string, optional)

**Response:** `200 OK`
```json
{
  "status": "success",
  "data": [...],
  "pagination": {
    "page": 1,
    "limit": 10,
    "total": 250,
    "pages": 25
  }
}
```

---

### Get Order Statistics
**GET** `/orders/stats?startDate=2024-01-01&endDate=2024-01-31`

Get order statistics for a date range. **Requires admin role.**

**Query Parameters:**
- `startDate` (ISO string, optional)
- `endDate` (ISO string, optional)

**Response:** `200 OK`
```json
{
  "status": "success",
  "data": [
    {
      "_id": "pending",
      "count": 25,
      "totalRevenue": 15000.00
    },
    {
      "_id": "delivered",
      "count": 100,
      "totalRevenue": 85000.00
    }
  ]
}
```

---

## Error Responses

All errors follow this format:

```json
{
  "status": "error",
  "statusCode": 400,
  "message": "Description of the error",
  "errors": {
    "field": "Specific field error message"
  },
  "timestamp": "2024-01-15T14:30:00Z"
}
```

### Common Status Codes

- `200` OK - Request successful
- `201` Created - Resource created successfully
- `400` Bad Request - Invalid request data
- `401` Unauthorized - Missing or invalid authentication
- `403` Forbidden - Insufficient permissions
- `404` Not Found - Resource not found
- `500` Internal Server Error - Server error

---

## Rate Limiting

Currently not enforced, but recommended for production:
- Implement per-user rate limiting (e.g., 100 requests/minute)
- Implement per-IP rate limiting for public endpoints
- Use middleware like `express-rate-limit`

---

## Security Headers

Recommended for production:
- `Content-Security-Policy` - Prevent XSS attacks
- `X-Frame-Options: DENY` - Prevent clickjacking
- `X-Content-Type-Options: nosniff` - Prevent MIME sniffing
- `Strict-Transport-Security` - Force HTTPS

---

## Versioning

Current API Version: **v1**

Future versions would be accessed at `/api/v2/...`

---

Last Updated: 2024-01-15
