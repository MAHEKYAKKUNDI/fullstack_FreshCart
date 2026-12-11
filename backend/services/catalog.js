import Product from "../models/Product.js";
import Category from "../models/Category.js";
import Coupon from "../models/Coupon.js";
import CatalogState from "../models/CatalogState.js";
import { products, categories, coupons } from "../../frontend/src/freshcart/data/catalog.js";

export async function syncProductCatalog() {
  const seedKey = "freshcart-default-catalog-v1";
  if (await CatalogState.exists({ key: seedKey })) return;

  const operations = products.map((product) => ({
    updateOne: {
      filter: { id: product.id },
      update: { $setOnInsert: product },
      upsert: true,
    },
  }));

  if (operations.length) await Product.bulkWrite(operations);
  const categoryOperations = categories.map((category) => ({
    updateOne: { filter: { slug: category.slug }, update: { $setOnInsert: category }, upsert: true },
  }));
  if (categoryOperations.length) await Category.bulkWrite(categoryOperations);
  const couponOperations = coupons.map((coupon) => ({
    updateOne: { filter: { code: coupon.code }, update: { $setOnInsert: { ...coupon, active: true } }, upsert: true },
  }));
  if (couponOperations.length) await Coupon.bulkWrite(couponOperations);
  await CatalogState.updateOne({ key: seedKey }, { $setOnInsert: { key: seedKey, seededAt: new Date() } }, { upsert: true });
  console.log(`FreshCart catalog synced (${operations.length} products, ${categoryOperations.length} categories, ${couponOperations.length} offers).`);
}
