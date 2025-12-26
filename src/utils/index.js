'use strict';
const _ = require('lodash');
const mongoose = require('mongoose'); 
const convertToObjectIdMongodb = id => new mongoose.Types.ObjectId(id);

const getIntoData = ({ fileds = [], object = {} }) => {
    return _.pick(object, fileds);
}

const getSelectData = (select = []) => {
    return Object.fromEntries(select.map(field => [field, 1]));
}
const unGetSelectData = (select = []) => {
    return Object.fromEntries(select.map(field => [field, 0]));
}
const removeUndefinedObject = obj => {
    Object.keys(obj).forEach(k => {
        if (obj[k] == null) {
            delete obj[k]
        }
    })
    return obj;
}

const updateNestedObjectParser = obj => {
    console.log(`[1]::`, obj);

    const final = {}
    Object.keys(obj).forEach(k => {
        console.log(`[3]`, k) ;
        
        if (typeof obj[k] === 'object' && !Array.isArray(obj[k])) {
            const response = updateNestedObjectParser(obj[k])
            Object.keys(response).forEach(a => {
                final[`${k}.${a}`] = res[a]
            })
        }else{
            final[k] = obj[k];
        }
    })
    console.log(`[2]::`, final);
    return final
}

module.exports = {
    getIntoData,
    getSelectData,   //qua repo khai bao import 
    unGetSelectData,
    removeUndefinedObject,
    updateNestedObjectParser,
    convertToObjectIdMongodb //product.repo
    
};