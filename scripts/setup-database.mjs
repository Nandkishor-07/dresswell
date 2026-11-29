import { MongoClient } from "mongodb";

const uri = process.env.MONGODB_URI;
const dbName = process.env.MONGODB_DB;

if (!uri || !dbName) {
  throw new Error("Missing MONGODB_URI or MONGODB_DB environment variable.");
}

const client = new MongoClient(uri, {
  appName: "dresswell-database-setup",
  serverSelectionTimeoutMS: 5000,
});

const indexPlan = [
  {
    collection: "users",
    indexes: [
      {
        key: { email: 1 },
        options: {
          unique: true,
          name: "uq_users_email",
        },
      },
    ],
  },
  {
    collection: "verificationTokens",
    indexes: [
      {
        key: { tokenHash: 1 },
        options: {
          unique: true,
          name: "uq_verificationTokens_tokenHash",
        },
      },
      {
        key: { expiresAt: 1 },
        options: {
          expireAfterSeconds: 0,
          name: "ttl_verificationTokens",
        },
      },
    ],
  },
  {
    collection: "passwordResetTokens",
    indexes: [
      {
        key: { tokenHash: 1 },
        options: {
          unique: true,
          name: "uq_passwordResetTokens_tokenHash",
        },
      },
      {
        key: { expiresAt: 1 },
        options: {
          expireAfterSeconds: 0,
          name: "ttl_passwordResetTokens",
        },
      },
    ],
  },
  {
    collection: "userProfiles",
    indexes: [
      {
        key: { authUserId: 1 },
        options: { unique: true, name: "uq_userProfiles_authUserId" },
      },
    ],
  },
  {
    collection: "categories",
    indexes: [
      {
        key: { slug: 1 },
        options: { unique: true, name: "uq_categories_slug" },
      },
      {
        key: { parentId: 1, status: 1, sortOrder: 1 },
        options: { name: "ix_categories_parent_status_sort" },
      },
    ],
  },
  {
    collection: "brands",
    indexes: [
      {
        key: { slug: 1 },
        options: { unique: true, name: "uq_brands_slug" },
      },
      {
        key: { status: 1, sortOrder: 1 },
        options: { name: "ix_brands_status_sort" },
      },
    ],
  },
  {
    collection: "taxonomyValues",
    indexes: [
      {
        key: { groupKey: 1, slug: 1 },
        options: { unique: true, name: "uq_taxonomy_group_slug" },
      },
      {
        key: { groupKey: 1, status: 1, sortOrder: 1 },
        options: { name: "ix_taxonomy_group_status_sort" },
      },
    ],
  },
  {
    collection: "sizeOptions",
    indexes: [
      {
        key: { categoryIds: 1, sizeSystem: 1, status: 1 },
        options: { name: "ix_sizes_category_system_status" },
      },
    ],
  },
  {
    collection: "products",
    indexes: [
      {
        key: { slug: 1 },
        options: { unique: true, name: "uq_products_slug" },
      },
      {
        key: { publicationStatus: 1, status: 1, categoryId: 1 },
        options: { name: "ix_products_publication_category" },
      },
      {
        key: { brandId: 1, publicationStatus: 1, status: 1 },
        options: { name: "ix_products_brand_publication" },
      },
    ],
  },
  {
    collection: "wardrobeItems",
    indexes: [
      {
        key: { userId: 1, status: 1 },
        options: { name: "ix_wardrobe_user_status" },
      },
      {
        key: { userId: 1, categoryId: 1 },
        options: { name: "ix_wardrobe_user_category" },
      },
      {
        key: { userId: 1, updatedAt: -1 },
        options: { name: "ix_wardrobe_user_updated" },
      },
      {
        key: { userId: 1, createdAt: -1 },
        options: { name: "ix_wardrobe_user_created" },
      },
    ],
  },
  {
    collection: "outfits",
    indexes: [
      {
        key: { userId: 1, updatedAt: -1 },
        options: { name: "ix_outfits_user_updated" },
      },
      {
        key: { userId: 1, status: 1 },
        options: { name: "ix_outfits_user_status" },
      },
    ],
  },
  {
    collection: "collections",
    indexes: [
      {
        key: { userId: 1, slug: 1 },
        options: { unique: true, name: "uq_collections_user_slug" },
      },
    ],
  },
  {
    collection: "outfitGenerationSessions",
    indexes: [
      {
        key: { expiresAt: 1 },
        options: {
          expireAfterSeconds: 0,
          name: "ttl_generation_sessions",
        },
      },
    ],
  },
  {
    collection: "outfitShares",
    indexes: [
      {
        key: { tokenHash: 1 },
        options: { unique: true, name: "uq_outfitShares_tokenHash" },
      },
      {
        key: { ownerUserId: 1, createdAt: -1 },
        options: { name: "ix_shares_owner_created" },
      },
      {
        key: { outfitId: 1, status: 1 },
        options: { name: "ix_shares_outfit_status" },
      },
      {
        key: { expiresAt: 1 },
        options: { name: "ix_shares_expiresAt" },
      },
    ],
  },
  {
    collection: "assets",
    indexes: [
      {
        key: { bucket: 1, storageKey: 1 },
        options: { unique: true, name: "uq_assets_bucket_storageKey" },
      },
      {
        key: { ownerUserId: 1, status: 1 },
        options: { name: "ix_assets_owner_status" },
      },
      {
        key: { status: 1, createdAt: 1 },
        options: { name: "ix_assets_status_created" },
      },
    ],
  },
  {
    collection: "avatarModels",
    indexes: [
      {
        key: { status: 1 },
        options: { name: "ix_avatarModels_status" },
      },
    ],
  },
  {
    collection: "garment3DAssets",
    indexes: [
      {
        key: { productId: 1, status: 1 },
        options: { name: "ix_garmentAssets_product_status" },
      },
      {
        key: { avatarModelIds: 1, status: 1 },
        options: { name: "ix_garmentAssets_avatar_status" },
      },
      {
        key: { slot: 1, status: 1 },
        options: { name: "ix_garmentAssets_slot_status" },
      },
    ],
  },
  {
    collection: "adminInvitations",
    indexes: [
      {
        key: { tokenHash: 1 },
        options: { unique: true, name: "uq_adminInvitations_tokenHash" },
      },
      {
        key: { email: 1, status: 1 },
        options: { name: "ix_adminInvitations_email_status" },
      },
    ],
  },
  {
    collection: "auditLogs",
    indexes: [
      {
        key: { createdAt: -1 },
        options: { name: "ix_auditLogs_created" },
      },
      {
        key: { actorUserId: 1, createdAt: -1 },
        options: { name: "ix_auditLogs_actor_created" },
      },
      {
        key: { entityType: 1, entityId: 1, createdAt: -1 },
        options: { name: "ix_auditLogs_entity_created" },
      },
    ],
  },
];

async function setupDatabase() {
  try {
    console.log("Connecting to MongoDB Atlas...");

    await client.connect();

    const db = client.db(dbName);

    await db.command({ ping: 1 });

    console.log(`Connected to database: ${dbName}`);
    console.log("Starting index provisioning...\n");

    for (const collectionPlan of indexPlan) {
      const collection = db.collection(collectionPlan.collection);

      console.log(`Processing: ${collectionPlan.collection}`);

      for (const index of collectionPlan.indexes) {
        const indexName = await collection.createIndex(
          index.key,
          index.options,
        );

        console.log(`  Created/verified: ${indexName}`);
      }
    }

    console.log("\nDatabase setup completed successfully.");
    console.log(`Database: ${dbName}`);
    console.log(`Collections processed: ${indexPlan.length}`);
  } catch (error) {
    console.error("\nDatabase setup failed:", error);
    process.exitCode = 1;
  } finally {
    await client.close();
  }
}

setupDatabase();
