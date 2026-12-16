const express = require("express");
const config = require("../config");
const { redisClient } = require("../redis");

const router = express.Router();

// GET /products?limit=10&skip=0
router.get("/", async (req, res, next) => {
  const startedAt = process.hrtime.bigint();

  try {
    const limit = Number.parseInt(req.query.limit, 10) || 10;
    const skip = Number.parseInt(req.query.skip, 10) || 0;

    if (!Number.isInteger(limit) || limit < 1 || limit > 100 ||
        !Number.isInteger(skip) || skip < 0) {
      return res.status(400).json({
        error: "Paramètres invalides : limit doit être entre 1 et 100 et skip doit être positif."
      });
    }

    // La clé tient compte de l'URL complète, donc de limit et skip.
    const cacheKey = `products:${req.originalUrl}`;
    const cachedValue = await redisClient.get(cacheKey);

    let result;
    let cache;

    if (cachedValue) {
      result = JSON.parse(cachedValue);
      cache = "HIT";
    } else {
      const productsCollection = req.app.locals.db.collection("products");
      const [products, total] = await Promise.all([
        productsCollection.find({})
          .sort({ id: 1 })
          .skip(skip)
          .limit(limit)
          .toArray(),
        productsCollection.countDocuments()
      ]);

      result = { products, total, limit, skip };
      await redisClient.set(cacheKey, JSON.stringify(result), {
        EX: config.cacheTtl
      });
      cache = "MISS";
    }

    const durationMs = Number(process.hrtime.bigint() - startedAt) / 1e6;

    return res.json({
      ...result,
      cache,
      duration: `${durationMs.toFixed(2)} ms`
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
