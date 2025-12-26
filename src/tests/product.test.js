const redisPubSubService = require('../services/redisPubSub.service');
class ProductServiceTest {
    purchaseProduct(productId, quantity) {
        const order = { productId, quantity }
        console.log('productId: ', productId);
        //tac vu product de order product -> truyen purchase_events -> khoi dong den inventory constructor sau do gui mess
        redisPubSubService.publish('purchase_events', JSON.stringify(order))
    }
}
module.exports = new ProductServiceTest();