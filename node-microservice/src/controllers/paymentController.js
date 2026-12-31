const paymentService = require('../services/paymentService');
const { asyncHandler } = require('../middleware/errorHandler');

class PaymentController {
  processPayment = asyncHandler(async (req, res) => {
    const { orderId } = req.params;
    const { paymentMethod, paymentToken } = req.body;

    // Payment processing and atomic inventory deduction happen inside paymentService
    const order = await paymentService.processPayment(orderId, paymentMethod, paymentToken);

    res.status(200).json({
      status: 'success',
      message: 'Payment processed successfully',
      data: {
        orderId: order._id,
        paymentStatus: order.paymentStatus,
        orderStatus: order.status,
        transactionId: order.paymentDetails?.transactionId,
      },
    });
  });

  getPaymentStatus = asyncHandler(async (req, res) => {
    const { orderId } = req.params;
    const paymentStatus = await paymentService.getPaymentStatus(orderId);

    res.status(200).json({
      status: 'success',
      data: paymentStatus,
    });
  });

  retryPayment = asyncHandler(async (req, res) => {
    const { orderId } = req.params;
    const { paymentMethod, paymentToken } = req.body;

    const order = await paymentService.retryPayment(orderId, paymentMethod, paymentToken);

    res.status(200).json({
      status: 'success',
      message: 'Payment retry successful',
      data: {
        orderId: order._id,
        paymentStatus: order.paymentStatus,
        orderStatus: order.status,
        transactionId: order.paymentDetails?.transactionId,
      },
    });
  });
}

module.exports = new PaymentController();
