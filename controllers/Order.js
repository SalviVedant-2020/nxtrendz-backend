const Order = require('../models/Order');
const User = require('../models/User');
const Product = require('../models/Product');

/**
 * Get all orders with populated user and product details
 * Supports filtering, search, and pagination
 */
exports.getAllOrders = async (req, res) => {
  try {
    const {
      page = 1,
      limit = 50,
      paymentStatus,
      deliveryStatus,
      search,
      startDate,
      endDate,
      sortBy = 'createdAt',
      sortOrder = 'desc'
    } = req.query;

    // Build filter object
    const filter = {};

    // Payment status filter
    if (paymentStatus && paymentStatus !== 'all') {
      filter.paymentStatus = paymentStatus;
    }

    // Delivery status filter
    if (deliveryStatus && deliveryStatus !== 'all') {
      filter.deliveryStatus = deliveryStatus;
    }

    // Date range filter
    if (startDate || endDate) {
      filter.createdAt = {};
      if (startDate) {
        filter.createdAt.$gte = new Date(startDate);
      }
      if (endDate) {
        const endDateTime = new Date(endDate);
        endDateTime.setHours(23, 59, 59, 999);
        filter.createdAt.$lte = endDateTime;
      }
    }

    // Search filter
    if (search) {
      const searchRegex = { $regex: search, $options: 'i' };
      filter.$or = [
        { _id: searchRegex },
        { 'user.username': searchRegex },
        { 'product.title': searchRegex }
      ];
    }

    // Build sort object
    const sort = {};
    sort[sortBy] = sortOrder === 'desc' ? -1 : 1;

    // Calculate pagination
    const skip = (parseInt(page) - 1) * parseInt(limit);

    // Execute query with population
    const orders = await Order.find(filter)
      .populate('user', 'username email image')
      .populate('product', 'title image_url price brand')
      .sort(sort)
      .skip(skip)
      .limit(parseInt(limit))
      .lean();

    // Get total count for pagination
    const totalOrders = await Order.countDocuments(filter);

    // Calculate pagination info
    const totalPages = Math.ceil(totalOrders / parseInt(limit));
    const hasNextPage = page < totalPages;
    const hasPrevPage = page > 1;

    res.status(200).json({
      success: true,
      data: {
        orders,
        pagination: {
          currentPage: parseInt(page),
          totalPages,
          totalOrders,
          hasNextPage,
          hasPrevPage,
          limit: parseInt(limit)
        }
      }
    });

  } catch (error) {
    console.error('Error fetching orders:', error);
    res.status(500).json({
      success: false,
      error_msg: 'Failed to fetch orders'
    });
  }
};

/**
 * Get a single order by ID with populated details
 */
exports.getOrderById = async (req, res) => {
  try {
    const { orderId } = req.params;

    const order = await Order.findById(orderId)
      .populate('user', 'username email image')
      .populate('product', 'title image_url price brand description')
      .lean();

    if (!order) {
      return res.status(404).json({
        success: false,
        error_msg: 'Order not found'
      });
    }

    res.status(200).json({
      success: true,
      data: order
    });

  } catch (error) {
    console.error('Error fetching order:', error);
    res.status(500).json({
      success: false,
      error_msg: 'Failed to fetch order'
    });
  }
};

/**
 * Create a new order
 */
exports.createOrder = async (req, res) => {
  try {
    const { userId, productId, quantity, totalPrice } = req.body;

    // Validate required fields
    if (!userId || !productId || !quantity || !totalPrice) {
      return res.status(400).json({
        success: false,
        error_msg: 'Missing required fields: userId, productId, quantity, totalPrice'
      });
    }

    // Validate user exists
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        error_msg: 'User not found'
      });
    }

    // Validate product exists
    const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).json({
        success: false,
        error_msg: 'Product not found'
      });
    }

    // Validate quantity
    if (quantity < 1) {
      return res.status(400).json({
        success: false,
        error_msg: 'Quantity must be at least 1'
      });
    }

    // Create order
    const order = await Order.create({
      user: userId,
      product: productId,
      quantity,
      totalPrice,
      paymentStatus: 'pending',
      deliveryStatus: 'not_dispatched'
    });

    // Populate the created order
    const populatedOrder = await Order.findById(order._id)
      .populate('user', 'username email image')
      .populate('product', 'title image_url price brand')
      .lean();

    res.status(201).json({
      success: true,
      message: 'Order created successfully',
      data: populatedOrder
    });

  } catch (error) {
    console.error('Error creating order:', error);
    res.status(500).json({
      success: false,
      error_msg: 'Failed to create order'
    });
  }
};

