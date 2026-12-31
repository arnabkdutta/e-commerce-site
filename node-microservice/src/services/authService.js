const User = require('../models/User');
const crypto = require('crypto');
const { OAuth2Client } = require('google-auth-library');
const { generateToken, generateRefreshToken, verifyToken } = require('../middleware/auth');
const { AuthError, ValidationError } = require('../middleware/errorHandler');
const config = require('../config/environment');
const googleClient = new OAuth2Client();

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

  async googleLogin(credential) {
    if (!config.google.clientId) {
      throw new AuthError('Google sign-in is not configured on the server');
    }

    let profile;
    try {
      const ticket = await googleClient.verifyIdToken({
        idToken: credential,
        audience: config.google.clientId,
      });
      profile = ticket.getPayload();
    } catch (error) {
      throw new AuthError('Google sign-in credential is invalid or expired');
    }

    if (!profile?.sub || !profile.email || profile.email_verified !== true) {
      throw new AuthError('Google did not provide a verified email address');
    }

    const email = profile.email.toLowerCase();
    let user = await User.findOne({ googleId: profile.sub });
    if (!user) {
      user = await User.findOne({ email });
      if (user) {
        if (user.googleId && user.googleId !== profile.sub) {
          throw new AuthError('This email is linked to a different Google account');
        }
        const googleIsAuthoritativeForEmail = email.endsWith('@gmail.com') || Boolean(profile.hd);
        if (!user.googleId && !googleIsAuthoritativeForEmail) {
          throw new AuthError('An account with this email already exists. Sign in with your email and password instead.');
        }
        user.googleId = profile.sub;
        await user.save();
      } else {
        const emailName = email.split('@')[0].replace(/[._-]+/g, ' ').trim();
        const [firstNameFallback, ...lastNameFallback] = emailName.split(/\s+/);
        user = new User({
          email,
          googleId: profile.sub,
          firstName: profile.given_name || firstNameFallback || 'ShopHub',
          lastName: profile.family_name || lastNameFallback.join(' ') || 'Shopper',
          password: crypto.randomBytes(32).toString('hex'),
        });
        await user.save();
      }
    }

    if (!user.isActive) {
      throw new AuthError('Account is deactivated');
    }

    const payload = {
      userId: user._id,
      email: user.email,
      role: user.role,
    };
    return {
      user: user.toJSON(),
      accessToken: generateToken(payload),
      refreshToken: generateRefreshToken(payload),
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
