'use strict';
/**Key features: Cart Service
 * -add product to cart [user]
 * -reduce product quantity by one [user]
 * -increase product quantity by one [user]
 * get cart [user]
 * delete cart [user]
 * delete cart item [user]
 */
const { BadRequestError, NotFoundError, } = require('../models/cart.model');
const { getProductById } = require('../models/repositories/product.repo')
class CartService {
    static async createUserCart({ userId, product }) {
        const query = { cart_userId: userId, cart_state: 'active' },
            updateOrInsert = {
                $addToSet: { cart_products: product }
            }, options = { upsert: true, new: true };
        return await cartModel.findOneAndUpdate(query, updateOrInsert, options);
    }
    static async updateUserCartQuantity({ userId, product }) {
        const { productId, quantity } = product;
        const query = {
            cart_userId: userId,
            //ktra sp mongoDB 
            'cart_products.producId': productId,
            cart_state: 'active'
        },
            updateSet = {
                $inc: { 'cart_products.$.quantity': quantity }
            }, options = { upsert: true, new: true };
        return await cartModel.findOneAndUpdate(query, updateSet, options);
    }

    static async addToCart({ userId, product = {} }) {
        //check cart ton tai khong
        const userCart = await cart.findOne({ cart_userId: userId })
        if (!userCart) return await CartService.createUserCart({ userId, product });
        //neu co gio hang nhung khong co sp
        if (!userCart.cart_products.length) {
            userCart.cart_product = [product]
            return await userCart.save();
        }
        //gio hang ton tai va co sp thi update quantity
        return await CartService.updateUserCartQuantity({ userId, product });
    }
    //update product quantity
    /** */
    static async addToCartQuantity({userId, shop_order_ids}) {  //addToCartV2
        const { productId, quantity, old_quantity } = shop_order_ids[0]?.item_products[0];
        //check sp co ton tai khong
        const foundProduct = await getProductById(productId);
        if (!foundProduct) throw new NotFoundError('Product not found');
        //neu ton tai thi ktra so sanh product_shop co bang shopId khong
        if (foundProduct.product_shop.toString() !== shop_order_ids[0]?.shopId)
            throw new NotFoundError('Product not belong to this shop');
        //neu quantity = 0 thi xoa sp
        if (quantity === 0) {

        }
        return await CartService.updateUserCartQuantity({
            userId,
            product: {
                productId,
                quantity: quantity - old_quantity
            }
        })

    }
    static async deleteUserCart({ userId, productId }) {
        const query = { cart_userId: userId, cart_state: 'active' };
        updateSet = {
            $pull: {
                cart_products: { productId }
            }
        }
        const deleteCart = await cartModel.updateOne(query, updateSet);
        return deleteCart;
    }
    static async getListUserCart({ userId }) {
        return await cart.findOne({ cart_userId: +userId }).lean();
    }
}

module.exports = CartService;