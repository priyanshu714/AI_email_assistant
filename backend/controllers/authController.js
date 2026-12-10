import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import { AppError } from '../middleware/errorMiddleware.js';
import { validateRequiredString } from '../utils/validation.js';

const signToken = (userId) => {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new AppError('Server configuration error: JWT_SECRET is not set.', 500);
  }
  return jwt.sign({ id: userId }, secret, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });
};

const formatUserResponse = (user, token) => ({
  success: true,
  token,
  user: {
    id: user._id,
    name: user.name,
    email: user.email,
  },
});

export const register = async (req, res, next) => {
  try {
    const name = validateRequiredString(req.body.name, 'Name', 2, 80);
    const email = validateRequiredString(req.body.email, 'Email', 5, 120).toLowerCase();
    const password = validateRequiredString(req.body.password, 'Password', 6, 128);

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      throw new AppError('An account with this email already exists.', 409);
    }

    const user = await User.create({ name, email, password });
    const token = signToken(user._id);

    res.status(201).json(formatUserResponse(user, token));
  } catch (err) {
    next(err);
  }
};

export const login = async (req, res, next) => {
  try {
    const email = validateRequiredString(req.body.email, 'Email', 5, 120).toLowerCase();
    const password = validateRequiredString(req.body.password, 'Password', 1, 128);

    const user = await User.findOne({ email }).select('+password');
    if (!user || !(await user.comparePassword(password))) {
      throw new AppError('Invalid email or password.', 401);
    }

    const token = signToken(user._id);
    res.status(200).json(formatUserResponse(user, token));
  } catch (err) {
    next(err);
  }
};

export const getMe = async (req, res, next) => {
  try {
    res.status(200).json({
      success: true,
      user: {
        id: req.user._id,
        name: req.user.name,
        email: req.user.email,
      },
    });
  } catch (err) {
    next(err);
  }
};
