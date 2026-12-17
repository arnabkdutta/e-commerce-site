const jwt = require('jsonwebtoken');
const { AuthError } = require('./errorHandler');
const config = require('../config/environment');

const verifyToken = (token, secret) => {
  try {
    return jwt.verify(token, secret);
  } catch (error) {
    throw new AuthError('Invalid or expired token');
  }
};

const authenticate = (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new AuthError('No token provided');
    }

    const token = authHeader.slice(7);
    const decoded = verifyToken(token, config.jwt.secret);

    req.user = decoded;
    next();
  } catch (error) {
    next(error);
  }
};

const authorize = (roles = []) => {
  return (req, res, next) => {
    if (!req.user) {
      return next(new AuthError('User not authenticated'));
    }

    if (roles.length && !roles.includes(req.user.role)) {
      return next(new AuthError('Insufficient permissions'));
    }

    next();
  };
};

const generateToken = (payload, expiresIn = config.jwt.expiry) => {
  return jwt.sign(payload, config.jwt.secret, { expiresIn });
};

const generateRefreshToken = (payload, expiresIn = config.jwt.refreshExpiry) => {
  return jwt.sign(payload, config.jwt.refreshSecret, { expiresIn });
};

module.exports = {
  authenticate,
  authorize,
  generateToken,
  generateRefreshToken,
  verifyToken,
};
