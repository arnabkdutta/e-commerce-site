const User = require('../models/User');
const { generateToken, generateRefreshToken, verifyToken } = require('../middleware/auth');
const { AuthError, ValidationError } = require('../middleware/errorHandler');
const config = require('../config/environment');

class AuthService {
  async register(email, password, firstName, lastName) {
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      throw new ValidationError('User already exists', { email: 'Email is already registered' });
    }

    const user = new User({
      email,
      password,
      firstName,
      lastName,
    });

    await user.save();

    const payload = {
      userId: user._id,
      email: user.email,
      role: user.role,
    };

    const accessToken = generateToken(payload);
    const refreshToken = generateRefreshToken(payload);

    return {
      user: user.toJSON(),
      accessToken,
      refreshToken,
    };
  }

  async login(email, password) {
    const user = await User.findOne({ email });
    if (!user) {
      throw new AuthError('Invalid credentials');
    }

    if (!user.isActive) {
      throw new AuthError('Account is deactivated');
    }

    const isPasswordValid = await user.comparePassword(password);
    if (!isPasswordValid) {
      throw new AuthError('Invalid credentials');
    }

    const payload = {
      userId: user._id,
      email: user.email,
      role: user.role,
    };

    const accessToken = generateToken(payload);
    const refreshToken = generateRefreshToken(payload);

    return {
      user: user.toJSON(),
      accessToken,
      refreshToken,
    };
  }

  async refreshToken(refreshToken) {
    try {
      const decoded = verifyToken(refreshToken, config.jwt.refreshSecret);

      const user = await User.findById(decoded.userId);
      if (!user || !user.isActive) {
        throw new AuthError('Invalid refresh token');
      }

      const payload = {
        userId: user._id,
        email: user.email,
        role: user.role,
      };

      const newAccessToken = generateToken(payload);
      const newRefreshToken = generateRefreshToken(payload);

      return {
        accessToken: newAccessToken,
        refreshToken: newRefreshToken,
      };
    } catch (error) {
      throw new AuthError('Invalid or expired refresh token');
    }
  }

  async getUserProfile(userId) {
    const user = await User.findById(userId);
    if (!user) {
      throw new AuthError('User not found');
    }
    return user.toJSON();
  }

  async updateUserProfile(userId, updateData) {
    const allowedFields = ['firstName', 'lastName', 'phone', 'address'];
    const updates = {};

    allowedFields.forEach((field) => {
      if (updateData[field] !== undefined) {
        updates[field] = updateData[field];
      }
    });

    const user = await User.findByIdAndUpdate(userId, updates, { new: true });
    if (!user) {
      throw new AuthError('User not found');
    }
    return user.toJSON();
  }
}

module.exports = new AuthService();
