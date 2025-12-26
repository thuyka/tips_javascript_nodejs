'use strict';
const { model, Schema } = require('mongoose');
const DOCUMENT_NAME = 'Order';
const COLLECTION_NAME = 'Orders';

const orderSchema = new Schema({
    order_userId: { type: Number, required: true },
    order_checkout: { type: Object, default: {}, },
    order_shipping: { type: Object, default: {} },
    order_payment: { type: Object, default: {} },
    order_products: { type: Array, required: true },
    order_trackingNumber: { type: String, default: '#000013022025' },
    order_status: {type: String, enum: ['pending', 'confirmed', 'shipped', 'cancelled', 'delivered'], default: 'pending'},
    // order_status: {type: String, enum: ['hang chua xu ly', 'hang da xu ly', 'da dc van chuyen', 'hang bj huy', 'da giao'], default: 'pending'},
    
    
}, {
    collection: COLLECTION_NAME,
    timestamps: {
        createdAt: 'createdOn',
        updatedAt: 'modifiedOn'
    }

})

module.exports = { order: model(DOCUMENT_NAME, orderSchema) };