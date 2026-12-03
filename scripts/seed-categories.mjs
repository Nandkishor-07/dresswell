
import { MongoClient } from "mongodb";

const uri = process.env.MONGODB_URI;
const dbName = process.env.MONGODB_DB;

if (!uri || !dbName) {
  throw new Error("Missing MONGODB_URI or MONGODB_DB.");
}

const client = new MongoClient(uri, {
  appName: "dresswell-category-seed",
});

const categories = [
  // Root categories
  {
    name: "Clothing",
    slug: "clothing",
    parentSlug: null,
    description: "Menswear clothing",
    sortOrder: 10,
  },
  {
    name: "Footwear",
    slug: "footwear",
    parentSlug: null,
    description: "Mens footwear",
    sortOrder: 20,
  },
  {
    name: "Accessories",
    slug: "accessories",
    parentSlug: null,
    description: "Menswear accessories",
    sortOrder: 30,
  },

  // Clothing
  {
    name: "Shirts",
    slug: "shirts",
    parentSlug: "clothing",
    description: "Casual and formal shirts",
    sortOrder: 10,
  },
  {
    name: "T-shirts",
    slug: "t-shirts",
    parentSlug: "clothing",
    description: "Everyday and casual T-shirts",
    sortOrder: 20,
  },
  {
    name: "Trousers",
    slug: "trousers",
    parentSlug: "clothing",
    description: "Formal and casual trousers",
    sortOrder: 30,
  },
  {
    name: "Jeans",
    slug: "jeans",
    parentSlug: "clothing",
    description: "Denim jeans",
    sortOrder: 40,
  },
  {
    name: "Jackets",
    slug: "jackets",
    parentSlug: "clothing",
    description: "Casual and layering jackets",
    sortOrder: 50,
  },
  {
    name: "Blazers",
    slug: "blazers",
    parentSlug: "clothing",
    description: "Formal and smart-casual blazers",
    sortOrder: 60,
  },
  {
    name: "Knitwear",
    slug: "knitwear",
    parentSlug: "clothing",
    description: "Sweaters and knitwear",
    sortOrder: 70,
  },
  {
    name: "Shorts",
    slug: "shorts",
    parentSlug: "clothing",
    description: "Casual and summer shorts",
    sortOrder: 80,
  },

  // Footwear
  {
    name: "Sneakers",
    slug: "sneakers",
    parentSlug: "footwear",
    description: "Casual and lifestyle sneakers",
    sortOrder: 10,
  },
  {
    name: "Formal Shoes",
    slug: "formal-shoes",
    parentSlug: "footwear",
    description: "Formal leather and dress shoes",
    sortOrder: 20,
  },
  {
    name: "Loafers",
    slug: "loafers",
    parentSlug: "footwear",
    description: "Smart-casual and formal loafers",
    sortOrder: 30,
  },
  {
    name: "Boots",
    slug: "boots",
    parentSlug: "footwear",
    description: "Casual and dress boots",
    sortOrder: 40,
  },

  // Accessories
  {
    name: "Belts",
    slug: "belts",
    parentSlug: "accessories",
    description: "Menswear belts",
    sortOrder: 10,
  },
  {
    name: "Watches",
    slug: "watches",
    parentSlug: "accessories",
    description: "Watches and wrist accessories",
    sortOrder: 20,
  },
  {
    name: "Bags",
    slug: "bags",
    parentSlug: "accessories",
    description: "Everyday and travel bags",
    sortOrder: 30,
  },
];

async function seedCategories() {
  try {
    console.log("Connecting to MongoDB Atlas...");
    await client.connect();

    const db = client.db(dbName);
    await db.command({ ping: 1 });

    console.log(`Connected to database: ${dbName}`);

    const collection = db.collection("categories");
    const now = new Date();

    for (const category of categories) {
      let parentId = null;

      if (category.parentSlug) {
        const parent = await collection.findOne({
          slug: category.parentSlug,
        });

        if (!parent) {
          throw new Error(
            `Parent category not found: ${category.parentSlug}`
          );
        }

        parentId = parent._id;
      }

      const result = await collection.updateOne(
        { slug: category.slug },
        {
          $set: {
            name: category.name,
            slug: category.slug,
            parentId,
            description: category.description,
            imageAssetId: null,
            sortOrder: category.sortOrder,
            status: "active",
            updatedAt: now,
          },
          $setOnInsert: {
            createdAt: now,
            version: 1,
            deletedAt: null,
            deletedBy: null,
          },
        },
        { upsert: true }
      );

      if (result.upsertedCount === 1) {
        console.log(`  Added: ${category.name}`);
      } else if (result.modifiedCount === 1) {
        console.log(`  Updated: ${category.name}`);
      } else {
        console.log(`  Verified: ${category.name}`);
      }
    }

    console.log("\nCategory seed completed.");

    const activeCount = await collection.countDocuments({
      status: "active",
    });

    console.log(`Active categories: ${activeCount}`);
  } catch (error) {
    console.error("\nCategory seed failed:", error);
    process.exitCode = 1;
  } finally {
    await client.close();
  }
}

seedCategories();
