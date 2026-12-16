const express = require("express");
const { port } = require("./config");
const { connectMongo } = require("./db");
const { connectRedis } = require("./redis");
const productsRouter = require("./routes/products");
const seedRouter = require("./routes/seed");

async function startServer() {
  try {
    const db = await connectMongo();
    await connectRedis();

    const app = express();
    app.locals.db = db;
    app.use(express.json());

    app.get("/", (req, res) => {
      res.json({ message: "Products API is running" });
    });

    app.use("/products", productsRouter);
    app.use("/seed", seedRouter);

    app.use((error, req, res, next) => {
      console.error(error);
      res.status(500).json({ error: "Erreur interne du serveur" });
    });

    app.listen(port, () => {
      console.log(`API available at http://localhost:${port}`);
    });
  } catch (error) {
    console.error("Unable to start API:", error);
    process.exit(1);
  }
}

startServer();