/**
 * Update order delivery status
 */
exports.updateDeliveryStatus = async (req, res) => {
  try {
    const { orderId } = req.params;
    const { deliveryStatus } = req.body;

    // Validate delivery status
    const validStatuses = [
      'not_dispatched',
      'dispatched',
      'in_transit',
      'out_for_delivery',
      'delivered',
      'delivery_failed',
      'returned'
    ];

    if (!validStatuses.includes(deliveryStatus)) {
      return res.status(400).json({
        success: false,
        error_msg: 'Invalid delivery status'
      });
    }

    // Find and update order
    const order = await Order.findByIdAndUpdate(
      orderId,
      { deliveryStatus },
      { new: true, runValidators: true }
    ).populate('user', 'username email image')
     .populate('product', 'title image_url price brand')
     .lean();

    if (!order) {
      return res.status(404).json({
        success: false,
        error_msg: 'Order not found'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Delivery status updated successfully',
      data: order
    });

  } catch (error) {
    console.error('Error updating delivery status:', error);
    res.status(500).json({
      success: false,
      error_msg: 'Failed to update delivery status'
    });
  }
};

/**
 * Update order payment status
 */
exports.updatePaymentStatus = async (req, res) => {
  try {
    const { orderId } = req.params;
    const { paymentStatus } = req.body;

    // Validate payment status
    const validStatuses = [
      'pending',
      'processing',
      'completed',
      'failed',
      'cancelled',
      'refunded',
      'partially_refunded'
    ];

    if (!validStatuses.includes(paymentStatus)) {
      return res.status(400).json({
        success: false,
        error_msg: 'Invalid payment status'
      });
    }

    // Find and update order
    const order = await Order.findByIdAndUpdate(
      orderId,
      { paymentStatus },
      { new: true, runValidators: true }
    ).populate('user', 'username email image')
     .populate('product', 'title image_url price brand')
     .lean();

    if (!order) {
      return res.status(404).json({
        success: false,
        error_msg: 'Order not found'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Payment status updated successfully',
      data: order
    });

  } catch (error) {
    console.error('Error updating payment status:', error);
    res.status(500).json({
      success: false,
      error_msg: 'Failed to update payment status'
    });
  }
};

/**
 * Update order details
 */
exports.updateOrder = async (req, res) => {
  try {
    const { orderId } = req.params;
    const { quantity, totalPrice, paymentStatus, deliveryStatus } = req.body;

    // Build update object
    const updateData = {};
    if (quantity !== undefined) updateData.quantity = quantity;
    if (totalPrice !== undefined) updateData.totalPrice = totalPrice;
    if (paymentStatus !== undefined) updateData.paymentStatus = paymentStatus;
    if (deliveryStatus !== undefined) updateData.deliveryStatus = deliveryStatus;

    // Find and update order
    const order = await Order.findByIdAndUpdate(
      orderId,
      updateData,
      { new: true, runValidators: true }
    ).populate('user', 'username email image')
     .populate('product', 'title image_url price brand')
     .lean();

    if (!order) {
      return res.status(404).json({
        success: false,
        error_msg: 'Order not found'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Order updated successfully',
      data: order
    });

  } catch (error) {
    console.error('Error updating order:', error);
    res.status(500).json({
      success: false,
      error_msg: 'Failed to update order'
    });
  }
};

/**
 * Delete an order
 */
exports.deleteOrder = async (req, res) => {
  try {
    const { orderId } = req.params;

    const order = await Order.findByIdAndDelete(orderId);

    if (!order) {
      return res.status(404).json({
        success: false,
        error_msg: 'Order not found'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Order deleted successfully'
    });

  } catch (error) {
    console.error('Error deleting order:', error);
    res.status(500).json({
      success: false,
      error_msg: 'Failed to delete order'
    });
  }
};

/**
 * Get order statistics
 */
exports.getOrderStats = async (req, res) => {
  try {
    const { startDate, endDate } = req.query;

    // Build date filter
    const dateFilter = {};
    if (startDate || endDate) {
      dateFilter.createdAt = {};
      if (startDate) {
        dateFilter.createdAt.$gte = new Date(startDate);
      }
      if (endDate) {
        const endDateTime = new Date(endDate);
        endDateTime.setHours(23, 59, 59, 999);
        dateFilter.createdAt.$lte = endDateTime;
      }
    }

    // Get total orders
    const totalOrders = await Order.countDocuments(dateFilter);

    // Get total revenue
    const revenueResult = await Order.aggregate([
      { $match: dateFilter },
      { $group: { _id: null, total: { $sum: '$totalPrice' } } }
    ]);
    const totalRevenue = revenueResult.length > 0 ? revenueResult[0].total : 0;

    // Get orders by payment status
    const paymentStatusStats = await Order.aggregate([
      { $match: dateFilter },
      { $group: { _id: '$paymentStatus', count: { $sum: 1 } } }
    ]);

    // Get orders by delivery status
    const deliveryStatusStats = await Order.aggregate([
      { $match: dateFilter },
      { $group: { _id: '$deliveryStatus', count: { $sum: 1 } } }
    ]);

    // Get pending deliveries (not delivered and not returned)
    const pendingDeliveries = await Order.countDocuments({
      ...dateFilter,
      deliveryStatus: { $nin: ['delivered', 'returned'] }
    });

    // Get recent orders (last 7 days)
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    const recentOrders = await Order.countDocuments({
      ...dateFilter,
      createdAt: { $gte: sevenDaysAgo }
    });

    res.status(200).json({
      success: true,
      data: {
        totalOrders,
        totalRevenue,
        pendingDeliveries,
        recentOrders,
        paymentStatusStats,
        deliveryStatusStats
      }
    });

  } catch (error) {
    console.error('Error fetching order stats:', error);
    res.status(500).json({
      success: false,
      error_msg: 'Failed to fetch order statistics'
    });
  }
};

/**
 * Get orders by user ID
 */
exports.getOrdersByUser = async (req, res) => {
  try {
    const { userId } = req.params;
    const { page = 1, limit = 20 } = req.query;

    // Validate user exists
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        error_msg: 'User not found'
      });
    }

    // Calculate pagination
    const skip = (parseInt(page) - 1) * parseInt(limit);

    // Get orders
    const orders = await Order.find({ user: userId })
      .populate('product', 'title image_url price brand')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit))
      .lean();

    // Get total count
    const totalOrders = await Order.countDocuments({ user: userId });

    // Calculate pagination info
    const totalPages = Math.ceil(totalOrders / parseInt(limit));

    res.status(200).json({
      success: true,
      data: {
        orders,
        pagination: {
          currentPage: parseInt(page),
          totalPages,
          totalOrders,
          limit: parseInt(limit)
        }
      }
    });

  } catch (error) {
    console.error('Error fetching user orders:', error);
    res.status(500).json({
      success: false,
      error_msg: 'Failed to fetch user orders'
    });
  }
};

/**
 * Bulk update order statuses
 */
exports.bulkUpdateStatus = async (req, res) => {
  try {
    const { orderIds, deliveryStatus, paymentStatus } = req.body;

    if (!orderIds || !Array.isArray(orderIds) || orderIds.length === 0) {
      return res.status(400).json({
        success: false,
        error_msg: 'Order IDs array is required'
      });
    }

    // Build update object
    const updateData = {};
    if (deliveryStatus) updateData.deliveryStatus = deliveryStatus;
    if (paymentStatus) updateData.paymentStatus = paymentStatus;

    if (Object.keys(updateData).length === 0) {
      return res.status(400).json({
        success: false,
        error_msg: 'At least one status must be provided'
      });
    }

    // Update orders
    const result = await Order.updateMany(
      { _id: { $in: orderIds } },
      updateData
    );

    res.status(200).json({
      success: true,
      message: `Successfully updated ${result.modifiedCount} orders`,
      data: {
        modifiedCount: result.modifiedCount,
        totalRequested: orderIds.length
      }
    });

  } catch (error) {
    console.error('Error bulk updating orders:', error);
    res.status(500).json({
      success: false,
      error_msg: 'Failed to bulk update orders'
    });
  }
};
