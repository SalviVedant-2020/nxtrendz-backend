const express = require('express');
const router = express.Router();
const orderController = require('../controllers/Order');
const {auth}=require("../middleware/auth")
// Get all orders with filtering, search, and pagination
// GET /orders?page=1&limit=50&paymentStatus=completed&deliveryStatus=delivered&search=keyword&startDate=2024-01-01&endDate=2024-12-31&sortBy=createdAt&sortOrder=desc
router.get('/', orderController.getAllOrders);

// Get order statistics
// GET /orders/stats?startDate=2024-01-01&endDate=2024-12-31
router.get('/stats', orderController.getOrderStats);

// Get a single order by ID
// GET /orders/:orderId
router.get('/:orderId', orderController.getOrderById);

// Get orders by user ID
// GET /orders/user/:userId?page=1&limit=20
router.get('/user/:userId', orderController.getOrdersByUser);

// Create a new order
// POST /orders
// Body: { userId, productId, quantity, totalPrice }
router.post('/', orderController.createOrder);

// Update order delivery status
// PATCH /orders/:orderId/delivery-status
// Body: { deliveryStatus }
router.patch('/:orderId/delivery-status', orderController.updateDeliveryStatus);

// Update order payment status
// PATCH /orders/:orderId/payment-status
// Body: { paymentStatus }
router.patch('/:orderId/payment-status', orderController.updatePaymentStatus);

// Update order details
// PUT /orders/:orderId
// Body: { quantity?, totalPrice?, paymentStatus?, deliveryStatus? }
router.put('/:orderId', orderController.updateOrder);

// Delete an order
// DELETE /orders/:orderId
router.delete('/:orderId', orderController.deleteOrder);

// Bulk update order statuses
// PATCH /orders/bulk-update
// Body: { orderIds: [], deliveryStatus?, paymentStatus? }
router.patch('/bulk-update', orderController.bulkUpdateStatus);

module.exports = router;
