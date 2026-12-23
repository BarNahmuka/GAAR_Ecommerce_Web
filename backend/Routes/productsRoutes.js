const express = require('express');
const router = express.Router();
const ProductsController = require('../Controllers/ProductsController');
const { protect, restrictToAdmin } = require('../Middleware/auth');

router
  .route('/')
  .post(protect, restrictToAdmin, ProductsController.createNewProduct)
  .delete(protect, restrictToAdmin, ProductsController.deleteProduct)
  .get(ProductsController.getAllProducts);

router
  .route('/productsByCategory/:category')
  .get(ProductsController.getAllProductsByCategory);

router  
  .route('/import')
  .post(protect, restrictToAdmin, ProductsController.importAllProductsFromApi);

router
  .route('/:productId')
  .get(ProductsController.getProduct)
  .patch(protect, restrictToAdmin, ProductsController.updateProduct)

module.exports = router;
