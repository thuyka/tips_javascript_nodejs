//trc khi index o checkout phai khai bao o index tong
'use strict';
const express = require('express');
const inventoryController = require('../../controllers/inventory.controller');
const router = express.Router();
const {asyncHandler} = require('../../auth/checkAuth');
const {authenticationV2} = require('../../auth/authUtils');

//phai requires authentication/ shop phai dang nhap thi moi cho phep
router.use(authenticationV2);   //roi sau do khai bao shop o router tong

router.post('/review', asyncHandler(inventoryController.addStockToInventory));
module.exports = router;

//viet function o service