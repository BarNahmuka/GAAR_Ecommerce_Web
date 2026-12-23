const User = require('../Models/userModal');
const catchAsync = require('../../src/Utills/catchAsync'); 
const AppError = require('../../src/Utills/appError'); 
const Email = require('../../src/Utills/email');
const { signToken } = require('../Middleware/auth');

exports.createUser = catchAsync(async (req, res, next) => {
  const { userName, email, password, passwordConfirm } = req.body;
  // Only strings are accepted, so query operators cannot be injected.
  if (![userName, email, password].every(v => typeof v === 'string' && v)) {
    return next(new AppError('User name, email and password are required', 400));
  }

  const existingUser = await User.findOne({ email });

  if (existingUser) {
    return next(new AppError('Email already exists', 400));
  }

  if (password !== passwordConfirm) {
    return next(new AppError('Passwords are not the same!', 400));
  }

  const newUser = new User({ userName, email, password, passwordConfirm, myCart: [] });
  await newUser.save(); 

  const url = `http://localhost:3000/login`;  
  await new Email(newUser, url).sendWelcome();

  res.status(201).json({ status: 'success', data: newUser });
});


exports.loginUser =  catchAsync(async (req, res, next) => {
    const { email, password } = req.body;
    if (typeof email !== 'string' || typeof password !== 'string') {
      return next(new AppError('Email and password are required', 400));
    }

    const user = await User.findOne({ email }).select('+password');

    // Same answer for a wrong email and a wrong password.
    if (!user || !(await user.correctPassword(password, user.password))) {
      return next(new AppError('Invalid email or password', 401));
    }

    res.json({ token: signToken(user._id), user });
});

exports.getUser = catchAsync(async (req, res, next) => {
    const user = await User.findById(req.params.id);
    if (!user) {
      return next(new AppError('User not found',400));
    }
    res.status(200).json({
      status: 'success',
      data: { user }
    });
});

exports.updateUser =  catchAsync(async (req, res, next) => {
    // Only these fields can be changed here; role and cart are ignored.
    const { userName, email, password } = req.body;
    const user = req.user;

    for (const value of [userName, email, password]) {
      if (value !== undefined && typeof value !== 'string') {
        return next(new AppError('Invalid value', 400));
      }
    }

    if (email && email !== user.email) {
      if (await User.findOne({ email })) {
        return next(new AppError('Email already exists', 400));
      }
      user.email = email;
    }
    if (userName) user.userName = userName;
    // The save hook hashes the new password.
    if (password) user.password = password;

    await user.save({ validateBeforeSave: false });

    // A password change cancels old tokens, so return a fresh one.
    res.status(200).json({
      status: 'success',
      token: password ? signToken(user._id) : undefined,
      data: { user }
    });
});

exports.deleteUser =  catchAsync(async (req, res, next) => {
    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) {
      return next(new AppError('User not found',400));
    }
    res.status(200).json({
      status: 'success',
      data: null
    });
});

