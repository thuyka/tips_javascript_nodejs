'use strict'

const AccessService = require("../services/access.service");
const { OK, CREATED, SuccessResponse } = require('../core/success.response');

class AccessController {
    handlerRefreshToken = async (req, res, next) => {
        ////vs1
        // new SuccessResponse({
        //     message: "Get token success!",
        //     metadata: await AccessService.handlerRefreshToken(req.body.refreshToken)
        // }).send(res)
        ////vs2 No need accessToken
        new SuccessResponse({
            message: "Get token success!",
            metadata: await AccessService.handlerRefreshTokenV2({
                refreshToken: req.refreshToken,
                user: req.user,
                keyStore: req.keyStore  //keyStore la authenticity khi gan gtrj success 
            })
        }).send(res)
    }

    logout = async (req, res, next) => {
        new SuccessResponse({
            message: "Logged Out Successfully",
            metadata: await AccessService.logout(req.keyStore) //keyStore la authenticity khi gan gtrj success 
        }).send(res)
    }
    
    login = async (req, res, next) => {
        new SuccessResponse({
            metadata: await AccessService.login(req.body)
        }).send(res)
    }
    signUp = async (req, res, next) => {
        // return res.status(200).json({
        //     message: "Sign Up Successful",
        //     metadata:
        // })
        // try { có eror.response không cần sử dụng try-catchcatch
        //     console.log(`[P]::signUp::`, req.body);
        // //return res.status(201).json(await AccessService.signUp(req.body))
        // } catch (error) {
        //     next(error);
        // }
        new CREATED({
            message: 'Registered OK!',
            metadata: await AccessService.signUp(req.body),
            options: {
                limit: 10
            }
        }).send(res);
    }
}

module.exports = new AccessController()
// exexp ra doi tuong