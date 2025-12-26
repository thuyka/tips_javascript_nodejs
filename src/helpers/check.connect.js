'use strict'

const mongoose = require('mongoose');
const os = require('os');
const process = require('process');
const _SECONDS = 5000;
//count connect
const countConnect = () => {
    const numConnection = mongoose.connections.length
    console.log(`Number of connection::${numConnection}`);

}
//check overload
const checkOverload = () => {
    setInterval(() => {
        const numConnection = mongoose.connections.length
        const numCores = os.cpus().length;
        const memoryUsage = process.memoryUsage().rss;
        //example maxium num of connection basedon num osf corres
        const maxConnections = numCores * 5;
        // console.log(`Active connections::${numConnection}`);  
        // console.log(`Memory usage::${memoryUsage / 1024 / 1024} MB`);
        
        if(numConnection > maxConnections) {
            console.log(`CConnection overload detected!`);
            //notyfy.send(....)
        }
    }, _SECONDS)    //monitor every 5 seconds
}
module.exports = { countConnect, checkOverload }

