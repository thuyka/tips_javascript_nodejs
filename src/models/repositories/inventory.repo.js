const { convertToObjectIdMongodb } = require('../../utils');
const { inventory } = require('../inventory.model');
const {Types } = require('mongoose');


const insertInventory = async ({ productId, shopId, stock, location = 'unKnow' }) => {
    return await inventory.create({
        inven_productId: productId,
        inven_shopId: shopId,
        inven_stock: stock,
        inven_location: location,
    })
}
//dat hang de redis.service xu ly
const reservationInventory = async ({productId, quantity, cartId}) => {
    const query = {
        inven_productId: convertToObjectIdMongodb(productId),
        inven_stock: { $gte: quantity },    //phai lon hon hoac bang so luong nguoi mua
    }, updateSet = {
        $inc: {inven_stock: -quantity}, 
        $push: {
            inven_reservations: {
            quantity,
            cartId,
            createOn: new Date()
        }
    }
    }, options = {upsert: true, new: true}
    return await inventory.updateOne(query, updateSet, options);
}

module.exports = {
    insertInventory,
    reservationInventory
};