declare global {
  interface Window {
    paypal?: {
      Buttons: (config: any) => any;
      FUNDING?: {
        PAYPAL: string;
        CARD: string;
        CREDIT: string;
      };
    };
  }
}

export const isPayPalAvailable = (): boolean => {
  return !!window.paypal;
};

export const createPayPalButton = (
  amount: string,
  onPaymentSuccess: (token: string, details: any) => void,
  onPaymentError: (error: string) => void
) => {
  if (!window.paypal?.Buttons) {
    onPaymentError('PayPal is not available');
    return null;
  }

  try {
    return window.paypal.Buttons({
      style: {
        layout: 'vertical',
        color: 'blue',
        shape: 'rect',
        label: 'checkout',
      },
      createOrder: (data: any, actions: any) => {
        return actions.order.create({
          purchase_units: [
            {
              amount: {
                value: amount,
                currency_code: 'USD',
              },
            },
          ],
        });
      },
      onApprove: async (data: any, actions: any) => {
        try {
          const order = await actions.order.capture();
          const paymentToken = btoa(JSON.stringify(order));
          onPaymentSuccess(paymentToken, order);
        } catch (err) {
          onPaymentError('Failed to process payment');
        }
      },
      onError: (err: any) => {
        onPaymentError(err.message || 'PayPal payment failed');
      },
      onCancel: () => {
        onPaymentError('Payment cancelled by user');
      },
    });
  } catch (error) {
    onPaymentError('Failed to create PayPal button');
    return null;
  }
};

export const renderPayPalButton = (
  containerId: string,
  button: any
): boolean => {
  const container = document.getElementById(containerId);
  if (!container) {
    return false;
  }

  try {
    button.render(`#${containerId}`);
    return true;
  } catch (error) {
    console.error('Failed to render PayPal button:', error);
    return false;
  }
};
