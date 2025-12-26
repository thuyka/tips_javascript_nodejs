'use strict';
const InventoryService = require('../services/inventory.service');
const { SuccessResponse } = require('../core/success.response');

class InventoryController {
    addStockToInventory = async (req, res, next) => {
        new SuccessResponse({
            message: 'Created new inventory success',
            metadata: await InventoryService.addStockToInventory(req.body)
        }).send(res);
    }
}

module.exports = new InventoryController();

//viet ra controller -> router