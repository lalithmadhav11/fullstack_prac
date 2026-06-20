const Product = require('../models/Product');

// @desc   Add a new product
// @route  POST /api/products
// @access Public
const createProduct = async (req, res, next) => {
  try {
    const { name, description, price, quantity, category } = req.body;

    if (!name || !description || price === undefined || quantity === undefined || !category) {
      res.status(400);
      throw new Error('All fields are required: name, description, price, quantity, category');
    }

    const newProduct = await Product.create({ name, description, price, quantity, category });
    res.status(201).json(newProduct);
  } catch (error) {
    next(error);
  }
};

// @desc   Fetch all products
// @route  GET /api/products
// @access Public
const getProducts = async (req, res, next) => {
  try {
    const products = await Product.find({}).select('_id name description price quantity category');
    res.json(products);
  } catch (error) {
    next(error);
  }
};

// @desc   Fetch a single product by ID
// @route  GET /api/products/:id
// @access Public
const getProductById = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id).select(
      '_id name description price quantity category'
    );
    if (!product) {
      res.status(404);
      throw new Error('Product not found');
    }
    res.json(product);
  } catch (error) {
    next(error);
  }
};

// @desc   Update a product
// @route  PUT /api/products/:id
// @access Public
const updateProduct = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      res.status(404);
      throw new Error('Product not found');
    }

    if (req.body.name !== undefined) product.name = req.body.name;
    if (req.body.description !== undefined) product.description = req.body.description;
    if (req.body.price !== undefined) product.price = req.body.price;
    if (req.body.quantity !== undefined) product.quantity = req.body.quantity;
    if (req.body.category !== undefined) product.category = req.body.category;

    const saved = await product.save();
    res.json({
      _id: saved._id,
      name: saved.name,
      description: saved.description,
      price: saved.price,
      quantity: saved.quantity,
      category: saved.category,
    });
  } catch (error) {
    next(error);
  }
};

// @desc   Remove a product
// @route  DELETE /api/products/:id
// @access Public
const deleteProduct = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      res.status(404);
      throw new Error('Product not found');
    }

    await Product.findByIdAndDelete(req.params.id);
    res.json({ message: 'Product removed successfully' });
  } catch (error) {
    next(error);
  }
};

module.exports = { createProduct, getProducts, getProductById, updateProduct, deleteProduct };
