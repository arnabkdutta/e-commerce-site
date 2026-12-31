const Order = require('../models/Order');
const inventoryService = require('./inventoryService');
const { ValidationError, NotFoundError } = require('../middleware/errorHandler');

const SUPPORTED_PAYMENT_METHODS = [
  'credit_card',
  'debit_card',
  'paypal',
  'google_pay',
  'bank_transfer',
];

class PaymentService {
  assertPaymentMethodSupported(method, token) {
    if (!SUPPORTED_PAYMENT_METHODS.includes(method)) {
      throw new ValidationError('Unsupported payment method', { method });
    }

    if (method === 'google_pay' && !token) {
      throw new ValidationError('Google Pay payment token is required');
    }
  }

  // Simulate payment processing with atomic inventory deduction and rollback
  async processPayment(orderId, paymentMethod, paymentToken) {
    const order = await Order.findById(orderId);
    if (!order) {
      throw new NotFoundError('Order not found');
    }

    if (order.status === 'cancelled') {
      throw new ValidationError('Cannot process payment for a cancelled order', {
        status: order.status,
      });
    }

    if (order.paymentStatus === 'completed') {
      throw new ValidationError('Payment already processed for this order');
    }

    // Validate method and token before touching inventory
    this.assertPaymentMethodSupported(paymentMethod, paymentToken);

    // Atomically deduct inventory with conditional stock check and rollback on shortage
    const deductedItems = await inventoryService.deductInventory(order.items);

    let paymentResult;
    try {
      paymentResult = await this.validatePayment(paymentMethod, paymentToken, order.pricing.total);
    } catch (error) {
      await inventoryService.restoreInventory(deductedItems);
      await Order.findOneAndUpdate(
        { _id: orderId, paymentStatus: { $in: ['pending', 'failed'] }, status: 'pending' },
        { $set: { paymentStatus: 'failed', paymentError: error.message } }
      );
      throw error;
    }

    if (!paymentResult.success) {
      await inventoryService.restoreInventory(deductedItems);
      await Order.findOneAndUpdate(
        { _id: orderId, paymentStatus: { $in: ['pending', 'failed'] }, status: 'pending' },
        { $set: { paymentStatus: 'failed', paymentError: paymentResult.error } }
      );
      throw new ValidationError('Payment failed', { payment: paymentResult.error });
    }

    // Atomically finalize order only if still payable and not cancelled concurrently
    const updatedOrder = await Order.findOneAndUpdate(
      {
        _id: orderId,
        paymentStatus: { $in: ['pending', 'failed'] },
        status: { $ne: 'cancelled' },
      },
      {
        $set: {
          paymentMethod,
          paymentStatus: 'completed',
          paymentDetails: {
            method: paymentMethod,
            transactionId: paymentResult.transactionId,
            processedAt: new Date(),
            ...(paymentToken && { last4: this.extractLast4(paymentToken) }),
          },
          status: 'confirmed',
          confirmedAt: new Date(),
          inventoryDeducted: true,
        },
        $unset: {
          paymentError: 1,
        },
      },
      { new: true }
    );

    if (!updatedOrder) {
      // Another request already completed or cancelled this order concurrently
      await inventoryService.restoreInventory(deductedItems);
      throw new ValidationError('Order is no longer eligible for payment');
    }

    return updatedOrder;
  }

  async validatePayment(method, token, amount) {
    this.assertPaymentMethodSupported(method, token);

    // Simulate different payment gateway responses
    const simulatedMethods = {
      credit_card: () => this.simulateCreditCardPayment(token, amount),
      debit_card: () => this.simulateDebitCardPayment(token, amount),
      paypal: () => this.simulatePayPalPayment(token, amount),
      google_pay: () => this.simulateGooglePayPayment(token, amount),
      bank_transfer: () => this.simulateBankTransferPayment(token, amount),
    };

    return simulatedMethods[method]();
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

  simulateBankTransferPayment(token, amount) {
    if (Math.random() > 0.02) {
      return {
        success: true,
        transactionId: `BT-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      };
    }
    return {
      success: false,
      error: 'Bank transfer authorization failed',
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

    if (order.status === 'cancelled') {
      throw new ValidationError('Cannot retry payment for a cancelled order', {
        status: order.status,
      });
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
