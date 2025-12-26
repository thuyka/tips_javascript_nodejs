'use strict';
const express = require('express');
const { findCartById } = require('../models/repositories/cart.repo');
const { checkProductByServer } = require('../models/repositories/product.repo');
const { getDiscountAmount } = require('../services/discount.service')
const { acquireLock, releaseLock } = require('./redis.service');
const { order } = require('../models/order.model')
const { BadRequestError } = require('../core/error.response');

class CheckoutService {
    static async checkoutReview({ cartId, userId, shop_order_ids }) {
        //check cartId co ton tai khong
        const foundCart = await findCartById(cartId)  //viet checkout.repo cho cartId
        if (!foundCart) throw new BadRequestError('Cart does not exists!');
        const checkout_order = {
            totalPrice: 0, //tong tien hang
            freeShip: 0, //phi van chuyen
            totalDiscount: 0, //tong tien discount giam gia
            totalCheckout: 0, //tong tien thanh toan
        },  //tra 1 cai list cho total moi
            shop_order_ids_new = [];
        //tinh tong bill
        for (let i = 0; i < shop_order_ids.length; i++) {
            const { shopId, shop_discounts = [], item_products = [] } = shop_order_ids[i];
            //check product hop le khong
            const checkProductServer = await checkProductByServer(item_products)   //viet repo trong product
            console.log(`checkProductServer::`, checkProductServer);

            if (!checkProductServer) throw new BadRequestError('Order wrong!!!')
            //checkout tong don hang
            const checkoutPrice = checkProductByServer.reduce((acc, product) => {
                return acc + (product.quantity * product.price)
            }, 0)
            // tong tien trc khi xu ly
            checkout_order.totalPrice = + checkoutPrice
            const itemCheckout = {
                shopId,
                shop_discounts,
                priceRaw: checkoutPrice,    //tine trc khi giam gia
                priceApplyDiscount: checkoutPrice,
                item_products: checkProductServer,

            }
            //neu shop_discounts ton tai > 0 thi check xem co hop le khong
            if (shop_discounts.length > 0) {
                //gia su chi co 1 discount
                //get discount amount
                const { totalPrice = 0, discount = 0 } = await getDiscountAmount({
                    codeId: shop_discounts[0].codeId,
                    userId,
                    shopId,
                    products: checkProductServer,
                })
                //tong discount giam gia
                checkout_order.totalDiscount += discount
                //neu tien giam gia <0
                if (discount > 0) {
                    itemCheckout.priceApplyDiscount = checkoutPrice - discount
                }
            }
            //tong thanh toan cuoi cung
            checkout_order.totalCheckout += itemCheckout.priceApplyDiscount
            shop_order_ids_new.push(itemCheckout)
        }
        return {
            shop_order_ids,
            shop_order_ids_new,
            checkout_order
        }
    }
    //check price o db co hop le khong/ bao toan dw lieu


    //order
    static async orderByUser({
        shop_order_ids,
        cartId,
        userId,
        user_address = {},
        user_payment = {},

    }) {
        const { shop_order_ids_new, checkout_order } = await CheckoutService.checkoutReview({
            cartId,
            userId,
            shop_order_ids
        })
        //check xem co vuot hang ton kho khong/ thuat toan flatMap de lay tat ca cac sp
        const products = shop_order_ids_new.flatMap(order => order.item_products)
        console.log(`[1]::`, products);
        const acquireProduct = [];
        for (let i = 0; i < products.length; i++) {
            const { productId, quantity } = products[i];
            const keyLock = await acquireLock(productId, quantity, cartId)
            acquireProduct.push(keyLock ? true : false)
            if (keyLock) {
                await releaseLock(keyLock)
            }
        }
        //check if co 1 sp hang trong kho
        if (acquireProduct.includes(false)) throw new BadRequestError('Mot sp da duoc update, vui long quay lai gio hang');
        //tao order.model
        const newOrder = await order.create({
            order_userId: userId,
            order_checkout: checkout_order,
            order_shipping: user_address,
            order_payment: user_payment,
            order_products: shop_order_ids_new
        })
        //truong hop thanh cong, thi remove product co trong cart
        if (newOrder) {
            // remove product in my cart

        }
        return newOrder;
    }
    //Query Order [Users]
    static async getOrderByUser() {

    }
    //Query Order Using Id [Users]
    static async getOneOrderByUser(userId) {
    }
    //Cancel Order [Users]
    static async cancelOrderByUser(orderId, userId) {
    }
    //Update Order Status [Shop/Admin] 
    static async updateOrderStatusByShop(orderId, status, userId) {

    }

}

module.exports = CheckoutService;

