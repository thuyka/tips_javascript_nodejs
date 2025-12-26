// // "product_name": "new jeans",
// // "product_thumb": "product_thumb",
// // "product_description": "high=quality demin jeans",
// // "product_price": 50,
// // "product_quantity": 5,
// // "product_type": "Clothing",
// // "product_shop": ,
// // "product_attributes": {
// //   "brand": "Nike",
// //   "size": "M",
// //   "material": "polyester",
// // } 




// const { createClient } = require('redis');

// const redisClient = createClient();

// redisClient.on('error', (err) => console.log('Redis Error:', err));

// (async () => {
//     await redisClient.connect(); // Kết nối Redis

//     // Đặt khóa với giá trị nếu chưa tồn tại
//     const setNXResult = await redisClient.setNX('my-key', 'some-value');

//     // Đặt thời gian hết hạn cho khóa
//     const expireResult = await redisClient.pExpire('my-key', 1000); // 1000ms (1s)

//     console.log({ setNXResult, expireResult });

//     await redisClient.quit();
// })();



// 'use strict';

// const redis = require('redis');
// const { promisify } = require('util');
// const { reservationInventory } = require('../models/repositories/inventory.repo');
// const redisClient = redis.createClient();

// const pexpire = promisify(redisClient.pExpire).bind(redisClient);
// const setnxAsync = promisify(redisClient.setnxAsync).bind(redisClient);

// const acquireLock = async (productId, quantity, cartId) => {
//     const key = `Lock_v2023_${productId}`
//     const retryTimes = 10;
//     const expireTime = 3000;    // 3 seconds tam locked
//     for (let i = 0; i < retryTimes.length; i++) {
//         //tao 1 key, chuyen vao thanh toan
//         const result = await setnxAsync(key, expireTime)
//         console.log(`result:::`, result);
//         if (result === 1) {
//             //thao tac voi inventory
//             const isReversation = await reservationInventory({productId, quantity, cartId});
//             if(isReversation.modifiedCount) {
//                 await pexpire(key, expireTime)  //khoa nay se duoc giai phong trong vong 3s
//                 return key;
//             }
//             return null;
//         } else {
//             await new Promise((resolve) => setTimeout(resolve, 50))
//         }

//     }
//     //chuyen sang checkout.service de ap dung khoa
// }
// //giai phong cai log de tiep tuc mua hang
// const releaseLock = async keyLock => {
//     const delAsyncKey = promisify(redisClient.del).bind(redisClient)
//     return await delAsyncKey(keyLock);
// }

// module.exports = {
//     acquireLock,
//     releaseLock,
//     //thao tac voi inventory, tao funcion inven.repo 
// }




// const { createClient } = require('redis');

// const redisClient = createClient();

// redisClient.on('error', (err) => console.log('Redis Error:', err));

// (async () => {
//     await redisClient.connect(); // Kết nối Redis

//     // Đặt khóa với giá trị nếu chưa tồn tại
//     const setNXResult = await redisClient.setNX('my-key', 'some-value');

//     // Đặt thời gian hết hạn cho khóa
//     const expireResult = await redisClient.pExpire('my-key', 1000); // 1000ms (1s)

//     console.log({ setNXResult, expireResult });

//     await redisClient.quit();
// })();
