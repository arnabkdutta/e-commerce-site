const Product = require('../models/Product');
const { NotFoundError, ValidationError } = require('../middleware/errorHandler');

class ProductService {
  async getAllProducts(filters) {
    const { page, limit, category, minPrice, maxPrice, search, sortBy = 'createdAt', sortOrder = 'desc' } = filters;

    const query = { isActive: true };

    if (category) {
      query.category = category;
    }

    if (minPrice !== undefined || maxPrice !== undefined) {
      query.price = {};
      if (minPrice !== undefined) query.price.$gte = minPrice;
      if (maxPrice !== undefined) query.price.$lte = maxPrice;
    }

    if (search) {
      query.$text = { $search: search };
    }

    const skip = (page - 1) * limit;
    const sortOptions = { [sortBy]: sortOrder === 'asc' ? 1 : -1 };

    const products = await Product.find(query)
      .sort(sortOptions)
      .skip(skip)
      .limit(limit);

    const total = await Product.countDocuments(query);

    return {
      data: products,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    };
  }

  async getProductById(id) {
    const product = await Product.findById(id);
    if (!product) {
      throw new NotFoundError('Product not found');
    }
    return product;
  }

  async createProduct(productData) {
    const existingSku = await Product.findOne({ 'inventory.sku': productData.inventory.sku });
    if (existingSku) {
      throw new ValidationError('SKU already exists', { sku: 'This SKU is already in use' });
    }

    const product = new Product(productData);
    await product.save();
    return product;
  }

  async updateProduct(id, updateData) {
    const allowedFields = ['name', 'description', 'category', 'price', 'cost', 'inventory', 'isActive', 'tags', 'images'];
    const updates = {};

    allowedFields.forEach((field) => {
      if (updateData[field] !== undefined) {
        updates[field] = updateData[field];
      }
    });

    const product = await Product.findByIdAndUpdate(id, updates, { new: true, runValidators: true });
    if (!product) {
      throw new NotFoundError('Product not found');
    }
    return product;
  }

  async deleteProduct(id) {
    const product = await Product.findByIdAndUpdate(id, { isActive: false }, { new: true });
    if (!product) {
      throw new NotFoundError('Product not found');
    }
    return product;
  }

  async getProductsByCategory(category, page, limit) {
    const skip = (page - 1) * limit;

    const products = await Product.find({ category, isActive: true })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const total = await Product.countDocuments({ category, isActive: true });

    return {
      data: products,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    };
  }

  async getLowStockProducts(limit = 10) {
    const products = await Product.find({
      $expr: { $lte: ['$inventory.quantity', '$inventory.reorderLevel'] },
      isActive: true,
    })
      .sort({ 'inventory.quantity': 1 })
      .limit(limit);

    return products;
  }

  async updateProductRating(id, rating) {
    const product = await Product.findById(id);
    if (!product) {
      throw new NotFoundError('Product not found');
    }

    const currentTotal = product.rating.average * product.rating.count;
    product.rating.count += 1;
    product.rating.average = (currentTotal + rating) / product.rating.count;

    await product.save();
    return product;
  }
}

module.exports = new ProductService();
