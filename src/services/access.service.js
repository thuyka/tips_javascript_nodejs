'use strict'

const shopModel = require("../models/shop.model");
// const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
const crypto = require('crypto');
const KeyTokenService = require("./keyToken.service");
const { createTokenpair, verifyJWT } = require('../auth/authUtils');
const { getIntoData } = require('../utils');
const { BadRequestError, ForbiddenError, AuthFailureError } = require('../core/error.response');
//service 
const { findByEmail } = require('./shop.service');
const { log } = require("console");
const RoleShop = {  //phan quyen
    SHOP: 'SHOP',
    WRITER: '0001',
    EDITOR: 'EDITOR',
    ADMIN: 'ADMIN'
}

class AccessService {
    //hadRefreshToken Vs2
    static handlerRefreshTokenV2 = async ({ keyStore, user, refreshToken }) => {
        const { userId, email } = user;
        if (keyStore.refreshTokenUsed.include(refreshToken)) { //array nay la nhung token da dc su dung
            await KeyTokenService.deleteKeyById(userId);
            throw new ForbiddenError('Something wrong happend!!!');
        }
        if (keyStore.refreshToken !== refreshToken) throw new AuthFailureError('Shop not registered 1');
        //check userId co dung khong
        const foundShop = await findByEmail({ email });
        if (!foundShop) throw new AuthFailureError('Shop not registered 2');
        //create 1 cap moi
        const tokens = await createTokenpair({ userId, email }, holderToken.publicKey, holderToken.privateKey)
        //update token
        await keyStore.updateOne({
            $set: { refreshToken: tokens.refreshToken },
            $addToSet: { refreshTokensUsed: refreshToken }  //da dc su dung de lay token moi
        })
        return {
            user,
            tokens
        }
    }

    //  //check this token used? vs1
    static handlerRefreshToken = async (refreshToken) => {
        //check token da duoc su dung chua, trong token model
        const foundToken = await KeyTokenService.findByRefreshTokenUsed(refreshToken);

        if (foundToken) {
            //decode xe la j
            const { userId, email } = await verifyJWT(refreshToken, foundToken.privateKey);
            console.log(userId, email);
            //xoa
            await KeyTokenService.deleteKeyById(userId);
            throw new ForbiddenError('Something wrong happend!!!');
        }
        //ok NO 
        const holderToken = await KeyTokenService.findByRefreshToken(refreshToken);
        // if (!holderToken) throw new ForbiddenError('Invalid refresh token');
        if (!holderToken) throw new AuthFailureError('Shop not registered 1');
        //verify token
        const { userId, email } = await verifyJWT(refreshToken, holderToken.privateKey);
        console.log('[2]--', { userId, email });

        //check userId co dung khong
        const foundShop = await findByEmail({ email });
        if (!foundShop) throw new AuthFailureError('Shop not registered 2');
        //create 1 cap moi
        const tokens = await createTokenpair({ userId, email }, holderToken.publicKey, holderToken.privateKey)
        //update token
        await holderToken.updateOne({
            $set: { refreshToken: tokens.refreshToken },
            $addToSet: { refreshTokensUsed: refreshToken }
        })
        return {
            user: { userId, email },
            tokens
        }
    }

    // logout
    static logout = async (keyStore) => {
        const delKey = await KeyTokenService.removeKeyById(keyStore._id);
        console.log({ delKey });
        return delKey;
    }

    /*login 
    1-check email
    2-match password
    3-create accesstoken vs refreshtoken and save 
    4-genarate tokens
    5-get data return login
    */
    static login = async ({ email, password, refreshToken = null }) => {
        // console.log('email and password',{email, password});
        //1.
        const foundShop = await findByEmail({ email });
        if (!foundShop) throw new BadRequestError('Error: Shop not found');
        //2.
        const match = bcrypt.compare(password, foundShop.password); // tham so 1 la nguoi dung tham so 2 la mat khau cua nguoi dung
        if (!match) throw new AuthFailureError('Authentication error');
        //3.
        //bat doi xung
        const privateKey = crypto.randomBytes(64).toString('hex');
        const publicKey = crypto.randomBytes(64).toString('hex');
        //4.
        const tokens = await createTokenpair({ userId: foundShop._id, email }, publicKey, privateKey)
        await KeyTokenService.createKeyToken({
            refreshToken: tokens.refreshToken,
            privateKey, publicKey   
        })
        return {
            shop: getIntoData({ fileds: ['_id', 'name', 'email'], object: foundShop }),
            tokens
        }
    }

    static signUp = async ({ name, email, password }) => {
        // try {
        //stap 1: check email
        const holderShop = await shopModel.findOne({ email }).lean()
        if (holderShop) {
            //(../core/error.response.js)
            throw new BadRequestError('Error: Shop already registered')
        }
        const passwordHash = await bcrypt.hash(password, 10)
        const newShop = await shopModel.create({
            name, email, password: passwordHash, roles: [RoleShop.SHOP]
        })
        if (newShop) {
            //bat doi xung
            const privateKey = crypto.randomBytes(64).toString('hex');
            const publicKey = crypto.randomBytes(64).toString('hex');

            //save collection KeyStore
            console.log({ privateKey, publicKey });
            // const key = { id: newShop._id, publicKey: publicKey, privateKey: privateKey } 
            // const keyStore = createKeyToken({ id: newShop._id, publicKey: publicKey, privateKey: privateKey })
            //-----
            const keyStore = await KeyTokenService.createKeyToken(
                newShop._id, //tham so
                publicKey,
                privateKey,
            )
            console.log(`Created KeyStore Success::`, keyStore);
            if (!keyStore) {
                throw new BadRequestError('Error: Shop already registered 2')

                // return {
                //     code: 'xxxx',
                //     message: 'keyStore error'
                // }
            }

            // create token pair -> createTokenpair chuyen den file authUtils
            console.log('shop_id', newShop._id);
            console.log('email', email);
            //create token pair
            const tokens = await createTokenpair({ userId: newShop._id, email }, publicKey, privateKey)
            console.log(`Created Token Success::`, tokens);
            return {
                code: 201,
                medata: {
                    shop: getIntoData({ fileds: ['_id', 'name', 'email'], object: newShop }),
                    tokens
                }
            }
        }
        // } catch (error) {
        //     console.error(error);
        //     return {
        //         code: 'xxx',
        //         message: error.message,
        //         status: 'error'
        //     }
        // }
    }
}

module.exports = AccessService
//controller se gọi den 