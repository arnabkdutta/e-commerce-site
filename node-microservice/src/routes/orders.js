const express = require('express');
const { validate } = require('../middleware/validation');
const { authenticate, authorize } = require('../middleware/auth');
const orderController = require('../controllers/orderController');
const paymentController = require('../controllers/paymentController');
const schemas = require('../utils/validators');

const router = express.Router();

// Order routes
router.post('/', authenticate, validate(schemas.createOrder), orderController.createOrder);
router.get('/', authenticate, authorize(['admin']), orderController.getAllOrders);
router.get('/stats', authenticate, authorize(['admin']), orderController.getOrderStats);
router.get('/my-orders', authenticate, orderController.getUserOrders);
router.get('/:id', authenticate, orderController.getOrderById);
router.patch('/:id/status', authenticate, authorize(['admin']), validate(schemas.updateOrderStatus), orderController.updateOrderStatus);
router.delete('/:id/cancel', authenticate, orderController.cancelOrder);

// Payment routes
router.post('/:orderId/payment/process', authenticate, paymentController.processPayment);
router.get('/:orderId/payment/status', authenticate, paymentController.getPaymentStatus);
router.post('/:orderId/payment/retry', authenticate, paymentController.retryPayment);

module.exports = router;
