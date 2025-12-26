'use strict';
const { model, Schema } = require('mongoose');
const DOCUMENT_NAME = 'Discount';
const COLLECTION_NAME = 'Discounts';

const discountSchema = new Schema({
    discount_name: { type: String, required: true },
    discount_description: { type: String, required: true },
    discount_type: { type: String, default: 'fixed_amount' },   //fixed_amount: so tien co dinh
    discount_value: { type: Number, required: true },
    discount_code: { type: String, default: true },
    discount_start_date: {type: Date, required: true },
    discount_end_date: {type: Date, required: true },
    discount_max_uses: { type: Number, required: true },    //so luong discount duoc ap dung
    discount_uses_count: { type: Number, required: true},   //so discount da su dung toi da bao nhieu
    discount_users_used: {type: Array, default: []},  //danh sach user da su dung discount nay
    discount_max_uses_per_user: { type: Number, required: true },  //so luong discount duoc ap dung cho mot user toi da bao nhieu
    discount_min_order_value: { type: Number, required: true },  //gia tri order toi thieu de duoc ap dung discount nay
    discount_shopId: { type: Schema.Types.ObjectId, ref: 'Shop' },
    discount_is_active: { type: Boolean, default: true },  //discount co hoat dong hay khong
    discount_applies_to: {type: String, required:true, enum:['all', 'specific']},
    discount_product_ids: {type: Array, default: []},  //danh sach san pham duoc ap dung discount nay
    
}, {
    timeseries: true,
    collection: COLLECTION_NAME
});

module.exports = {
    discount: model(DOCUMENT_NAME, discountSchema)
};
// ex doi tuong