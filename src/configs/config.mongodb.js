'use strict'
//lv0
// const config = {
//     app: {
//         port:3000
//     },
//     db: {
//         host: 'localhost',
//         port: 27017,
//         name: 'db'
//     }
// }

// lv1
const dev = {
    app: {
        port: process.env.DEV_APP_PORT || 3052
    },
    db: {
        host: process.env.DEV_APP_HOST || 'localhost',
        port: process.env.DEV_APP_PORT || 27017,
        name: process.env.DEV_APP_NAME || 'shopDev'
    }
}

const production = {
    app: {
        port: process.env.PRODUCION_APP_PORT || 3000
    },
    db: {
        host: process.env.PRODUCION_DB_HOST || 'localhost',
        port: process.env.PRODUCION_DB_PORT || 27017,
        name: process.env.PRODUCION_DB_NAME || 'shopProduct'
    }
}


const config = {dev, production};
const env = process.env.NODE_ENV || 'dev';
// console.log(config[env], env);

module.exports = config[env];