const productService = require('../services/productService');
const { asyncHandler } = require('../middleware/errorHandler');

class ProductController {
  getAllProducts = asyncHandler(async (req, res) => {
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 10;
    const { category, minPrice, maxPrice, search } = req.query;

    const filters = {
      page,
      limit,
      category,
      minPrice: minPrice ? parseFloat(minPrice) : undefined,
      maxPrice: maxPrice ? parseFloat(maxPrice) : undefined,
      search,
    };

    const result = await productService.getAllProducts(filters);

    res.status(200).json({
      status: 'success',
      data: result.data,
      pagination: result.pagination,
    });
  });

  getProductById = asyncHandler(async (req, res) => {
    const { id } = req.params;
    const product = await productService.getProductById(id);

    res.status(200).json({
      status: 'success',
      data: product,
    });
  });

  createProduct = asyncHandler(async (req, res) => {
    const product = await productService.createProduct(req.body);

    res.status(201).json({
      status: 'success',
      message: 'Product created successfully',
      data: product,
    });
  });

  updateProduct = asyncHandler(async (req, res) => {
    const { id } = req.params;
    const product = await productService.updateProduct(id, req.body);

    res.status(200).json({
      status: 'success',
      message: 'Product updated successfully',
      data: product,
    });
  });

  deleteProduct = asyncHandler(async (req, res) => {
    const { id } = req.params;
    await productService.deleteProduct(id);

    res.status(200).json({
      status: 'success',
      message: 'Product deleted successfully',
    });
  });

  getProductsByCategory = asyncHandler(async (req, res) => {
    const { category } = req.params;
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 10;

    const result = await productService.getProductsByCategory(category, page, limit);

    res.status(200).json({
      status: 'success',
      data: result.data,
      pagination: result.pagination,
    });
  });

  getLowStockProducts = asyncHandler(async (req, res) => {
    const limit = parseInt(req.query.limit, 10) || 10;
    const products = await productService.getLowStockProducts(limit);

    res.status(200).json({
      status: 'success',
      data: products,
    });
  });
}

module.exports = new ProductController();
