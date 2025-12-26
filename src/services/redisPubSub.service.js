const Redis = require('redis');

class RedisPubSubService {
    constructor() {
        this.subscriber = Redis.createClient();
        this.publisher = Redis.createClient();
        this.isConnected = false;
        this.connectClients();
    }

    async connectClients() {
        try {
            await this.subscriber.connect();
            await this.publisher.connect();
            this.isConnected = true;
            console.log("✅ Redis clients connected successfully!");
        } catch (error) {
            console.error("❌ Redis connection error:", error);
        }
    }

    publish(channel, message) {
        return new Promise((resolve, reject) => {
            this.publisher.publish(channel, message)
                .then(reply => resolve(reply))
                .catch(err => reject(err));
        });
    }

    subscribe(channel, callback) {
        this.subscriber.subscribe(channel, (message) => {
            callback(channel, message);
        });
    }
}

module.exports = new RedisPubSubService();
