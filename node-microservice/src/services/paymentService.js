const Order = require('../models/Order');
const { ValidationError, NotFoundError } = require('../middleware/errorHandler');

class PaymentService {
  // Simulate payment processing with different methods
  async processPayment(orderId, paymentMethod, paymentToken) {
    const order = await Order.findById(orderId);
    if (!order) {
      throw new NotFoundError('Order not found');
    }

    if (order.paymentStatus === 'completed') {
      throw new ValidationError('Payment already processed for this order');
    }

    try {
      // Simulate payment processing based on method
      const paymentResult = await this.validatePayment(paymentMethod, paymentToken, order.pricing.total);

      if (!paymentResult.success) {
        order.paymentStatus = 'failed';
        order.paymentError = paymentResult.error;
        await order.save();
        throw new ValidationError('Payment failed', { payment: paymentResult.error });
      }

      // Update order with payment details
      order.paymentStatus = 'completed';
      order.paymentDetails = {
        method: paymentMethod,
        transactionId: paymentResult.transactionId,
        processedAt: new Date(),
        ...(paymentToken && { last4: this.extractLast4(paymentToken) }),
      };
      order.status = 'confirmed';
      order.confirmedAt = new Date();

      await order.save();
      return order;
    } catch (error) {
      order.paymentStatus = 'failed';
      order.paymentError = error.message;
      await order.save();
      throw error;
    }
  }

  async validatePayment(method, token, amount) {
    if (method === 'google_pay' && !token) {
      throw new ValidationError('Google Pay payment token is required');
    }

    // Simulate different payment gateway responses
    const simulatedMethods = {
      credit_card: () => this.simulateCreditCardPayment(token, amount),
      debit_card: () => this.simulateDebitCardPayment(token, amount),
      paypal: () => this.simulatePayPalPayment(token, amount),
      google_pay: () => this.simulateGooglePayPayment(token, amount),
    };

    const paymentValidator = simulatedMethods[method];
    if (!paymentValidator) {
      throw new ValidationError('Unsupported payment method', { method });
    }

    return paymentValidator();
  }

  simulateCreditCardPayment(token, amount) {
    // Simulate 95% success rate
    if (Math.random() > 0.05) {
      return {
        success: true,
        transactionId: `CC-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      };
    }
    return {
      success: false,
      error: 'Card declined',
    };
  }

  simulateDebitCardPayment(token, amount) {
    if (Math.random() > 0.05) {
      return {
        success: true,
        transactionId: `DB-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      };
    }
    return {
      success: false,
      error: 'Insufficient funds',
    };
  }

  simulatePayPalPayment(token, amount) {
    if (Math.random() > 0.03) {
      return {
        success: true,
        transactionId: `PP-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      };
    }
    return {
      success: false,
      error: 'PayPal authentication failed',
    };
  }

  simulateGooglePayPayment(token, amount) {
    if (Math.random() > 0.02) {
      return {
        success: true,
        transactionId: `GP-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      };
    }
    return {
      success: false,
      error: 'Google Pay payment declined',
    };
  }

  extractLast4(token) {
    if (!token) return 'unknown';
    return token.slice(-4);
  }

  async getPaymentStatus(orderId) {
    const order = await Order.findById(orderId);
    if (!order) {
      throw new NotFoundError('Order not found');
    }
    return {
      orderId: order._id,
      paymentStatus: order.paymentStatus,
      paymentDetails: order.paymentDetails,
      orderStatus: order.status,
    };
  }

  async retryPayment(orderId, paymentMethod, paymentToken) {
    const order = await Order.findById(orderId);
    if (!order) {
      throw new NotFoundError('Order not found');
    }

    if (!['pending', 'failed'].includes(order.paymentStatus)) {
      throw new ValidationError('Cannot retry payment for this order', {
        status: order.paymentStatus,
      });
    }

    return this.processPayment(orderId, paymentMethod, paymentToken);
  }
}

module.exports = new PaymentService();
