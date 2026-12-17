const express = require('express');
const { validate } = require('../middleware/validation');
const { authenticate, authorize } = require('../middleware/auth');
const productController = require('../controllers/productController');
const schemas = require('../utils/validators');

const router = express.Router();

router.get('/', productController.getAllProducts);
router.get('/low-stock', productController.getLowStockProducts);
router.get('/category/:category', productController.getProductsByCategory);
router.get('/:id', productController.getProductById);

router.post('/', authenticate, authorize(['admin']), validate(schemas.createProduct), productController.createProduct);
router.patch('/:id', authenticate, authorize(['admin']), validate(schemas.updateProduct), productController.updateProduct);
router.delete('/:id', authenticate, authorize(['admin']), productController.deleteProduct);

module.exports = router;
