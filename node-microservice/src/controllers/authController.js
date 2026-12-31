const authService = require('../services/authService');
const { asyncHandler } = require('../middleware/errorHandler');

class AuthController {
  register = asyncHandler(async (req, res) => {
    const { email, password, confirmPassword, firstName, lastName } = req.body;

    const result = await authService.register(email, password, firstName, lastName);

    res.status(201).json({
      status: 'success',
      message: 'User registered successfully',
      data: result,
    });
  });

  login = asyncHandler(async (req, res) => {
    const { email, password } = req.body;

    const result = await authService.login(email, password);

    res.status(200).json({
      status: 'success',
      message: 'Login successful',
      data: result,
    });
  });

  googleLogin = asyncHandler(async (req, res) => {
    const result = await authService.googleLogin(req.body.credential);

    res.status(200).json({
      status: 'success',
      message: 'Google sign-in successful',
      data: result,
    });
  });

  refreshToken = asyncHandler(async (req, res) => {
    const { refreshToken } = req.body;

    if (!refreshToken) {
      return res.status(400).json({
        status: 'error',
        message: 'Refresh token is required',
      });
    }

    const result = await authService.refreshToken(refreshToken);

    res.status(200).json({
      status: 'success',
      message: 'Token refreshed successfully',
      data: result,
    });
  });

  getProfile = asyncHandler(async (req, res) => {
    const user = await authService.getUserProfile(req.user.userId);

    res.status(200).json({
      status: 'success',
      data: user,
    });
  });

  updateProfile = asyncHandler(async (req, res) => {
    const user = await authService.updateUserProfile(req.user.userId, req.body);

    res.status(200).json({
      status: 'success',
      message: 'Profile updated successfully',
      data: user,
    });
  });
}

module.exports = new AuthController();
