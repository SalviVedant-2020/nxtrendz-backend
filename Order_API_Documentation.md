# Order Management API Documentation

This document describes the Order Management API endpoints for the NXT Trendz e-commerce platform.

## Base URL
```
http://localhost:4000/api/v1/orders
```

## Authentication
All endpoints require authentication. Include the JWT token in the Authorization header:
```
Authorization: Bearer <your-jwt-token>
```

## Endpoints

### 1. Get All Orders
**GET** `/orders`

Retrieves all orders with filtering, search, and pagination capabilities.

#### Query Parameters
- `page` (optional): Page number (default: 1)
- `limit` (optional): Number of orders per page (default: 50, max: 100)
- `paymentStatus` (optional): Filter by payment status
- `deliveryStatus` (optional): Filter by delivery status
- `search` (optional): Search in order ID, username, or product title
- `startDate` (optional): Filter orders from this date (YYYY-MM-DD)
- `endDate` (optional): Filter orders until this date (YYYY-MM-DD)
- `sortBy` (optional): Sort field (default: createdAt)
- `sortOrder` (optional): Sort order - 'asc' or 'desc' (default: desc)

#### Example Request
```
GET /api/v1/orders?page=1&limit=20&paymentStatus=completed&deliveryStatus=delivered&search=laptop&startDate=2024-01-01&endDate=2024-12-31&sortBy=totalPrice&sortOrder=desc
```

#### Response
```json
{
  "success": true,
  "data": {
    "orders": [
      {
        "_id": "order_id",
        "user": {
          "_id": "user_id",
          "username": "john_doe",
          "email": "john@example.com",
          "image": "https://api.dicebear.com/5.x/initials/svg?seed=john_doe"
        },
        "product": {
          "_id": "product_id",
          "title": "Laptop Pro",
          "image_url": "https://example.com/laptop.jpg",
          "price": 999.99,
          "brand": "TechBrand"
        },
        "quantity": 2,
        "totalPrice": 1999.98,
        "paymentStatus": "completed",
        "deliveryStatus": "delivered",
        "createdAt": "2024-01-15T10:30:00.000Z",
        "updatedAt": "2024-01-15T10:30:00.000Z"
      }
    ],
    "pagination": {
      "currentPage": 1,
      "totalPages": 5,
      "totalOrders": 100,
      "hasNextPage": true,
      "hasPrevPage": false,
      "limit": 20
    }
  }
}
```

### 2. Get Order Statistics
**GET** `/orders/stats`

Retrieves order statistics and analytics.

#### Query Parameters
- `startDate` (optional): Start date for statistics (YYYY-MM-DD)
- `endDate` (optional): End date for statistics (YYYY-MM-DD)

#### Example Request
```
GET /api/v1/orders/stats?startDate=2024-01-01&endDate=2024-12-31
```

#### Response
```json
{
  "success": true,
  "data": {
    "totalOrders": 150,
    "totalRevenue": 45000.50,
    "pendingDeliveries": 25,
    "recentOrders": 15,
    "paymentStatusStats": [
      { "_id": "completed", "count": 120 },
      { "_id": "pending", "count": 20 },
      { "_id": "failed", "count": 10 }
    ],
    "deliveryStatusStats": [
      { "_id": "delivered", "count": 100 },
      { "_id": "in_transit", "count": 30 },
      { "_id": "not_dispatched", "count": 20 }
    ]
  }
}
```

### 3. Get Order by ID
**GET** `/orders/:orderId`

Retrieves a specific order by its ID.

#### Example Request
```
GET /api/v1/orders/507f1f77bcf86cd799439011
```

#### Response
```json
{
  "success": true,
  "data": {
    "_id": "507f1f77bcf86cd799439011",
    "user": {
      "_id": "user_id",
      "username": "john_doe",
      "email": "john@example.com",
      "image": "https://api.dicebear.com/5.x/initials/svg?seed=john_doe"
    },
    "product": {
      "_id": "product_id",
      "title": "Laptop Pro",
      "image_url": "https://example.com/laptop.jpg",
      "price": 999.99,
      "brand": "TechBrand",
      "description": "High-performance laptop"
    },
    "quantity": 2,
    "totalPrice": 1999.98,
    "paymentStatus": "completed",
    "deliveryStatus": "delivered",
    "createdAt": "2024-01-15T10:30:00.000Z",
    "updatedAt": "2024-01-15T10:30:00.000Z"
  }
}
```

### 4. Get Orders by User
**GET** `/orders/user/:userId`

Retrieves all orders for a specific user.

#### Query Parameters
- `page` (optional): Page number (default: 1)
- `limit` (optional): Number of orders per page (default: 20)

#### Example Request
```
GET /api/v1/orders/user/507f1f77bcf86cd799439011?page=1&limit=10
```

#### Response
```json
{
  "success": true,
  "data": {
    "orders": [
      {
        "_id": "order_id",
        "product": {
          "_id": "product_id",
          "title": "Laptop Pro",
          "image_url": "https://example.com/laptop.jpg",
          "price": 999.99,
          "brand": "TechBrand"
        },
        "quantity": 2,
        "totalPrice": 1999.98,
        "paymentStatus": "completed",
        "deliveryStatus": "delivered",
        "createdAt": "2024-01-15T10:30:00.000Z"
      }
    ],
    "pagination": {
      "currentPage": 1,
      "totalPages": 3,
      "totalOrders": 25,
      "limit": 10
    }
  }
}
```

### 5. Create Order
**POST** `/orders`

Creates a new order.

#### Request Body
```json
{
  "userId": "507f1f77bcf86cd799439011",
  "productId": "507f1f77bcf86cd799439012",
  "quantity": 2,
  "totalPrice": 1999.98
}
```

