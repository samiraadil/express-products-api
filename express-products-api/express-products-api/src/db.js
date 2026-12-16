const { MongoClient } = require("mongodb");
const config = require("./config");

const client = new MongoClient(config.mongoUri);

async function connectMongo() {
  await client.connect();
  console.log("Connected to MongoDB");
  return client.db(config.mongoDb);
}

module.exports = { connectMongo };
