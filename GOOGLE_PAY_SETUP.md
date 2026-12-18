# Google Pay Merchant ID Setup Guide

## Overview
This guide explains how to get your Google Pay merchant ID and configure it for the e-commerce checkout system.

## What is a Google Pay Merchant ID?
A **Merchant ID** is a unique identifier from Google that identifies your business when processing payments through Google Pay. It's required for Google Pay to function properly.

## Quick Start (Testing)

### Current Configuration
Your app is already configured for **TEST mode** with a placeholder merchant ID:
```
REACT_APP_GOOGLE_PAY_MERCHANT_ID=12345678901234567890
REACT_APP_GOOGLE_PAY_ENVIRONMENT=TEST
```

This allows you to:
- ✅ See Google Pay button in checkout
- ✅ Open Google Pay payment dialog
- ✅ Test the checkout flow
- ❌ Process real payments (this won't work)

No action needed to test - it's already set up!

## Getting Your Real Merchant ID (For Production)

### Step 1: Set Up Google Merchant Center Account

**If you don't have one:**

1. Go to [Google Merchant Center](https://merchants.google.com/)
2. Click **Get Started** or **Create Account**
3. Sign in with your business Google account
   - If you don't have one, create a Google Business account first
4. Fill in your business information:
   - Business name
   - Country/Region
   - Website URL
   - Business type (e-commerce, etc.)
5. Accept the terms and conditions

**If you already have one:**
- Just sign in with your existing account

### Step 2: Verify Your Website

1. In Merchant Center, go to **Settings** → **Business Information**
2. Verify your website ownership
3. Add your store information:
   - Store name
   - Website URL
   - Support email
4. Set up products (if required for your verification)

### Step 3: Get Your Merchant ID

1. After verification (can take 24-72 hours), go to **Settings**
2. Click **Account Settings**
3. Look for **Account ID** - this is your Merchant ID
4. It will be a **10-digit number** (e.g., `1234567890`)
5. Copy this ID

### Step 4: Configure Your App

1. Open `my-react-app/.env`
2. Update the merchant ID:
   ```
   REACT_APP_GOOGLE_PAY_MERCHANT_ID=1234567890
   REACT_APP_GOOGLE_PAY_ENVIRONMENT=PRODUCTION
   ```
3. Replace `1234567890` with your actual Merchant ID
4. Change `TEST` to `PRODUCTION`
5. Save the file

### Step 5: Enable HTTPS

Google Pay requires HTTPS for production:
- If testing locally, use `http://localhost` (HTTP works locally)
- For production deployment, **MUST use HTTPS**
- Get an SSL certificate from services like Let's Encrypt

### Step 6: Test

1. Restart your app: `npm start`
2. Go to Checkout page
3. Select "Google Pay"
4. Verify button appears
5. Test the payment flow

## Configuration Files

### `.env` File (Local - Don't Commit)
```
REACT_APP_API_URL=http://localhost:5000/api
REACT_APP_GOOGLE_PAY_MERCHANT_ID=12345678901234567890
REACT_APP_GOOGLE_PAY_ENVIRONMENT=TEST
```

### `.env.example` File (Template - Safe to Commit)
```
REACT_APP_API_URL=http://localhost:5000/api
REACT_APP_GOOGLE_PAY_MERCHANT_ID=12345678901234567890
REACT_APP_GOOGLE_PAY_ENVIRONMENT=TEST
```

### Environment Variables
- **`REACT_APP_GOOGLE_PAY_MERCHANT_ID`**: Your merchant ID (10 digits)
- **`REACT_APP_GOOGLE_PAY_ENVIRONMENT`**: `TEST` or `PRODUCTION`
  - `TEST`: Sandbox mode, no real transactions
  - `PRODUCTION`: Live mode, real payments processed

## Implementation Details

### How It Works

The environment variables are loaded by Create React App and used in `src/utils/googlePayUtil.ts`:

```typescript
const googlePayMerchantId = process.env.REACT_APP_GOOGLE_PAY_MERCHANT_ID;
const googlePayEnvironment = process.env.REACT_APP_GOOGLE_PAY_ENVIRONMENT;
```

The merchant ID is included in every Google Pay request:
```typescript
merchantInfo: {
  merchantId: googlePayMerchantId,
  merchantName: 'ShopHub E-commerce',
}
```

### Security

✅ **What we did right:**
- Merchant ID in environment variables (not hardcoded)
- `.env` file in `.gitignore` (not committed to git)
- Separate `.env.example` for documentation
- Backend processes payments securely

🔒 **What you should do:**
- Never commit `.env` file to git
- Use HTTPS in production
- Keep your merchant ID private
- Use strong API keys for backend
- Implement proper authentication

## Troubleshooting

### "Google Pay is not available"
- Check if `.env` file exists in `my-react-app/` directory
- Verify `REACT_APP_GOOGLE_PAY_MERCHANT_ID` is set
- Restart React dev server: `npm start`
- Clear browser cache

### Google Pay button not showing
- Check browser console for errors
- Verify merchant ID is valid
- Check if Google Pay SDK loaded (Network tab in browser)
- Ensure you're in the checkout page

### "Merchant ID not recognized"
- Verify you copied the ID correctly from Google Merchant Center
- Check if it's exactly 10 digits
- Ensure account is verified (can take 24-72 hours)
- If using PRODUCTION, merchant account must be verified

### Payment not processing
- Check if environment is set to `PRODUCTION`
- Verify website has HTTPS (required for production)
- Ensure merchant account is verified
- Check backend payment endpoint logs

## Environments Explained

### TEST Environment
- **Purpose**: Development and testing
- **Merchant ID**: `12345678901234567890` (or any test ID)
- **Verification**: Not required
- **Real Payments**: No, test transactions only
- **HTTPS**: Not required
- **Use Case**: Develop and test checkout flow

### PRODUCTION Environment
- **Purpose**: Live transactions
- **Merchant ID**: Your real 10-digit ID from Google
- **Verification**: Required (24-72 hours)
- **Real Payments**: Yes, real credit cards charged
- **HTTPS**: Required for security
- **Use Case**: Accept real payments from customers

## Migration Path

### Today (Phase 1)
```
REACT_APP_GOOGLE_PAY_MERCHANT_ID=12345678901234567890
REACT_APP_GOOGLE_PAY_ENVIRONMENT=TEST
```
✅ Develop and test checkout flow
✅ No real transactions
✅ Works with any merchant ID

### When Ready (Phase 2)
```
REACT_APP_GOOGLE_PAY_MERCHANT_ID=YOUR_REAL_ID
REACT_APP_GOOGLE_PAY_ENVIRONMENT=PRODUCTION
```
✅ Real payments accepted
✅ Requires verified merchant account
✅ Requires HTTPS

## Related Files
- **[googlePayUtil.ts](src/utils/googlePayUtil.ts)** - Google Pay configuration
- **[CheckoutPage.tsx](src/pages/CheckoutPage.tsx)** - Google Pay button integration
- **[.env](.env)** - Environment variables (local)
- **[.env.example](.env.example)** - Environment variables template

## Useful Links
- [Google Merchant Center](https://merchants.google.com/)
- [Google Pay Documentation](https://developers.google.com/pay/api)
- [Google Pay Web Setup](https://developers.google.com/pay/api/web/overview)
- [Google Merchant Center Help](https://support.google.com/merchants/)

## Support

**For Google Pay issues:**
- Check [Google Pay Documentation](https://developers.google.com/pay)
- Review merchant account status in Merchant Center
- Check browser console for error messages

**For app issues:**
- Restart dev server: `npm start`
- Clear browser cache
- Check `.env` file exists
- Verify variables are set correctly

## FAQ

**Q: Do I need a Google Merchant Center account to test?**
A: No, testing works with the placeholder ID. You only need a real account for production.

**Q: Can I test real card payments?**
A: Yes, in TEST environment you can use test card numbers provided by Google.

**Q: How long does verification take?**
A: 24-72 hours typically, but can vary.

**Q: Can I use the same merchant ID for multiple websites?**
A: Yes, one merchant ID can be used for multiple domains.

**Q: What if my merchant account is suspended?**
A: Contact Google Merchant Center support. You'll need to resolve issues before accepting payments.

**Q: Do I need HTTPS for testing?**
A: No, HTTP works fine for local development. HTTPS is only required for production.
