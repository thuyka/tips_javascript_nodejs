'use strict';
const {model, Schema} = require('mongoose');

const DOCUMENT_NAME = 'User';
const COLLECTION_NAME = 'Users';


const cartSchema = new Schema({
    cart_state: {
        type: String,   required: true,
        enum: ['active', 'completed', 'failed', 'pending'],
        default: 'active'
    },
    cart_products: { type: Array, required: true, default: [] },
    cart_count_products: {type: Number, default: 0 },
    cart_userId: {type: Number, required: true}
}, {collection: COLLECTION_NAME,
    timestamps: {
        createAt: 'createdOn',
        updatedAt: 'modifieddOn'
    }
})

module.exports = {cart: model(DOCUMENT_NAME, cartSchema)};
