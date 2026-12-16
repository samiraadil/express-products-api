const { createClient } = require("redis");
const config = require("./config");

const redisClient = createClient({ url: config.redisUrl });

redisClient.on("error", (error) => {
  console.error("Redis error:", error.message);
});

async function connectRedis() {
  await redisClient.connect();
  console.log("Connected to Redis");
}

module.exports = { redisClient, connectRedis };
