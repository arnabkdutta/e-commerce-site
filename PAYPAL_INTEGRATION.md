# PayPal Payment Integration Guide

## Overview
This guide explains the PayPal payment integration for the e-commerce checkout flow.

## Setup Instructions

### 1. Get PayPal SDK Client ID
1. Go to [PayPal Developer Dashboard](https://developer.paypal.com)
2. Create a business account or sign in
3. Navigate to Apps & Credentials
4. Find your Client ID in the Sandbox or Production section
5. Copy your Client ID

### 2. Update HTML Script
In `my-react-app/public/index.html`, update the PayPal SDK script with your Client ID:

```html
<script 
  src="https://www.paypal.com/sdk/js?client-id=YOUR_CLIENT_ID_HERE&currency=USD&intent=capture"
  async>
</script>
```

**Replace `YOUR_CLIENT_ID_HERE`** with your actual PayPal Client ID.

### 3. Set Environment
- **Testing**: Use Sandbox Client ID (default)
- **Production**: Use Live Client ID and change URL to production endpoint

## Files Created/Modified

### New Files
1. **`src/utils/paypalUtil.ts`** - PayPal utility functions
   - `isPayPalAvailable()` - Check if PayPal SDK is loaded
   - `createPayPalButton()` - Create PayPal button with handlers
   - `renderPayPalButton()` - Render button in container

### Modified Files
1. **`public/index.html`** - Added PayPal SDK script
2. **`src/pages/CheckoutPage.tsx`** - Integrated PayPal button
3. **`src/pages/PaymentFailedPage.tsx`** - PayPal retry option
4. **`src/services/api.ts`** - Already configured for payments
5. **`src/styles/CheckoutPage.css`** - PayPal button styling
6. **`src/styles/PaymentFailedPage.css`** - PayPal retry styling

## PayPal Payment Flow

```
1. User selects "PayPal" as payment method
   ↓
2. PayPal button renders in checkout page
   ↓
3. User clicks PayPal button
   ↓
4. PayPal authentication/approval dialog opens
   ↓
5. User approves payment
   ↓
6. Order is created with PayPal token
   ↓
7. Payment is processed via backend
   ↓
8. Inventory is deducted
   ↓
9. Redirect to success page
```

## Implementation Details

### PayPal Button Configuration
The PayPal button is configured with:
- **Layout**: Vertical (can be changed to horizontal)
- **Color**: Blue (PayPal standard)
- **Shape**: Rectangle
- **Label**: Checkout

```typescript
style: {
  layout: 'vertical',    // or 'horizontal'
  color: 'blue',         // or 'gold', 'white', 'black'
  shape: 'rect',         // or 'pill'
  label: 'checkout',     // or 'pay', 'buynow', 'paypal'
}
```

### Order Creation
When PayPal is selected, an order is created with:
- Status: `pending`
- Payment Status: `pending`
- Payment Method: `paypal`
- Payment Token: Captured order details (base64 encoded)

### Payment Processing
Backend processes PayPal payment:
1. Validates payment token
2. Confirms order details
3. Updates order status to `confirmed`
4. Deducts inventory
5. Stores transaction ID

### Error Handling
PayPal payment errors are handled by:
- **Cancellation**: User cancels PayPal dialog
- **Failure**: PayPal rejects transaction
- **Network Error**: Connection issue during payment

All errors redirect to Payment Failed page where user can retry.

## Testing PayPal Payments

### Sandbox Testing
1. Use Sandbox Client ID in SDK
2. Test Buyer Account credentials:
   - Email: `sb-{random}@personal.example.com`
   - Password: Available in Dashboard

### Test Card Numbers
PayPal Sandbox provides test card numbers that can be used. Check your PayPal Developer Dashboard for the latest test cards.

### Test Scenarios
- **Successful Payment**: Complete flow normally
- **Failed Payment**: Use invalid card in test wallet
- **Cancelled Payment**: Cancel during PayPal dialog

## Security Considerations

✅ **Implemented**:
- Payments are processed server-side
- Tokens are base64 encoded for transport
- Order validation on backend
- Authentication required for payments

🔒 **For Production**:
1. Use Live Client ID, not Sandbox
2. Enable HTTPS everywhere
3. Validate order amounts on backend
4. Implement webhook verification
5. Store transaction IDs for auditing
6. PCI compliance (never store card data)

## Customization Options

### Button Styling
In `src/utils/paypalUtil.ts`, modify the `style` object:

```typescript
style: {
  layout: 'horizontal',    // Change layout
  color: 'gold',          // Change color
  shape: 'pill',          // Change shape
  label: 'pay',           // Change label
}
```

### Payment Methods
Customize allowed funding sources:

```typescript
fundingSource: window.paypal.FUNDING.PAYPAL,  // Only PayPal
// or
fundingSource: window.paypal.FUNDING.CARD,     // Only Cards
```

### Validation
Add custom validation in `onApprove`:

```typescript
onApprove: async (data, actions) => {
  // Validate order details
  if (order.amount !== expectedAmount) {
    throw new Error('Amount mismatch');
  }
  // Process payment
}
```

## Troubleshooting

### "PayPal is not available"
- Check if SDK script loaded (check browser console)
- Verify Client ID is correct
- Check if `client-id` parameter is in SDK URL

### Button not rendering
- Ensure container div with correct ID exists
- Check if PayPal SDK is fully loaded
- Verify no JavaScript errors in console

### Payment not processing
- Check Network tab for API failures
- Verify order details are sent correctly
- Ensure backend payment endpoint is working

### CORS errors
- Backend should handle payment processing
- Frontend shouldn't directly call PayPal API
- Use secure backend-to-PayPal communication

## Backend Integration

The backend (`src/services/paymentService.js`) currently simulates PayPal payments.

For real PayPal integration:
1. Install PayPal SDK: `npm install @paypal/checkout-server-sdk`
2. Create server-side order capture
3. Verify signatures with PayPal
4. Handle webhooks for async confirmations

Example backend integration:
```javascript
const paypalCheckout = new paypalSdk.orders.OrdersGetRequest(orderId);
const captureResponse = await client.execute(paypalCheckout);
// Process capture response
```

## Webhook Setup (Optional)

For production, set up webhooks:
1. Go to PayPal Developer Dashboard
2. Navigate to Webhooks section
3. Create webhook for `checkout.order.completed`
4. Implement webhook handler in backend
5. Update payment status asynchronously

## Multi-Currency Support

PayPal supports multiple currencies. To enable:

```html
<script 
  src="https://www.paypal.com/sdk/js?client-id=YOUR_CLIENT_ID&currency=EUR"
  async>
</script>
```

Supported currencies: USD, EUR, GBP, AUD, CAD, CHF, CNY, INR, JPY, etc.

## References
- [PayPal Developer Docs](https://developer.paypal.com/docs/checkout)
- [PayPal SDK Reference](https://developer.paypal.com/sdk/js/reference)
- [PayPal Orders API](https://developer.paypal.com/docs/api/orders/v2)
- [PayPal Best Practices](https://developer.paypal.com/docs/checkout/best-practices)

## Support
For PayPal-specific issues:
- Check PayPal Developer Forums
- Review PayPal API Documentation
- Contact PayPal Developer Support
