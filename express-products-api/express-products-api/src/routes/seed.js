const express = require("express");
const { redisClient } = require("../redis");

const router = express.Router();

// GET /seed/products : importe les produits DummyJSON sans créer de doublons.
router.get("/products", async (req, res, next) => {
  try {
    const response = await fetch("https://dummyjson.com/products?limit=0");

    if (!response.ok) {
      throw new Error(`DummyJSON a répondu avec le statut ${response.status}`);
    }

    const data = await response.json();
    const products = data.products || [];
    const collection = req.app.locals.db.collection("products");

    if (products.length > 0) {
      const operations = products.map((product) => ({
        updateOne: {
          filter: { id: product.id },
          update: { $setOnInsert: product },
          upsert: true
        }
      }));

      await collection.bulkWrite(operations, { ordered: false });
    }

    // Supprime le cache /products après l'import pour éviter les anciennes réponses.
    let cursor = "0";
    do {
      const scanResult = await redisClient.scan(cursor, {
        MATCH: "products:*",
        COUNT: 100
      });
      cursor = scanResult.cursor;
      if (scanResult.keys.length > 0) {
        await redisClient.del(scanResult.keys);
      }
    } while (cursor !== "0");

    const total = await collection.countDocuments();

    res.json({
      message: "Import terminé. Les produits déjà présents ont été conservés.",
      receivedFromDummyJSON: products.length,
      totalInDatabase: total
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
