'use strict';

const CartService = require('../services/cart.service');
const { SuccessResponse } = require('../core/success.response');

class CartController {
    //phuong thuc post
    addToCart = async (req, res, next) => {
        new SuccessResponse({
            message: 'Created new cart success',
            metadata: await CartService.addToCart(req.body)
        }).send(res);
    }
    //phuong thuc get
    update = async (req, res, next) => {
        new SuccessResponse({
            message: 'Updated cart success',
            metadata: await CartService.addToCartQuantity(req.body) //addToCartV2
        }).send(res);
    }
    delete = async (req, res, next) => {
        new SuccessResponse({
            message: 'Deleted cart success',
            metadata: await CartService.deleteUserCart(req.body) //addToCartV2
        }).send(res);
    }
    listToCart = async (req, res, next) => {
        new SuccessResponse({
            message: 'List cart success',
            metadata: await CartService.getListUserCart(req.query) //addToCartV2
        }).send(res);
    }

}

module.exports = new CartController;
//xong controler -> router