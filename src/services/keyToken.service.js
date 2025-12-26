'use strict'

const keytokenModel = require('../models/keyToken.model');
const { Types } = require('mongoose');
class KeyTokenService {
    static createKeyToken = async (userId, publicKey, privateKey, refreshToken) => {
        try {
            //lv0
            // const tokens = await keytokenModel.create({
            //     user: userId,
            //     publicKey,
            //     privateKey
            // })
            // return tokens ? tokens.publicKey : null;

            //lvxx
            const fitler = {
                user: userId
            }, update = {
                publicKey: publicKey,
                privateKey: privateKey,
                refreshTokenUsed: [],
                refreshToken
            }, options = { upsert: true, new: true }

            // const filter = {
            //     user: userId,
            //     publicKey: { publicKey },
            //     private: { private }
            // }

            const tokens = await keytokenModel.findOneAndUpdate(fitler, update, options);
            // console.log("logTokenType", typeof tokens);
            return tokens ? tokens.publicKey : null;
        } catch (error) {
            return error
        }
    }
    //logout
    static findByUserId = async (userId) => {
        return await keytokenModel.findOne({ user: new Types.ObjectId(userId)});
    }
    static removeKeyById = async (id) => {
        return await keytokenModel.findByIdAndDelete(id);
    }
    //refresh token
    static findByRefreshTokenUsed = async (refreshToken) => {
        return await keytokenModel.findOne({ refreshTokensUsed: refreshToken }).lean();
    }
    static findByRefreshToken = async (refreshToken) => {
        return await keytokenModel.findOne({ refreshToken });
    }
    static deleteKeyById = async (userId) => {
        return await keytokenModel.deleteOne({ user: userId })
    }
}

module.exports = KeyTokenService