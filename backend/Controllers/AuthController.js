const User = require('../Models/userModal');
const catchAsync = require('../../src/Utills/catchAsync');
const AppError = require('../../src/Utills/appError');
const Email = require('../../src/Utills/email');
const crypto = require('crypto');
const { signToken } = require('../Middleware/auth');

exports.forgotPassword = catchAsync(async (req, res, next) => {
  const { email } = req.body;
  if (typeof email !== 'string') {
    return next(new AppError('Email is required', 400));
  }
  const user = await User.findOne({ email });

  if (!user) {
    return next(new AppError('There is no user with this email address', 404));
  }

  const resetToken = user.createPasswordResetToken();
  await user.save({ validateBeforeSave: false });

  // Built from configuration, not from the Host header that the client controls.
  const clientUrl = process.env.CLIENT_URL || 'http://localhost:3000';
  const resetURL = `${clientUrl}/resetPassword/${resetToken}`;

  try {
    await new Email(user, resetURL).sendPasswordReset();

    res.status(200).json({
      status: 'success',
      message: 'Token sent to email!'
    });
  } catch (err) {
    console.error('Error sending email:', err);

    user.passwordResetToken = undefined;
    user.passwordResetExpires = undefined;
    await user.save({ validateBeforeSave: false });

    return next(new AppError('There was an error sending the email. Try again later!', 500));
  }
});

exports.resetPassword = catchAsync(async (req, res, next) => {
  const { password, passwordConfirm } = req.body;

  if (typeof password !== 'string' || !password) {
    return next(new AppError('Password is required', 400));
  }

  if (password !== passwordConfirm) {
    return next(new AppError('Passwords do not match!', 400));
  }

  const hashedToken = crypto
    .createHash('sha256')
    .update(req.params.token)
    .digest('hex');

  const user = await User.findOne({
    passwordResetToken: hashedToken,
    passwordResetExpires: { $gt: Date.now() }
  });

  if (!user) {
    return next(new AppError('Token is invalid or has expired', 400));
  }

  user.password = password;
  user.passwordConfirm = passwordConfirm;
  user.passwordResetToken = undefined;
  user.passwordResetExpires = undefined;

  await user.save();
  const token = signToken(user._id);

  res.status(200).json({
    status: 'success',
    token
  });
});
