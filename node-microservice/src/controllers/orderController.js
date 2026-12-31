const orderService = require('../services/orderService');
const { asyncHandler, NotFoundError } = require('../middleware/errorHandler');

class OrderController {
  createOrder = asyncHandler(async (req, res) => {
    const order = await orderService.createOrder(req.user.userId, req.body);

    res.status(201).json({
      status: 'success',
      message: 'Order created successfully',
      data: order,
    });
  });

  getOrderById = asyncHandler(async (req, res) => {
    const { id } = req.params;
    const order = await orderService.getOrderById(id);
    const isAdmin = req.user.role === 'admin';
    const orderUserId = order?.userId?._id || order?.userId;
    const isOwner = orderUserId && orderUserId.toString() === req.user.userId.toString();
    if (!isAdmin && !isOwner) {
      throw new NotFoundError('Order not found');
    }

    res.status(200).json({
      status: 'success',
      data: order,
    });
  });

  getUserOrders = asyncHandler(async (req, res) => {
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 10;

    const result = await orderService.getUserOrders(req.user.userId, page, limit);

    res.status(200).json({
      status: 'success',
      data: result.data,
      pagination: result.pagination,
    });
  });

  updateOrderStatus = asyncHandler(async (req, res) => {
    const { id } = req.params;
    const { status } = req.body;

    const order = await orderService.updateOrderStatus(id, status);

    res.status(200).json({
      status: 'success',
      message: 'Order status updated successfully',
      data: order,
    });
  });

  cancelOrder = asyncHandler(async (req, res) => {
    const { id } = req.params;
    const existingOrder = await orderService.getOrderById(id);
    const isAdmin = req.user.role === 'admin';
    const orderUserId = existingOrder?.userId?._id || existingOrder?.userId;
    const isOwner = orderUserId && orderUserId.toString() === req.user.userId.toString();
    if (!isAdmin && !isOwner) {
      throw new NotFoundError('Order not found');
    }

    const order = await orderService.cancelOrder(id);

    res.status(200).json({
      status: 'success',
      message: 'Order cancelled successfully',
      data: order,
    });
  });

  getAllOrders = asyncHandler(async (req, res) => {
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 10;
    const { status } = req.query;

    const filters = { page, limit, status };
    const result = await orderService.getAllOrders(filters);

    res.status(200).json({
      status: 'success',
      data: result.data,
      pagination: result.pagination,
    });
  });

  getOrderStats = asyncHandler(async (req, res) => {
    const startDate = new Date(req.query.startDate || new Date().setDate(new Date().getDate() - 30));
    const endDate = new Date(req.query.endDate || Date.now());

    const stats = await orderService.getOrderStats(startDate, endDate);

    res.status(200).json({
      status: 'success',
      data: stats,
    });
  });
}

module.exports = new OrderController();
