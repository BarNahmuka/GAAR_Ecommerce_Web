const express = require('express');
const router = express.Router();
const OrderController = require('../Controllers/OrderController');
const { protect, restrictToSelf } = require('../Middleware/auth');

router
    .route('/createOrder/:userId')
    .post(protect, restrictToSelf('userId'), OrderController.createNewOrder)

router  
    .route('/:userId/myOrders')
    .get(protect, restrictToSelf('userId'), OrderController.getAllOrders)

module.exports = router;
