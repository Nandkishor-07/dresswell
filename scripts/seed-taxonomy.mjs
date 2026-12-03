
import { MongoClient } from "mongodb";

const uri = process.env.MONGODB_URI;
const dbName = process.env.MONGODB_DB;

// Safety: this script is intentionally restricted to the preview database.
if (dbName !== "dresswell_preview") {
  throw new Error(
    `Safety check failed. Expected dresswell_preview, received: ${dbName ?? "undefined"}`,
  );
}

if (!uri) {
  throw new Error("Missing MONGODB_URI environment variable.");
}

const taxonomyGroups = {
  color: [
    "Black",
    "White",
    "Charcoal",
    "Grey",
    "Navy",
    "Light Blue",
    "Beige",
    "Cream",
    "Taupe",
    "Brown",
    "Olive",
    "Burgundy",
  ],
  style: [
    "Classic",
    "Smart Casual",
    "Casual",
    "Formal",
    "Minimal",
    "Contemporary",
    "Old Money",
    "Streetwear",
    "Athleisure",
    "Rugged",
  ],
  occasion: [
    "Everyday",
    "Work",
    "Business",
    "Formal Event",
    "Wedding Guest",
    "Date Night",
    "Travel",
    "Weekend",
    "Party",
    "Festive",
  ],
  fabric: [
    "Cotton",
    "Linen",
    "Wool",
    "Merino Wool",
    "Denim",
    "Twill",
    "Leather",
    "Suede",
    "Cashmere",
    "Cotton Blend",
  ],
  fit: [
    "Slim",
    "Regular",
    "Relaxed",
    "Oversized",
    "Tailored",
    "Straight",
    "Tapered",
  ],
  season: [
    "All Season",
    "Spring",
    "Summer",
    "Monsoon",
    "Autumn",
    "Winter",
  ],
};

function toSlug(value) {
  return value
    .toLowerCase()
    .trim()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

async function seedTaxonomy() {
  const client = new MongoClient(uri, {
    appName: "dresswell-taxonomy-seed",
    serverSelectionTimeoutMS: 10000,
  });

  try {
    console.log("Connecting to MongoDB Atlas...");
    await client.connect();

    const db = client.db(dbName);
    await db.command({ ping: 1 });

    console.log(`Connected to database: ${dbName}`);

    const collection = db.collection("taxonomyValues");
    const now = new Date();

    let inserted = 0;
    let updated = 0;

    for (const [groupKey, values] of Object.entries(taxonomyGroups)) {
      console.log(`\nSeeding group: ${groupKey}`);

      for (const [index, name] of values.entries()) {
        const slug = toSlug(name);

        const result = await collection.updateOne(
          { groupKey, slug },
          {
            $set: {
              name,
              description: null,
              sortOrder: index + 1,
              status: "active",
              metadata: {},
              updatedAt: now,
            },
            $setOnInsert: {
              groupKey,
              slug,
              parentId: null,
              applicableCategoryIds: [],
              createdAt: now,
              version: 1,
            },
          },
          { upsert: true },
        );

        if (result.upsertedCount > 0) {
          inserted++;
          console.log(`  Added: ${name}`);
        } else if (result.modifiedCount > 0) {
          updated++;
          console.log(`  Updated: ${name}`);
        } else {
          console.log(`  Verified: ${name}`);
        }
      }
    }

    const total = await collection.countDocuments({
      groupKey: { $in: Object.keys(taxonomyGroups) },
      status: "active",
    });

    console.log("\nTaxonomy seed completed.");
    console.log(`New records: ${inserted}`);
    console.log(`Updated records: ${updated}`);
    console.log(`Active taxonomy records: ${total}`);
  } catch (error) {
    console.error("\nTaxonomy seed failed:", error);
    process.exitCode = 1;
  } finally {
    await client.close();
  }
}

seedTaxonomy();
