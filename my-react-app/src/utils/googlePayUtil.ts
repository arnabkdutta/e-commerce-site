declare global {
  interface Window {
    google?: {
      accounts?: {
        id?: {
          initialize: (options: {
            client_id: string;
            callback: (response: GoogleCredentialResponse) => void | Promise<void>;
          }) => void;
          renderButton: (element: HTMLElement, options: Record<string, string | number>) => void;
        };
      };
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

// Google Pay uses a non-chargeable example gateway in TEST mode. Production
// settings must come from the payment processor and Google Pay & Wallet Console.
const googlePayEnvironment = (import.meta.env.VITE_GOOGLE_PAY_ENVIRONMENT as 'TEST' | 'PRODUCTION') || 'TEST';
const googlePayMerchantId = import.meta.env.VITE_GOOGLE_PAY_MERCHANT_ID;
const googlePayGateway = import.meta.env.VITE_GOOGLE_PAY_GATEWAY || 'example';
const googlePayGatewayMerchantId =
  import.meta.env.VITE_GOOGLE_PAY_GATEWAY_MERCHANT_ID || 'exampleGatewayMerchantId';

export const baseCardPaymentMethod = {
  type: 'CARD',
  parameters: {
    allowedAuthMethods: allowedCardAuthMethods,
    allowedCardNetworks: allowedCardNetworks,
  },
  tokenizationSpecification: {
    type: 'PAYMENT_GATEWAY',
    parameters: {
      gateway: googlePayGateway,
      gatewayMerchantId: googlePayGatewayMerchantId,
    },
  },
};

export const getGooglePaymentDataRequest = (amount: string) => {
  if (
    googlePayEnvironment === 'PRODUCTION' &&
    (!googlePayMerchantId || !googlePayGatewayMerchantId || googlePayGateway === 'example' || googlePayGatewayMerchantId === 'exampleGatewayMerchantId')
  ) {
    throw new Error('Production Google Pay requires an approved merchant ID and payment processor gateway settings.');
  }

  return {
    ...baseRequest,
    allowedPaymentMethods: [baseCardPaymentMethod],
    transactionInfo: {
      totalPriceStatus: 'FINAL',
      totalPrice: amount,
      currencyCode: 'USD',
    },
    merchantInfo: {
      ...(googlePayMerchantId ? { merchantId: googlePayMerchantId } : {}),
      merchantName: 'ShopHub E-commerce',
    },
  };
};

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

    const paymentToken = paymentData.paymentMethodData?.tokenizationData?.token;
    if (paymentData.paymentMethodData?.type === 'CARD' && paymentToken) {
      onSuccess(paymentToken);
    } else {
      onError('Google Pay did not return a payment token. Check the gateway configuration.');
    }
  } catch (err: any) {
    if (err.statusCode === 'CANCELED') {
      onError('Payment cancelled');
    } else {
      onError('Payment failed');
    }
  }
};
