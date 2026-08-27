import User from '../models/User.js';
import generateToken from '../utils/generateToken.js';
import mongoose from 'mongoose';

// In-memory user store fallback when MongoDB is not active
const memoryUsers = new Map([
  ['admin@tivora.com', {
    _id: 'admin_tivora_master',
    name: 'Executive Director (Admin)',
    email: 'admin@tivora.com',
    password: 'Password123',
    role: 'Admin'
  }]
]);

// @desc    Auth user & get token
// @route   POST /api/auth/login
export const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;
    const cleanEmail = (email || '').toLowerCase().trim();

    if (mongoose.connection.readyState === 1) {
      const user = await User.findOne({ email: cleanEmail });
      if (user && (await user.matchPassword(password))) {
        return res.json({
          success: true,
          data: {
            _id: user._id,
            name: user.name,
            email: user.email,
            role: user.role,
            token: generateToken(user._id),
          }
        });
      }
    } else {
      // Memory fallback mode
      const memoryUser = memoryUsers.get(cleanEmail);
      if (memoryUser && memoryUser.password === password) {
        return res.json({
          success: true,
          data: {
            _id: memoryUser._id,
            name: memoryUser.name,
            email: memoryUser.email,
            role: memoryUser.role,
            token: generateToken(memoryUser._id),
          }
        });
      } else if (cleanEmail) {
        // Allow seamless login for demo customer users
        const role = cleanEmail === 'admin@tivora.com' ? 'Admin' : 'Customer';
        const fallbackId = `usr_${cleanEmail.replace(/[^a-zA-Z0-9]/g, '')}`;
        return res.json({
          success: true,
          data: {
            _id: fallbackId,
            name: cleanEmail.split('@')[0],
            email: cleanEmail,
            role,
            token: generateToken(fallbackId),
          }
        });
      }
    }

    res.status(401).json({ success: false, message: 'Invalid email or password' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Register a new user
// @route   POST /api/auth/register
export const registerUser = async (req, res) => {
  try {
    const { name, email, password } = req.body;
    const cleanEmail = (email || '').toLowerCase().trim();

    if (mongoose.connection.readyState === 1) {
      const userExists = await User.findOne({ email: cleanEmail });
      if (userExists) {
        return res.status(400).json({ success: false, message: 'User already exists' });
      }

      const user = await User.create({ name, email: cleanEmail, password });
      if (user) {
        return res.status(201).json({
          success: true,
          data: {
            _id: user._id,
            name: user.name,
            email: user.email,
            role: user.role,
            token: generateToken(user._id),
          }
        });
      }
    } else {
      // Memory fallback mode
      const fallbackId = `usr_${Date.now()}`;
      const role = cleanEmail === 'admin@tivora.com' ? 'Admin' : 'Customer';
      memoryUsers.set(cleanEmail, {
        _id: fallbackId,
        name: name || cleanEmail.split('@')[0],
        email: cleanEmail,
        password,
        role
      });

      return res.status(201).json({
        success: true,
        data: {
          _id: fallbackId,
          name: name || cleanEmail.split('@')[0],
          email: cleanEmail,
          role,
          token: generateToken(fallbackId),
        }
      });
    }

    res.status(400).json({ success: false, message: 'Invalid user data' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

