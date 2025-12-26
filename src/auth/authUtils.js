'use strict'
//tao ra access token vs refesh token ()
const JWT = require('jsonwebtoken');
const logger = require('../utils/logger');

const asyncHandler = require('../helpers/asyncHandler');
const { AuthFailureError, NotFoundError } = require('../core/error.response');
const HEADER = {
    API_KEY: 'x-api-key',
    CLIENT_ID: 'x-client-id',   //id shop
    AUTHORIZATION: 'authorization',  //access token
    REFRESHTOKEN: 'refreshtoken'  //refresh token Vs2
}
//service - logout
const { findByUserId } = require('../services/keyToken.service');

const createTokenpair = async (payload, publicKey, privateKey) => {
    try {
        const accessToken = JWT.sign(payload, publicKey, {
            // algorithm: 'RS256',
            expiresIn: '2 days'
        })
        const refreshToken = JWT.sign(payload, privateKey, {
            // algorithm: 'RS256',
            expiresIn: '7 days'
        })

        JWT.verify(accessToken, publicKey, (err, decode) => {
            if (err) {
                console.error(`error verify`, err)
            } else {
                console.log(`decode verify`, decode);
            }
        })
        return { accessToken, refreshToken }
    } catch (error) {
        console.log('Error when creating token pair:', error);

    }
}
//logout de cho middleware
const authentication = asyncHandler(async (req, res, next) => {
    /**
     1- check userId missing
     2- get accessToken
     3- verify accessToken
     4- check user in DB
     5- check keStore with this userId
     6- ok all -> return next()
     */
    const userId = req.headers[HEADER.CLIENT_ID]
    if (!userId) throw new AuthFailureError('Invalid Request');
    //2.
    const keyStore = await findByUserId(userId)
    if (!keyStore) throw new NotFoundError('Not found KeyStore');
    //3.
    const accessToken = req.headers[HEADER.AUTHORIZATION]
    if (!accessToken) throw new AuthFailureError('Invalid Request');
    try {

        const decodeUser = JWT.verify(accessToken, keyStore.publicKey);
        if (userId !== decodeUser.userId) throw new AuthFailureError('Invalid UserId');
        req.keyStore = keyStore;    //logout access.controller.js chuyen den keyStore
        req.user = decodeUser;  //giai ma code productControoler {userId, email}
        return next()
    } catch (error) {
        throw error;
    }
})
//logout de cho middleware vs2
const authenticationV2 = asyncHandler(async (req, res, next) => {
    /**
     1- check userId missing
     2- get accessToken
     3- verify accessToken
     4- check user in DB
     5- check keStore with this userId
     6- ok all -> return next()
     */
    const userId = req.headers[HEADER.CLIENT_ID]
    if (!userId) throw new AuthFailureError('Invalid Request');
    //2.
    const keyStore = await findByUserId(userId)
    if (!keyStore) throw new NotFoundError('Not found KeyStore');
    //3.
    if(req.headers[HEADER.REFRESHTOKEN]) {
        try {
            const refreshToken = req.headers[HEADER.REFRESHTOKEN]
            const decodeUser = JWT.verify(refreshToken, keyStore.privateKey);
            if (userId !== decodeUser.userId) throw new AuthFailureError('Invalid UserId');
            req.keyStore = keyStore;    //logout access.controller.js chuyen den keyStore
            req.user = decodeUser;  //giai ma code productControoler {userId, email}
            req.refreshToken = refreshToken;  
            return next()
        } catch (error) {
            throw error;
        }
    }
    const accessToken = req.headers[HEADER.AUTHORIZATION]
    if (!accessToken) throw new AuthFailureError('Invalid Request');
    try {
        const decodeUser = JWT.decode(accessToken, keyStore.publicKey);
        if (userId !== decodeUser.userId) throw new AuthFailureError('Invalid UserId');
        req.keyStore = keyStore;    //logout access.controller.js chuyen den keyStore
        req.user = decodeUser;  //giai ma code productControoler {userId, email}
        logger.info(`[P]::authenticationV2::`, req.user.userId);
        return next()
    } catch (error) {
        throw error;
    }
})
//refresh token
const verifyJWT = async (token, keySecret) => {
    return await JWT.verify(token, keySecret);
}


module.exports = { createTokenpair, authentication, authenticationV2, verifyJWT }

