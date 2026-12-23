const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);
const mongoose = require('mongoose');
const User = require('../Models/userModal');
const Product = require('../Models/productModal');
const catchAsync = require('../../src/Utills/catchAsync'); 
const AppError = require('../../src/Utills/appError'); 

exports.getCheckoutSession = catchAsync(async(req, res, next) => { 
    const user = await User.findById(req.params.userId);
    if (!user) {
      return next(new AppError('No user found with this ID', 404));
    }
  
    const lineItems = user.myCart.map(item => ({
      price_data: {
        currency: 'usd',
        product_data: { name: item.product_title },
        unit_amount: Math.round(parseFloat(item.product_price) * 100),
      },
      quantity: item.quantity,
    }));
 ;
  
    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      line_items: lineItems,
      mode: 'payment',
      success_url: `${req.protocol}://localhost:3000/successPayments/${req.params.userId}?${new URLSearchParams(req.query).toString()}`,
      cancel_url: `${req.protocol}://localhost:3000/api/users/${req.params.userId}/cart`,
      customer_email: user.email,
      client_reference_id: req.params.userId,
    });

    res.status(200).json({
      status: 'success',
      session
    });
  });
  
exports.getSuccessPayment = (req, res) => {
  res.status(200).send('Payment was successful. Thank you for your purchase!');
};

exports.getCart = catchAsync(async (req, res, next) => {
    const user = await User.findById(req.params.id);

    if (!user) {
      return next(new AppError('User not found', 404));
    }
    res.status(200).json({ cart: user.myCart });
});

// The client sends only a product id; title and price come from the database.
exports.addProductToCart = catchAsync(async (req, res, next) => {
    const { productId } = req.body;
    if (typeof productId !== 'string' || !mongoose.isValidObjectId(productId)) {
      return next(new AppError('Invalid product id', 400));
    }

    const product = await Product.findById(productId);
    if (!product) {
      return next(new AppError('Product not found', 404));
    }

    const user = await User.findByIdAndUpdate(req.params.id, {
      $push: {
        myCart: {
          product_title: product.title,
          product_price: product.price,
          product_images: product.images
        }
      }
    }, { new: true });

    res.status(200).json({ status: 'success', cart: user.myCart });
});

exports.deleteProductFromCart = catchAsync(async (req, res, next) => {
    const { id, itemId } = req.params;
    const user = await User.findById(id);

    if (!user) {
      return next(new AppError('User not found', 404));
    }
 
    user.myCart = user.myCart.filter(item => item._id.toString() !== itemId);

    await user.save({ validateBeforeSave: false });

    res.status(200).json({ cart: user.myCart});
});

exports.updateProductQuantity = catchAsync(async (req, res, next) => {
  const userId = req.params.userId;
  const { itemId, updatedQuantity } = req.body;
  if (!Number.isInteger(updatedQuantity) || updatedQuantity < 1) {
    return next(new AppError('Quantity must be a positive whole number', 400));
  }

  const user = await User.findById(userId);

  if (!user) {
    return res.status(404).json({ message: 'User not found' });
  }

  const item = user.myCart.find(item => item._id.toString() === itemId);

  if (!item) {
    return res.status(404).json({ message: 'Item not found in cart' });
  }

  item.quantity = updatedQuantity;
  await user.save({ validateBeforeSave: false }); 

  res.status(200).json({
    status: 'success',
    cart: user.myCart,
  });
});


