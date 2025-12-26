'use strict';
const DiscountService = require("../services/discount.service");
const { SuccessResponse } = require('../core/success.response');
const logger = require('../utils/logger');

class DiscountController {
    createDiscountCode = async (req, res, next) => {
        new SuccessResponse({
            message: 'Success to create discount code Generations',
            metadata: await DiscountService.createDiscountCode({
                ...req.body,
                shopId: req.user.userId,
            })
        }).send(res);
    }
    getAllDiscountCodes = async (req, res, next) => {
        new SuccessResponse({
            message: 'Success to getAll discount code',
            metadata: await DiscountService.getAllDiscountCodesByShop({
                ...req.query,
                shopId: req.user.userId,
            })
        }).send(res);
    }
    getDiscountAmount = async (req, res, next) => {
        new SuccessResponse({
            message: 'Success to getDiscountAmount',
            metadata: await DiscountService.getDiscountAmount({
                ...req.body,
            })
        }).send(res);
    }
    getAllDiscountCodesWithProducts = async (req, res, next) => {
        new SuccessResponse({
            message: 'Success to getAll discount code',
            metadata: await DiscountService.getAllDiscountCodesWithProducts({
                ...req.query,
            })
        }).send(res);
    }

}
module.exports = new DiscountController();