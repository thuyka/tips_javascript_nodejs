'use strict'

const express = require('express');
const ProductController = require('../../controllers/product.controller');
const router = express.Router();
const { asyncHandler } = require('../../auth/checkAuth');
const { authenticationV2 } = require('../../auth/authUtils');


//user k login van co the search product nen phai de truoc authentica
router.get('/search/:keySearch', asyncHandler(ProductController.getListSearchProduct));
router.get('/', asyncHandler(ProductController.findAllProducts));
router.get('/:product_id', asyncHandler(ProductController.findProduct));

//authentication
router.use(authenticationV2); 
router.post('/', asyncHandler(ProductController.createProduct));
router.patch('/:productId', asyncHandler(ProductController.updateProduct));
router.post('/publish/:id', asyncHandler(ProductController.publishProductByShop));  //
router.post('/unpublish/:id', asyncHandler(ProductController.unPublishProductByShop));  //
//query
router.get('/drafts/all', asyncHandler(ProductController.getAllDraftsForShop));
router.get('/published/all', asyncHandler(ProductController.getAllPublishForShop));
//publish dung cho user chua login co the tim kiem duoc, cho shop thi phai dang ky 

module.exports = router
