const express = require('express');

const compression = require('compression');
const morgan = require('morgan');
const { default: helmet } = require('helmet');
require('dotenv').config();
const app = express();
const logger = require('./utils/logger');

// init middwares ----------------------
app.use(morgan("dev"));   //morgan co 5 che do ("dev") ("combined") ("common") ("short") ("tiny")
app.use(compression());  //cải thiện tốc độ truyền và sử dụng băng thông bằng cách nén các file ở serverserver
app.use(helmet());
app.use(express.json())  //middleware để parse JSON);
// app.use(express.urlencoded({ extended: true }));


//ctra+tab : hoàn thiện code gợi ý
//test pub.sub redis
const productTest = require('./tests/product.test')
productTest.purchaseProduct('product:001', 10)


// init db -------------------------
require('./dbs/init.mongodb');
// const { checkOverload } = require('./helpers/check.connect')
// checkOverload();


//init router ----------------------
app.use('/', require('./routers'));


//handling error -----------------------
app.use((req, res, next) => {
    const error = new Error('Not Found');
    error.status = 404;
    next(error);
});
app.use((error, req, res, next) => {
    const statusCode = error.status || 500;
    logger.error(`Error in ${req.method} ${req.originalUrl}: ${error.message}`, {
        stack: error.stack,
    });
    res.status(statusCode).json({
        status: 'error',
        code: statusCode,
        message: error.message || 'Internal Server Error',
    });
});

module.exports = app