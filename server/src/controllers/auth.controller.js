'use strict';

const asyncHandler = require('express-async-handler');
const { validationResult } = require('express-validator');
const User = require('../models/user.model');
const { generateToken, sendResponse } = require('../utils/helpers');

/**
 * @desc  Register a new user
 * @route POST /api/auth/register
 * @access Public
 */
const register = asyncHandler(async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    res.status(422);
    throw new Error(errors.array().map((e) => e.msg).join(', '));
  }

  const { name, email, password } = req.body;

  const existingUser = await User.findOne({ email });
  if (existingUser) {
    res.status(409);
    throw new Error('An account with this email already exists');
  }

  const user = await User.create({ name, email, password });
  const token = generateToken(user._id);

  sendResponse(res, 201, { user, token }, 'Account created successfully');
});

/**
 * @desc  Login user
 * @route POST /api/auth/login
 * @access Public
 */
const login = asyncHandler(async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    res.status(422);
    throw new Error(errors.array().map((e) => e.msg).join(', '));
  }

  const { email, password } = req.body;

  const user = await User.findOne({ email }).select('+password');
  if (!user || !(await user.comparePassword(password))) {
    res.status(401);
    throw new Error('Invalid email or password');
  }

  const token = generateToken(user._id);
  const userObj = user.toJSON();

  sendResponse(res, 200, { user: userObj, token }, 'Login successful');
});

/**
 * @desc  Get authenticated user profile
 * @route GET /api/auth/me
 * @access Private
 */
const getMe = asyncHandler(async (req, res) => {
  sendResponse(res, 200, { user: req.user });
});

/**
 * @desc  Update user profile (name, avatar color)
 * @route PATCH /api/auth/me
 * @access Private
 */
const updateMe = asyncHandler(async (req, res) => {
  const { name, color } = req.body;
  const updates = {};
  if (name) updates.name = name;
  if (color) updates.color = color;

  const user = await User.findByIdAndUpdate(req.user._id, updates, {
    new: true,
    runValidators: true,
  });

  sendResponse(res, 200, { user }, 'Profile updated');
});

module.exports = { register, login, getMe, updateMe };
