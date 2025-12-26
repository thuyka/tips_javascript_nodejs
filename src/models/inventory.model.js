'use strict';
const { model, Schema, Types } = require('mongoose');

const DOCUMENT_NAME = 'Inventory';
const COLLECTION_NAME = 'Inventories';

const inventorySchema = new Schema({
    inven_productId: { type: Schema.Types.ObjectId, ref: 'Product' },
    inven_location: { type: String, default: 'unKnow' },
    inven_stock: { type: Number, required: true },
    inven_shopId: { type: Schema.Types.ObjectId, ref: 'Shop' },
    inven_reservations: { type: Array, default: [] },   //ngan ngua loi hang ton kho
}, {
    collection: COLLECTION_NAME,
    timestamps: true,
});

module.exports = {
    inventory:
        model(DOCUMENT_NAME, inventorySchema)
};
// exp doi tuong