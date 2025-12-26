//trc khi index o checkout phai khai bao o index tong
'use strict';
const express = require('express');
const checkoutController = require('../../controllers/checkout.controller');
const router = express.Router();
const {asyncHandler} = require('../../auth/checkAuth');
const {authenticationV2} = require('../../auth/authUtils');

router.post('/review', asyncHandler(checkoutController.checkout));

module.exports = router;
//tao discount cho sp
//tao 2sp cho 2shop khac nhau
//tao 1 du lieu de review