const express = require('express');
const router = express.Router();
const CartController = require('../Controllers/CartController');
const { protect, restrictToSelf } = require('../Middleware/auth');

router 
  .route('/successPayments/:userId')
  .get(protect, restrictToSelf('userId'), CartController.getSuccessPayment)

router
  .route('/checkout-session/:userId')
  .get(protect, restrictToSelf('userId'), CartController.getCheckoutSession);

router
  .route('/:id/cart')
  .all(protect, restrictToSelf('id'))
  .get(CartController.getCart)
  .post(CartController.addProductToCart);

router
  .route('/:userId/cart/update')
  .patch(protect, restrictToSelf('userId'), CartController.updateProductQuantity); 

router
  .route('/:id/cart/:itemId')
  .delete(protect, restrictToSelf('id'), CartController.deleteProductFromCart);

module.exports = router;