#### Response
```json
{
  "success": true,
  "message": "Order created successfully",
  "data": {
    "_id": "new_order_id",
    "user": {
      "_id": "user_id",
      "username": "john_doe",
      "email": "john@example.com",
      "image": "https://api.dicebear.com/5.x/initials/svg?seed=john_doe"
    },
    "product": {
      "_id": "product_id",
      "title": "Laptop Pro",
      "image_url": "https://example.com/laptop.jpg",
      "price": 999.99,
      "brand": "TechBrand"
    },
    "quantity": 2,
    "totalPrice": 1999.98,
    "paymentStatus": "pending",
    "deliveryStatus": "not_dispatched",
    "createdAt": "2024-01-15T10:30:00.000Z",
    "updatedAt": "2024-01-15T10:30:00.000Z"
  }
}
```

### 6. Update Delivery Status
**PATCH** `/orders/:orderId/delivery-status`

Updates the delivery status of an order.

#### Request Body
```json
{
  "deliveryStatus": "delivered"
}
```

#### Valid Delivery Statuses
- `not_dispatched`
- `dispatched`
- `in_transit`
- `out_for_delivery`
- `delivered`
- `delivery_failed`
- `returned`

#### Example Request
```
PATCH /api/v1/orders/507f1f77bcf86cd799439011/delivery-status
Content-Type: application/json

{
  "deliveryStatus": "delivered"
}
```

#### Response
```json
{
  "success": true,
  "message": "Delivery status updated successfully",
  "data": {
    "_id": "507f1f77bcf86cd799439011",
    "deliveryStatus": "delivered",
    "updatedAt": "2024-01-15T11:00:00.000Z"
  }
}
```

### 7. Update Payment Status
**PATCH** `/orders/:orderId/payment-status`

Updates the payment status of an order.

#### Request Body
```json
{
  "paymentStatus": "completed"
}
```

#### Valid Payment Statuses
- `pending`
- `processing`
- `completed`
- `failed`
- `cancelled`
- `refunded`
- `partially_refunded`

#### Example Request
```
PATCH /api/v1/orders/507f1f77bcf86cd799439011/payment-status
Content-Type: application/json

{
  "paymentStatus": "completed"
}
```

#### Response
```json
{
  "success": true,
  "message": "Payment status updated successfully",
  "data": {
    "_id": "507f1f77bcf86cd799439011",
    "paymentStatus": "completed",
    "updatedAt": "2024-01-15T11:00:00.000Z"
  }
}
```

### 8. Update Order
**PUT** `/orders/:orderId`

Updates order details.

#### Request Body
```json
{
  "quantity": 3,
  "totalPrice": 2999.97,
  "paymentStatus": "completed",
  "deliveryStatus": "dispatched"
}
```

#### Example Request
```
PUT /api/v1/orders/507f1f77bcf86cd799439011
Content-Type: application/json

{
  "quantity": 3,
  "totalPrice": 2999.97
}
```

#### Response
```json
{
  "success": true,
  "message": "Order updated successfully",
  "data": {
    "_id": "507f1f77bcf86cd799439011",
    "quantity": 3,
    "totalPrice": 2999.97,
    "updatedAt": "2024-01-15T11:00:00.000Z"
  }
}
```

### 9. Delete Order
**DELETE** `/orders/:orderId`

Deletes an order.

#### Example Request
```
DELETE /api/v1/orders/507f1f77bcf86cd799439011
```

#### Response
```json
{
  "success": true,
  "message": "Order deleted successfully"
}
```

### 10. Bulk Update Status
**PATCH** `/orders/bulk-update`

Updates multiple orders' statuses at once.

#### Request Body
```json
{
  "orderIds": ["507f1f77bcf86cd799439011", "507f1f77bcf86cd799439012"],
  "deliveryStatus": "dispatched",
  "paymentStatus": "completed"
}
```

#### Example Request
```
PATCH /api/v1/orders/bulk-update
Content-Type: application/json

{
  "orderIds": ["507f1f77bcf86cd799439011", "507f1f77bcf86cd799439012"],
  "deliveryStatus": "dispatched"
}
```

#### Response
```json
{
  "success": true,
  "message": "Successfully updated 2 orders",
  "data": {
    "modifiedCount": 2,
    "totalRequested": 2
  }
}
```

## Error Responses

### 400 Bad Request
```json
{
  "success": false,
  "error_msg": "Missing required fields: userId, productId, quantity, totalPrice"
}
```

### 404 Not Found
```json
{
  "success": false,
  "error_msg": "Order not found"
}
```

### 500 Internal Server Error
```json
{
  "success": false,
  "error_msg": "Failed to fetch orders"
}
```

## Status Codes

| Status Code | Description |
|-------------|-------------|
| 200 | Success |
| 201 | Created |
| 400 | Bad Request |
| 404 | Not Found |
| 500 | Internal Server Error |

## Data Models

### Order Schema
```javascript
{
  user: ObjectId (ref: 'User'),
  product: ObjectId (ref: 'Product'),
  quantity: Number (min: 1),
  totalPrice: Number,
  paymentStatus: String (enum),
  deliveryStatus: String (enum),
  createdAt: Date,
  updatedAt: Date
}
```

### Payment Status Enum
- `pending`
- `processing`
- `completed`
- `failed`
- `cancelled`
- `refunded`
- `partially_refunded`

### Delivery Status Enum
- `not_dispatched`
- `dispatched`
- `in_transit`
- `out_for_delivery`
- `delivered`
- `delivery_failed`
- `returned` 