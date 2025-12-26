'use strict';
const CheckoutService = require('../services/checkout.service');
const { SuccessResponse } = require('../core/success.response');

class CheckoutController {
    checkoutReview = async (req, res, next) => {
        new SuccessResponse({
            message: 'Checkout review success',
            metadata: await CheckoutService.checkoutReview(req.body) //addToCartV2
        }).send(res);

    }
}

module.exports = new CheckoutController;
//chuyen sang viet router