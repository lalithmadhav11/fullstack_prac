const Order = require('../models/Order');

// @desc   Place a new order
// @route  POST /api/orders
// @access Public
const createOrder = async (req, res, next) => {
  try {
    const { userId, products, totalAmount, status } = req.body;

    if (!userId || !products || products.length === 0 || totalAmount === undefined) {
      res.status(400);
      throw new Error('userId, products, and totalAmount are required');
    }

    const order = new Order({
      userId,
      products,
      totalAmount,
      status: status || 'pending',
    });

    const savedOrder = await order.save();
    await savedOrder.populate('userId', 'name');
    await savedOrder.populate('products.productId', 'name');

    res.status(201).json(savedOrder);
  } catch (error) {
    next(error);
  }
};

// @desc   Fetch all orders
// @route  GET /api/orders
// @access Public
const getOrders = async (req, res, next) => {
  try {
    const orders = await Order.find({})
      .populate('userId', 'name')
      .populate('products.productId', 'name');
    res.json(orders);
  } catch (error) {
    next(error);
  }
};

// @desc   Fetch a single order by ID
// @route  GET /api/orders/:id
// @access Public
const getOrderById = async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id)
      .populate('userId', 'name')
      .populate('products.productId', 'name');

    if (!order) {
      res.status(404);
      throw new Error('Order not found');
    }

    res.json(order);
  } catch (error) {
    next(error);
  }
};

// @desc   Update an order
// @route  PUT /api/orders/:id
// @access Public
const updateOrder = async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) {
      res.status(404);
      throw new Error('Order not found');
    }

    if (req.body.status !== undefined) order.status = req.body.status;
    if (req.body.totalAmount !== undefined) order.totalAmount = req.body.totalAmount;
    if (req.body.products !== undefined) order.products = req.body.products;

    const saved = await order.save();
    res.json({ _id: saved._id, status: saved.status });
  } catch (error) {
    next(error);
  }
};

// @desc   Remove an order
// @route  DELETE /api/orders/:id
// @access Public
const deleteOrder = async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) {
      res.status(404);
      throw new Error('Order not found');
    }

    await Order.findByIdAndDelete(req.params.id);
    res.json({ message: 'Order removed successfully' });
  } catch (error) {
    next(error);
  }
};

module.exports = { createOrder, getOrders, getOrderById, updateOrder, deleteOrder };
