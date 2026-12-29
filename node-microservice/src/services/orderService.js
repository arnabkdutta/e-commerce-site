const Order = require('../models/Order');
const Product = require('../models/Product');
const { NotFoundError, ValidationError } = require('../middleware/errorHandler');

class OrderService {
  async createOrder(userId, orderData) {
    const { items, shippingAddress, paymentMethod } = orderData;
    console.log('orderData', orderData);
    

    const orderItems = [];
    let subtotal = 0;

    for (const item of items) {
      const product = await Product.findById(item.productId);
      if (!product) {
        throw new NotFoundError(`Product ${item.productId} not found`);
      }

      if (product.inventory.quantity < item.quantity) {
        throw new ValidationError('Insufficient stock', {
          [product._id]: `Only ${product.inventory.quantity} items available`,
        });
      }

      const itemSubtotal = product.price * item.quantity;
      orderItems.push({
        productId: product._id,
        productName: product.name,
        quantity: item.quantity,
        price: product.price,
        subtotal: itemSubtotal,
      });

      subtotal += itemSubtotal;
    }

    const tax = subtotal * 0.1;
    const shipping = subtotal > 100 ? 0 : 10;
    const total = subtotal + tax + shipping;

    const order = new Order({
      userId,
      items: orderItems,
      shippingAddress,
      paymentMethod,
      paymentStatus: 'pending',
      status: 'pending',
      pricing: {
        subtotal,
        tax,
        shipping,
        discount: 0,
        total,
      },
    });

    // Inventory will be deducted AFTER payment is confirmed
    // Don't deduct inventory here, only after successful payment in paymentController

    await order.save();
    return order;
  }

  async getOrderById(id) {
    const order = await Order.findById(id).populate('items.productId').populate('userId', 'email firstName lastName');
    if (!order) {
      throw new NotFoundError('Order not found');
    }
    return order;
  }

  async getUserOrders(userId, page, limit) {
    const skip = (page - 1) * limit;

    const orders = await Order.find({ userId })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const total = await Order.countDocuments({ userId });

    return {
      data: orders,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    };
  }

  async updateOrderStatus(id, status) {
    const order = await Order.findById(id);
    if (!order) {
      throw new NotFoundError('Order not found');
    }

    if (!['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled'].includes(status)) {
      throw new ValidationError('Invalid status', { status: 'Status not allowed' });
    }

    if (status === 'delivered') {
      order.deliveredAt = new Date();
    }

    if (status === 'cancelled' && !order.canBeCancelled()) {
      throw new ValidationError('Cannot cancel order', { status: 'Order cannot be cancelled in current status' });
    }

    if (status === 'cancelled') {
      order.cancelledAt = new Date();
      for (const item of order.items) {
        await Product.findByIdAndUpdate(item.productId, {
          $inc: { 'inventory.quantity': item.quantity },
        });
      }
    }

    order.status = status;
    await order.save();
    return order;
  }

  async cancelOrder(id) {
    const order = await Order.findById(id);
    if (!order) {
      throw new NotFoundError('Order not found');
    }

    if (!order.canBeCancelled()) {
      throw new ValidationError('Cannot cancel order', { status: 'Order cannot be cancelled in current status' });
    }

    order.status = 'cancelled';
    order.cancelledAt = new Date();

    for (const item of order.items) {
      await Product.findByIdAndUpdate(item.productId, {
        $inc: { 'inventory.quantity': item.quantity },
      });
    }

    await order.save();
    return order;
  }

  async getOrderStats(startDate, endDate) {
    const stats = await Order.aggregate([
      {
        $match: {
          createdAt: {
            $gte: startDate,
            $lte: endDate,
          },
        },
      },
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 },
          totalRevenue: { $sum: '$pricing.total' },
        },
      },
    ]);

    return stats;
  }

  async getAllOrders(filters) {
    const { page, limit, status, sortBy = 'createdAt', sortOrder = 'desc' } = filters;
    const skip = (page - 1) * limit;

    const query = {};
    if (status) {
      query.status = status;
    }

    const sortOptions = { [sortBy]: sortOrder === 'asc' ? 1 : -1 };

    const orders = await Order.find(query)
      .sort(sortOptions)
      .skip(skip)
      .limit(limit)
      .populate('userId', 'email firstName lastName');

    const total = await Order.countDocuments(query);

    return {
      data: orders,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    };
  }
}

module.exports = new OrderService();
