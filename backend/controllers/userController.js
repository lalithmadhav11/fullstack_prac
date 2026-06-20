const User = require('../models/User');

// @desc   Register a new user
// @route  POST /api/users
// @access Public
const createUser = async (req, res, next) => {
  try {
    const { name, email, phone, address } = req.body;

    if (!name || !email || !phone || !address) {
      res.status(400);
      throw new Error('All fields are required: name, email, phone, address');
    }

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      res.status(400);
      throw new Error('A user with this email already exists');
    }

    const newUser = await User.create({ name, email, phone, address });
    res.status(201).json(newUser);
  } catch (error) {
    next(error);
  }
};

// @desc   Fetch all users
// @route  GET /api/users
// @access Public
const getUsers = async (req, res, next) => {
  try {
    const users = await User.find({}).select('_id name email phone address');
    res.json(users);
  } catch (error) {
    next(error);
  }
};

// @desc   Fetch a single user by ID
// @route  GET /api/users/:id
// @access Public
const getUserById = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id).select('_id name email phone address');
    if (!user) {
      res.status(404);
      throw new Error('User not found');
    }
    res.json(user);
  } catch (error) {
    next(error);
  }
};

// @desc   Update user details
// @route  PUT /api/users/:id
// @access Public
const updateUser = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      res.status(404);
      throw new Error('User not found');
    }

    if (req.body.name !== undefined) user.name = req.body.name;
    if (req.body.email !== undefined) user.email = req.body.email;
    if (req.body.phone !== undefined) user.phone = req.body.phone;
    if (req.body.address !== undefined) user.address = req.body.address;

    const saved = await user.save();
    res.json({
      _id: saved._id,
      name: saved.name,
      email: saved.email,
      phone: saved.phone,
      address: saved.address,
    });
  } catch (error) {
    next(error);
  }
};

// @desc   Remove a user
// @route  DELETE /api/users/:id
// @access Public
const deleteUser = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      res.status(404);
      throw new Error('User not found');
    }

    await User.findByIdAndDelete(req.params.id);
    res.json({ message: 'User removed successfully' });
  } catch (error) {
    next(error);
  }
};

module.exports = { createUser, getUsers, getUserById, updateUser, deleteUser };
