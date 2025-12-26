'use strict'
//!dmbgum
const { model, Schema, Types } = require('mongoose'); // Erase if already required

const DOCUMENT_NAME = 'Shop';
const COLLECTION_NAME = 'Shops';

// Declare the Schema of the Mongo model
const shopSchema = new Schema({
    name: {
        type: String,
        trim: true,
        maxLength: 50,
    },
    email: {
        type: String,
        unique: true,
        trim: true,
    },
    password: {
        type: String,
        required: true,
    },
    status: {
        type: String,
        enum: ['active', 'inactive'],
        default: 'inactive',
    },
    verfify: {  //xac nhan da dky success chwa
        type: Schema.Types.Boolean,
        default: true,
    },
    roles: {    //phân quyền
        type: Array,
        default: [],
    },
},
    { timestamps: true,  COLLECTION_NAME}
);

//Export the model
module.exports = model(DOCUMENT_NAME, shopSchema);