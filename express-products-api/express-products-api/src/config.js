require("dotenv").config();

module.exports = {
  port: Number(process.env.PORT) || 3000,
  mongoUri: process.env.MONGODB_URI || "mongodb://127.0.0.1:27017",
  mongoDb: process.env.MONGODB_DB || "products_api",
  redisUrl: process.env.REDIS_URL || "redis://127.0.0.1:6379",
  cacheTtl: Number(process.env.CACHE_TTL_SECONDS) || 60
};
