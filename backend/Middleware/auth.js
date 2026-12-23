const jwt = require('jsonwebtoken');
const User = require('../Models/userModal');
const catchAsync = require('../../src/Utills/catchAsync');
const AppError = require('../../src/Utills/appError');

exports.signToken = id =>
  jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '1h'
  });

// Verifies the "Authorization: Bearer <token>" header and loads the user.
exports.protect = catchAsync(async (req, res, next) => {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) {
    return next(new AppError('Please log in to continue', 401));
  }

  let decoded;
  try {
    decoded = jwt.verify(token, process.env.JWT_SECRET, { algorithms: ['HS256'] });
  } catch (err) {
    return next(new AppError('Invalid or expired token, please log in again', 401));
  }

  const user = decoded.id ? await User.findById(decoded.id) : null;
  if (!user) {
    return next(new AppError('This user no longer exists', 401));
  }

  // Tokens issued before the last password change are not accepted.
  if (user.passwordChangedAt && decoded.iat * 1000 < user.passwordChangedAt.getTime() - 1000) {
    return next(new AppError('Password was changed, please log in again', 401));
  }

  req.user = user;
  next();
});

// A user can only reach routes that carry their own id.
exports.restrictToSelf = paramName => (req, res, next) => {
  if (req.params[paramName] !== req.user.id) {
    return next(new AppError('You do not have permission to access this resource', 403));
  }
  next();
};

exports.restrictToAdmin = (req, res, next) => {
  if (req.user.role !== 'admin') {
    return next(new AppError('Admin permission is required', 403));
  }
  next();
};
