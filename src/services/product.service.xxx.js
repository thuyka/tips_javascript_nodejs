'use strict';
const { product, clothing, electronic, furniture } = require('../models/product.model');
const { BadRequestError } = require('../core/error.response');
const {
    findAllDraftsForShop,
    publishProductByShop,
    findAllPublishForShop,
    unPublishProductByShop,
    searchProductByUser,
    findAllProducts,
    findProduct,
    updateProductById, } = require('../models/repositories/product.repo');
const { removeUndefinedObject, updateNestedObjectParser } = require('../utils');
const { insertInventory } = require('../models/repositories/inventory.repo');
const logger = require('../utils/logger');

// Define base product class cha
class Product {
    constructor({
        product_name, product_thumb, product_description, product_price,
        product_quantity, product_type, product_shop, product_attributes
    }) {
        this.product_name = product_name;
        this.product_thumb = product_thumb;
        this.product_description = product_description;
        this.product_price = product_price;
        this.product_quantity = product_quantity;
        this.product_type = product_type;
        this.product_shop = product_shop;
        this.product_attributes = product_attributes;
    }
    //create new product
    async createProduct(product_id) {
        // return await product.create({ ...this, _id: product_id });  //this la nhung tham so this.product
        // return newProduct;
        const newProduct = await product.create({ ...this, _id: product_id });  //this la nhung tham so this.product
        if (newProduct) {
            //add product_stock in inventory collection
            await insertInventory({
                productId: newProduct._id,
                shopId: this.product_shop,
                stock: this.product_quantity
            })
        }
        return newProduct;

    }//end createProduct
    //update product
    async updateProduct(productId, bodyUpdate) {    //use payload cung duoc
        return await updateProductById({ productId, bodyUpdate, model: product })    //model chinh la product

    }
}


// define Factory class to create products
class ProductFactory {
    /**
     * type: 'clothing' or 'electronic'
     */
    static productRegistry = {}
    static registerProductType(type, classRef) {
        ProductFactory.productRegistry[type] = classRef;
    }
    //craete product classProductFactory
    static async createProduct(type, payload) {
        const productClass = ProductFactory.productRegistry[type];
        if (!productClass) throw new BadRequestError(`Invalid product type ${type}`);
        return new productClass(payload).createProduct();
        /** tao productClass return new productClass(payload).createProduct(); nen khong can switch case
         * switch (type) {
            case 'Electronic':
                return new Electronic(payload).createProduct();
            case 'Clothing':
                return new Clothing(payload).createProduct();
            case 'Furniture':
                return new Furniture(payload).createProduct();
            default:
                throw new BadRequestError(`Invalid product types ${type}`);
            }
        */
    }
    //update product
    static async updateProduct(type, productId, payload) {
        const productClass = ProductFactory.productRegistry[type];
        if (!productClass) throw new BadRequestError(`Invalid product type ${type}`);
        return new productClass(payload).updateProduct(productId);
    }
    //PUb   ///
    static async publishProductByShop({product_shop, product_id}) {
        logger.info(`Publishing product ${product_id} by shop ${product_shop}`);
        return await publishProductByShop({ product_shop, product_id });
    }
    static async unPublishProductByShop({product_shop, product_id}) {
        return await unPublishProductByShop({ product_shop, product_id });
    }
    //query draft////
    static async findAllDraftsForShop({ product_shop, limit = 50, skip = 0 }) {
        const query = { product_shop, isDraft: true }
        // logger.info(`Finding drafts for shop ${query} `);
        return await findAllDraftsForShop({ query, limit, skip });
    }
    //query pub////
    static async findAllPublishForShop({ product_shop, limit = 50, skip = 0 }) {
        const query = { product_shop, isPublished: true }
        return await findAllPublishForShop({ query, limit, skip });
    }
    //query seach ////
    static async searchProducts({ keySearch }) { //k can verify token, chi can insoat token
        return await searchProductByUser({ keySearch });
    }
    //query update ////
    static async findAllProducts({ limit = 50, sort = 'ctime', page = 1, filter = { isPublished: true } }) {   //viet trong repo
        return await findAllProducts({ limit, sort, page, filter, select: ['product_name', 'product_price', 'product_thumb', 'product_shop'] });
    }
    static async findProduct(product_id) {
        return await findProduct({ product_id, unSelect: ['__v', 'product_variations'] });
    }
}
//define sub class for different product types = clothing, electroic (con)
class Clothing extends Product {
    async createProduct() {
        const newClothing = await clothing.create({
            ...this.product_attributes,
            product_shop: this.product_shop
        });
        if (!newClothing) throw new BadRequestError('Create new Clothing error');
        //tao ra clothing_model trc sau do moi attributes
        const newProduct = await super.createProduct(newClothing._id);
        if (!newProduct) throw new BadRequestError('Create new Product error');
        return newProduct;
    }
    async updateProduct(productId) {
        //1.remove attributes has null underfined
        // console.log(`[1]::`, this)
        const objectParams = removeUndefinedObject(this)
        // console.log(`[2::`, objectParams)
        //2.check update o dau? neu co attributes thi update o clothing va product, neu k thi chi o product
        if (objectParams.product_attributes) {
            //update clothing (con)
            await updateProductById({
                productId,
                bodyUpdate: updateNestedObjectParser(objectParams.product_attributes),
                model: clothing
            });
        }
        //update product Clothing (cha)
        const updateProduct = await super.updateProduct(productId, updateNestedObjectParser(objectParams));
        return updateProduct;
    }
}

class Electronic extends Product {
    async createProduct() {
        const newElectronic = await electronic.create({
            ...this.product_attributes,
            product_shop: this.product_shop
        });
        if (!newElectronic) throw new BadRequestError('Create new Electronic error');
        //tao ra clothing_model trc sau do moi attributes
        const newProduct = await super.createProduct(newElectronic._id);
        if (!newProduct) throw new BadRequestError('Create new Product error');
        return newProduct;
    }
}

class Furniture extends Product {
    async createProduct() {
        const newFurniture = await furniture.create({
            ...this.product_attributes,
            product_shop: this.product_shop
        });
        if (!newFurniture) throw new BadRequestError('Create new Furniture error');
        //tao ra clothing_model trc sau do moi attributes
        const newProduct = await super.createProduct(newFurniture._id);
        if (!newProduct) throw new BadRequestError('Create new Product error');
        return newProduct;
    }
}

// Register product types
ProductFactory.registerProductType('Clothing', Clothing);
ProductFactory.registerProductType('Electronic', Electronic);
ProductFactory.registerProductType('Furniture', Furniture);
module.exports = ProductFactory; 