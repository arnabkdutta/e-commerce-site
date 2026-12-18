declare global {
  interface Window {
    google?: {
      payments?: {
        api?: {
          PaymentsClient: new (options: any) => any;
        };
      };
    };
  }
}

const baseRequest = {
  apiVersion: 2,
  apiVersionMinor: 0,
};

const allowedCardNetworks = ['MASTERCARD', 'VISA'];
const allowedCardAuthMethods = ['PAN_ONLY', 'CRYPTOGRAM_3DS'];

// Get configuration from environment variables
const googlePayMerchantId = process.env.REACT_APP_GOOGLE_PAY_MERCHANT_ID || '12345678901234567890';
const googlePayEnvironment = (process.env.REACT_APP_GOOGLE_PAY_ENVIRONMENT as 'TEST' | 'PRODUCTION') || 'TEST';

export const baseCardPaymentMethod = {
  type: 'CARD',
  parameters: {
    allowedAuthMethods: allowedCardAuthMethods,
    allowedCardNetworks: allowedCardNetworks,
  },
};

export const getGooglePaymentDataRequest = (amount: string) => ({
  ...baseRequest,
  allowedPaymentMethods: [baseCardPaymentMethod],
  transactionInfo: {
    totalPriceStatus: 'FINAL',
    totalPrice: amount,
    currencyCode: 'USD',
  },
  merchantInfo: {
    merchantId: googlePayMerchantId,
    merchantName: 'ShopHub E-commerce',
  },
});

export const isGooglePayAvailable = async (): Promise<boolean> => {
  if (!window.google?.payments?.api) {
    return false;
  }

  try {
    const paymentsClient = new window.google.payments.api.PaymentsClient({
      environment: googlePayEnvironment,
    });

    const request = getGooglePaymentDataRequest('0.00');
    const isReadyToPayResponse = await paymentsClient.isReadyToPay(request);
    return isReadyToPayResponse.result || false;
  } catch (error) {
    console.error('Error checking Google Pay availability:', error);
    return false;
  }
};

export const createGooglePayButton = async (
  amount: string,
  onPaymentSuccess: (token: string) => void,
  onPaymentError: (error: string) => void
) => {
  if (!window.google?.payments?.api) {
    onPaymentError('Google Pay is not available');
    return;
  }

  try {
    const paymentsClient = new window.google.payments.api.PaymentsClient({
      environment: googlePayEnvironment,
    });

    const paymentDataRequest = getGooglePaymentDataRequest(amount);

    const button = paymentsClient.createButton({
      onClick: () => handlePaymentClick(paymentsClient, paymentDataRequest, onPaymentSuccess, onPaymentError),
      allowedPaymentMethods: [baseCardPaymentMethod],
    });

    return button;
  } catch (error) {
    onPaymentError('Failed to create Google Pay button');
  }
};

const handlePaymentClick = async (
  paymentsClient: any,
  paymentDataRequest: any,
  onSuccess: (token: string) => void,
  onError: (error: string) => void
) => {
  try {
    const paymentData = await paymentsClient.loadPaymentData(paymentDataRequest);

    if (paymentData.paymentMethodData?.type === 'CARD') {
      const paymentToken = btoa(JSON.stringify(paymentData));
      onSuccess(paymentToken);
    } else {
      onError('Invalid payment method');
    }
  } catch (err: any) {
    if (err.statusCode === 'CANCELED') {
      onError('Payment cancelled');
    } else {
      onError('Payment failed');
    }
  }
};
