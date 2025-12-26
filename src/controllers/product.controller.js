'use strict'

// const ProductService = require("../services/product.service");
const ProductServiceV2 = require("../services/product.service.xxx");
const { SuccessResponse } = require('../core/success.response');
const logger = require('../utils/logger');

class ProductController {
    //createProduct---------------------------
    createProduct = async (req, res, next) => {
        // new SuccessResponse({
        //     message: "Create new Product success",
        //     // metadata: await ProductService.createProduct(req.body.product_type, req.body)
        //     metadata: await ProductService.createProduct(req.body.product_type, {
        //         ...req.body,
        //     product_shop: req.user.userId}) //chinh la authU giai ma code
        // }).send(res)

        new SuccessResponse({
            message: "Create new Product success",
            metadata: await ProductServiceV2.createProduct(req.body.product_type, {
                ...req.body,
                product_shop: req.user.userId
            }) //chinh la authU giai ma code
        }).send(res)
    }
    //updateProduct---------------------------
    updateProduct = async (req, res, next) => {
        new SuccessResponse({
            message: "Update Product success",
            metadata: await ProductServiceV2.updateProduct(req.body.product_type, req.params.productId, {
                ...req.body,
                product_shop: req.user.userId   //chinh la authU giai ma code 
            })
        }).send(res)
    }
    //Post
    publishProductByShop = async (req, res, next) => {
        new SuccessResponse({
            message: "Publish Product By Shop success",
            metadata: await ProductServiceV2.publishProductByShop({
                product_id: req.params.id,  //khai bao de lay :id o router
                product_shop: req.user.userId
            }) //chinh la authU giai ma code
        }).send(res)
    }
    unPublishProductByShop = async (req, res, next) => {
        // logger.info(`ProductController::unPublishProductByShop ${req.user.userId }`);
        // logger.info(JSON.stringify( req.user.userId) );
        new SuccessResponse({
            message: "unPublish Product By Shop success",
            metadata: await ProductServiceV2.unPublishProductByShop({ //ProductServiceV2 khai bao unP o router
                product_id: req.params.id,  //khai bao de lay :id o router
                product_shop: req.user.userId
            }) //chinh la authU giai ma code
        }).send(res)
    }

    //query
    /**
     * @desc Get all Publish for shop
     * @param {Number} limit 
     * @param {Number} skip 
     * @return {JSON}  
     */
    getAllDraftsForShop = async (req, res, next) => {
        // logger.info(`[P]::getAllDraftsForShop::`, req.user.userId);
        new SuccessResponse({
            message: "Get list Draft success",
            metadata: await ProductServiceV2.findAllDraftsForShop({
                product_shop: req.user.userId    //chinh la authU giai ma code
            })
        }).send(res)
    }//end Query

    getAllPublishForShop = async (req, res, next) => {
        new SuccessResponse({
            message: "Get list Publish success",
            metadata: await ProductServiceV2.findAllPublishForShop({
                product_shop: req.user.userId   //chinh la authU giai ma code
            })
        }).send(res)
    }//end Query

    getListSearchProduct = async (req, res, next) => {
        new SuccessResponse({
            message: "Get list search success",
            metadata: await ProductServiceV2.searchProducts(req.params)
        }).send(res)
    }//end Query
    findAllProducts = async (req, res, next) => {
        new SuccessResponse({
            message: "Get list findAllProducts success",
            metadata: await ProductServiceV2.findAllProducts(req.query)
        }).send(res)
    }//end Query
    findProduct = async (req, res, next) => {
        new SuccessResponse({
            message: "Get list findProduct success",
            metadata: await ProductServiceV2.findProduct({ product_id: req.params.product_id })
        }).send(res)
    }//end Query

}

module.exports = new ProductController()
// exports ra doi tuong dung new