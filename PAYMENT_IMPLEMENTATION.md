# Payment Flow Implementation Guide

## Overview
This implementation adds a complete payment processing flow with inventory deduction after successful payment.

## Flow Diagram
```
1. User submits checkout form
   ↓
2. Order is created (status: pending, paymentStatus: pending)
   ↓
3. Payment is processed based on selected method
   ↓
4. If payment succeeds:
   - Inventory is deducted
   - Order status changes to "confirmed"
   - Redirect to Payment Success Page
   ↓
   If payment fails:
   - Order remains pending
   - Redirect to Payment Failed Page (allow retry)
```

## Backend Changes

### 1. New Payment Service (`src/services/paymentService.js`)
- **processPayment()** - Processes payment for an order
  - Validates payment method and token
  - Simulates payment gateway response (95-98% success rate)
  - Updates order with payment details and transaction ID
  - Sets order status to "confirmed" on success

- **validatePayment()** - Validates payment based on method
  - Credit Card: 95% success rate
  - Debit Card: 95% success rate
  - PayPal: 97% success rate
  - Google Pay: 98% success rate

- **getPaymentStatus()** - Retrieves payment status for an order
- **retryPayment()** - Allows users to retry failed payments

### 2. New Payment Controller (`src/controllers/paymentController.js`)
Routes payment requests and handles inventory deduction:
- **POST /orders/:orderId/payment/process** - Process payment
  - Deducts inventory only after successful payment
  - Returns transaction details

- **GET /orders/:orderId/payment/status** - Check payment status
- **POST /orders/:orderId/payment/retry** - Retry failed payment

### 3. Updated Order Service (`src/services/orderService.js`)
- **Removed** inventory deduction from order creation
- Inventory is now deducted only after payment confirmation
- Order starts with `paymentStatus: 'pending'` and `status: 'pending'`

### 4. Updated Order Model (`src/models/Order.js`)
Added new fields:
```javascript
paymentDetails: {
  method: String,
  transactionId: String,
  processedAt: Date,
  last4: String,
}
paymentError: String,
confirmedAt: Date,
```

### 5. Updated Routes (`src/routes/orders.js`)
Added payment routes:
- `POST /orders/:orderId/payment/process` - Process payment
- `GET /orders/:orderId/payment/status` - Get payment status
- `POST /orders/:orderId/payment/retry` - Retry payment

## Frontend Changes

### 1. Updated Checkout Page (`src/pages/CheckoutPage.tsx`)
New payment flow:
1. Create order with pending status
2. Process payment using selected method
3. Redirect to success/failed page based on result

### 2. New Payment Success Page (`src/pages/PaymentSuccessPage.tsx`)
Displays:
- Success confirmation with animated checkmark
- Order details (ID, status, date)
- Items purchased
- Price breakdown
- Transaction ID
- Buttons to continue shopping or view orders

### 3. New Payment Failed Page (`src/pages/PaymentFailedPage.tsx`)
Allows users to:
- View failed order details
- Retry payment with same or different method
- Select different payment method
- Return to checkout or continue shopping

### 4. Updated API Service (`src/services/api.ts`)
Added payment methods to orderService:
```typescript
processPayment(data) - POST /orders/:orderId/payment/process
getPaymentStatus(orderId) - GET /orders/:orderId/payment/status
retryPayment(orderId, data) - POST /orders/:orderId/payment/retry
```

### 5. Updated Router (`src/App.tsx`)
Added new routes:
- `/payment-success/:orderId` - Success page
- `/payment-failed/:orderId` - Failed page

## Payment Methods Supported
- Credit Card (simulated)
- Debit Card (simulated)
- PayPal (simulated)
- Google Pay (simulated)

Each method has built-in success rate simulation for testing.

## Inventory Management
**Key Change:** Inventory is now deducted **ONLY** after successful payment.

Process:
1. Order created: Inventory NOT deducted (order status: pending)
2. Payment succeeds: Inventory deducted automatically
3. Payment fails: Inventory remains unchanged
4. Order cancelled: Inventory restored

## Testing the Flow

### Successful Payment:
1. Add items to cart
2. Go to checkout
3. Fill in shipping details
4. Select payment method
5. Click "Place Order"
6. Should redirect to Payment Success page
7. Inventory should be reduced

### Failed Payment:
1. Follow same steps as successful payment
2. Occasionally payment will fail (simulate realistic scenarios)
3. User is redirected to Payment Failed page
4. Can retry with same or different payment method
5. Inventory remains unchanged until payment succeeds

### Retry Failed Payment:
1. User on Payment Failed page
2. Select new payment method
3. Click "Retry Payment"
4. If successful, redirected to Success page
5. Inventory deducted only after retry succeeds

## Database Considerations

After implementation, monitor these metrics:
- Order creation time vs payment processing time
- Payment failure rate by method
- Retry success rate
- Inventory accuracy after payments

## Error Handling

The implementation includes error handling for:
- Order not found
- Payment already processed
- Invalid payment method
- Payment failures with specific error messages
- Retry attempts on failed orders

## Future Enhancements

Consider implementing:
1. Real payment gateway integration (Stripe, PayPal API)
2. Webhook support for async payment confirmation
3. Email notifications after payment
4. Partial inventory reservation
5. Payment timeout handling
6. Fraud detection integration
7. Refund processing
8. Multi-currency support
