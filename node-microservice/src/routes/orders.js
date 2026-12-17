const express = require('express');
const { validate } = require('../middleware/validation');
const { authenticate, authorize } = require('../middleware/auth');
const orderController = require('../controllers/orderController');
const schemas = require('../utils/validators');

const router = express.Router();

router.post('/', authenticate, validate(schemas.createOrder), orderController.createOrder);
router.get('/', authenticate, authorize(['admin']), orderController.getAllOrders);
router.get('/stats', authenticate, authorize(['admin']), orderController.getOrderStats);
router.get('/my-orders', authenticate, orderController.getUserOrders);
router.get('/:id', authenticate, orderController.getOrderById);
router.patch('/:id/status', authenticate, authorize(['admin']), validate(schemas.updateOrderStatus), orderController.updateOrderStatus);
router.delete('/:id/cancel', authenticate, orderController.cancelOrder);

module.exports = router;
