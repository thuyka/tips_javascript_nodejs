const winston = require('winston');

const logger = winston.createLogger({
    level: 'info', // Các mức: error, warn, info, http, verbose, debug, silly
    format: winston.format.combine(
        winston.format.timestamp(),
        winston.format.errors({ stack: true }), // Log cả stack trace
        winston.format.printf(({ timestamp, level, message, stack }) => {
            return stack
                ? `${ timestamp } [${ level.toUpperCase() }]: ${ message } \n${ stack }`
                : `${ timestamp } [${ level.toUpperCase() }]: ${ message }`;
        }),
    ),
transports: [
    new winston.transports.Console(), // Hiển thị log trên console
    new winston.transports.File({ filename: 'error.log', level: 'error' }), // Ghi lỗi vào error.log
    new winston.transports.File({ filename: 'app.log' }), // Ghi log chung vào app.log
],
});

module.exports = logger;
