'use strict';
const { BadRequestError, NotFoundError } = require('../core/error.response');
const { findAllProducts } = require('../models/repositories/product.repo');
const { discount } = require('../models/discount.model');
const { convertToObjectIdMongodb } = require('../utils/index');
const { findAllDiscountCodesSelect, findAllDiscountCodesUnSelect, checkDiscountExists } = require('../models/repositories/discount.repo');
const logger = require('../utils/logger');
/**Discount service
 * 1- Generator Discount Code [Shop| Admin] //co the tao voucher cho shop hoac admin
 * 2- Get discount amount [User] //chua dung disc thi dua con so dinh gia ve bao nhieu co hop le hay khong
 * 3- Get all Discount codes [User| Shop] //lay tat ca code discount cua user, shop de qly
 * 4- Verify discount code [User] //kiem tra code discount co hop le hay khong
 * 5- Delete discount code [Shop| Admin] //xoa code discount theo id
 * 6- Cancel discount code [User] //huy code discount theo id
 */
class DiscountService {
    static async createDiscountCode(payload) {
        const {discount_name,
            discount_description,
            discount_type,
            discount_value,
            discount_code,
            discount_start_date,
            discount_end_date,
            discount_max_uses,
            discount_uses_count,
            discount_users_used,
            discount_max_uses_per_user,
            discount_min_order_value,
            shopId,
            discount_is_active,
            discount_applies_to,
            discount_product_ids,} = payload;
        // if (new Date() < new Date(start_date) || new Date() > new Date(end_date)) {
        //     throw new BadRequestError('Discount code has expried!');
        // }
        if (new Date(discount_start_date) >= new Date(discount_end_date)) {
            throw new BadRequestError('Start date must be before end_date!');
        }
        logger.info(`[P]::createDiscountCode:: ${JSON.stringify(payload)}` );
        //create 
        const foundDiscount = await discount.findOne({
            discount_code: discount_code,
            discount_shopId: convertToObjectIdMongodb(shopId)
        }).lean();
        if (foundDiscount && foundDiscount.discount_is_active) {
            throw new BadRequestError('Discount code already exists!');
        }
        const newDiscount = await discount.create({
            discount_name: discount_name,
            discount_description: discount_description,
            discount_type: discount_type,   //fixed_amount: so tien co dinh
            discount_value: discount_value,
            discount_code: discount_code,
            discount_start_date: new Date(discount_start_date),
            discount_end_date: new Date(discount_end_date),
            discount_max_uses: discount_max_uses,    //so luong discount duoc ap dung
            discount_uses_count: discount_uses_count,   //so discount da su dung toi da bao nhieu
            discount_users_used: discount_users_used,  //danh sach user da su dung discount nay
            discount_max_uses_per_user: discount_max_uses_per_user,  //so luong discount duoc ap dung cho mot user toi da bao nhieu
            discount_min_order_value: discount_min_order_value || 0,  //gia tri order toi thieu de duoc ap dung discount nay
            discount_shopId: shopId,
            discount_is_active: discount_is_active,  //discount co hoat dong hay khong
            discount_applies_to: discount_applies_to,
            discount_product_ids: discount_applies_to == 'all' ? [] : discount_product_ids,  //danh sach san pham duoc ap dung discount nay
                })
        return newDiscount;
    }
    static async updateDiscountCode() {

    }
    /**
     * Get all discount code available with product
     */
    static async getAllDiscountCodesWithProducts({ code, shopId, userId, limit, page }) {
        //ktra co ton tai hay khong
        const foundDiscount = await discount.findOne({
            discount_code: code,
            discount_shopId: convertToObjectIdMongodb(shopId)
        }).lean();
        if (!foundDiscount || !foundDiscount.discount_is_active) throw new NotFoundError('Discount code not exists!');
        const { discount_applies_to, discount_product_ids } = foundDiscount;
        let products
        if (discount_applies_to === 'all') {
            //get all product of shop
            products = await findAllProducts({
                filter: {
                    product_shop: convertToObjectIdMongodb(shopId),
                    isPublished: true,
                },
                limit: +limit,
                page: +page,
                sort: 'ctime',
                select: ['product_name'],   //, 'product_price', 'product_image', 'product_id'
            })
        }
        if (discount_applies_to === 'specific') {
            products = await findAllProducts({
                filter: {
                    _id: { $in: discount_product_ids },
                    isPublished: true,
                },
                limit: +limit,
                page: +page,
                sort: 'ctime',
                select: ['product_name'],   //, 'product_price', 'product_image', 'product_id'  
            })
        }
        return products;
    }
    //get all discount code of shop
    static async getAllDiscountCodesByShop({ limit, page, shopId }) {
        const discounts = await findAllDiscountCodesUnSelect({
            limit: +limit,
            page: +page,
            filter: {
                discount_shopId: convertToObjectIdMongodb(shopId),
                discount_is_active: true,
            },
            unSelect: ['__v', 'discount_shopId'],
            model: discount,    //de discount.repo goi den va xu ly
        })
        return discounts;
    }
    /*Apply Discount Code 
    */
    static async getDiscountAmount({ codeId, userId, shopId, products }) {
        const foundDiscount = await checkDiscountExists({
            model: discount,
            filter: {
                discount_code: codeId,
                discount_shopId: convertToObjectIdMongodb(shopId)
            }
        })
        if (!foundDiscount) throw new NotFoundError('Discount code not exises!');
        const {
            discount_is_active,
            discount_max_uses,
            discount_min_order_value,
            discount_users_used,
            discount_max_uses_per_user,
            discount_type,
            discount_value,
            discount_start_date,
            discount_end_date } = foundDiscount;
        if (!discount_is_active) throw new NotFoundError('Discount expried!');
        if (!discount_max_uses) throw new NotFoundError('Discount are out!');
        // if (new Date() < new Date(discount_start_date) || new Date() > new Date(discount_end_date)) throw new NotFoundError('Discount code has expried!');
        //check co gtrj toi thieu khong?
        let totalOrder = 0
        if (discount_min_order_value > 0) {
            //get total
            totalOrder = products.reduce((acc, product) => {
                return acc + (product.quantity + product.price)
            }, 0)
            if (totalOrder < discount_min_order_value) throw new NotFoundError(`Discount requires A minium order value of ${discount_min_order_value}!`);
        }
        if (discount_max_uses_per_user > 0) {
            const userUserDiscount = discount_users_used.find(user => user.userId === userId);
            if (userUserDiscount) {

            }
        }
        // check discount nay la fixed_amount hay percent?
        const amount = discount_type === 'fixed_amount' ? discount_value : (totalOrder * discount_value / 100);
        return {
            totalOrder,
            discount: amount,
            totalPrice: totalOrder - amount
        }
    }
    static async deleteDiscountCode({ codeId, shopId }) {
        const deleted = await discount.findOneAndDelete({
            discount_code: codeId,
            discount_shopId: convertToObjectIdMongodb(shopId)
        })
        return deleted;
    }
    static async cancelDiscountCode({ codeId, shopId, userId }) {
        const foundDiscount = await checkDiscountExists({
            model: discount,
            filter: {
                discount_code: codeId,
                discount_shopId: convertToObjectIdMongodb(shopId)
            }
        })
        if (!foundDiscount) throw new NotFoundError('Discount code not exises!');
        const result = await discount.findByIdAndUpdate(foundDiscount._id, {
            $pull: {
                discount_users_used: userId,
            },
            $inc: {
                discount_max_uses: 1,
                discount_uses_count: -1
            }
        })
        return result;
    }
}
module.exports = DiscountService;