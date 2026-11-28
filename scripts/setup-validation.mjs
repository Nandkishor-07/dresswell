
import { MongoClient } from "mongodb";

const uri = process.env.MONGODB_URI;
const dbName = process.env.MONGODB_DB;

if (!uri || !dbName) {
  throw new Error(
    "Missing MONGODB_URI or MONGODB_DB environment variable."
  );
}

const client = new MongoClient(uri, {
  appName: "dresswell-schema-validation",
  serverSelectionTimeoutMS: 5000,
});

const validators = [
  {
    collection: "userProfiles",
    schema: {
      bsonType: "object",
      required: [
        "authUserId",
        "role",
        "status",
        "createdAt",
        "updatedAt",
        "version",
      ],
      properties: {
        authUserId: { bsonType: "objectId" },
        firstName: { bsonType: ["string", "null"] },
        lastName: { bsonType: ["string", "null"] },
        displayName: { bsonType: ["string", "null"] },
        country: { bsonType: ["string", "null"] },
        role: { enum: ["user", "admin"] },
        profileCompleted: { bsonType: "bool" },
        status: { enum: ["active", "suspended", "inactive"] },
        createdAt: { bsonType: "date" },
        updatedAt: { bsonType: "date" },
        version: { bsonType: "int", minimum: 1 },
        fashionPreferences: { bsonType: "object" },
        avatarPreferences: { bsonType: "object" },
        measurements: { bsonType: ["object", "null"] },
      },
    },
  },
  {
    collection: "categories",
    schema: {
      bsonType: "object",
      required: [
        "name",
        "slug",
        "sortOrder",
        "status",
        "createdAt",
        "updatedAt",
        "version",
      ],
      properties: {
        name: { bsonType: "string", minLength: 1 },
        slug: { bsonType: "string", minLength: 1 },
        parentId: { bsonType: ["objectId", "null"] },
        description: { bsonType: ["string", "null"] },
        imageAssetId: { bsonType: ["objectId", "null"] },
        sortOrder: { bsonType: "int" },
        status: { enum: ["active", "inactive"] },
        createdAt: { bsonType: "date" },
        updatedAt: { bsonType: "date" },
        version: { bsonType: "int", minimum: 1 },
        deletedAt: { bsonType: ["date", "null"] },
        deletedBy: { bsonType: ["objectId", "null"] },
      },
    },
  },
  {
    collection: "brands",
    schema: {
      bsonType: "object",
      required: [
        "name",
        "slug",
        "status",
        "sortOrder",
        "createdAt",
        "updatedAt",
        "version",
      ],
      properties: {
        name: { bsonType: "string", minLength: 1 },
        slug: { bsonType: "string", minLength: 1 },
        description: { bsonType: ["string", "null"] },
        logoAssetId: { bsonType: ["objectId", "null"] },
        website: { bsonType: ["string", "null"] },
        styleTags: {
          bsonType: "array",
          items: { bsonType: "string" },
        },
        occasionTags: {
          bsonType: "array",
          items: { bsonType: "string" },
        },
        categoryIds: {
          bsonType: "array",
          items: { bsonType: "objectId" },
        },
        status: { enum: ["active", "inactive"] },
        sortOrder: { bsonType: "int" },
        createdAt: { bsonType: "date" },
        updatedAt: { bsonType: "date" },
        version: { bsonType: "int", minimum: 1 },
        deletedAt: { bsonType: ["date", "null"] },
        deletedBy: { bsonType: ["objectId", "null"] },
      },
    },
  },
  {
    collection: "taxonomyValues",
    schema: {
      bsonType: "object",
      required: [
        "groupKey",
        "name",
        "slug",
        "sortOrder",
        "status",
        "createdAt",
        "updatedAt",
        "version",
      ],
      properties: {
        groupKey: {
          enum: ["color", "style", "occasion", "fabric", "fit", "season"],
        },
        name: { bsonType: "string", minLength: 1 },
        slug: { bsonType: "string", minLength: 1 },
        description: { bsonType: ["string", "null"] },
        parentId: { bsonType: ["objectId", "null"] },
        applicableCategoryIds: {
          bsonType: "array",
          items: { bsonType: "objectId" },
        },
        metadata: { bsonType: "object" },
        sortOrder: { bsonType: "int" },
        status: { enum: ["active", "inactive"] },
        createdAt: { bsonType: "date" },
        updatedAt: { bsonType: "date" },
        version: { bsonType: "int", minimum: 1 },
        deletedAt: { bsonType: ["date", "null"] },
        deletedBy: { bsonType: ["objectId", "null"] },
      },
    },
  },
  {
    collection: "sizeOptions",
    schema: {
      bsonType: "object",
      required: [
        "label",
        "sizeSystem",
        "categoryIds",
        "normalizedValue",
        "sortOrder",
        "status",
        "createdAt",
        "updatedAt",
        "version",
      ],
      properties: {
        label: { bsonType: "string", minLength: 1 },
        sizeSystem: {
          enum: ["alpha", "numeric", "uk", "eu", "us", "one_size"],
        },
        categoryIds: {
          bsonType: "array",
          minItems: 1,
          items: { bsonType: "objectId" },
        },
        normalizedValue: { bsonType: "string" },
        sortOrder: { bsonType: "int" },
        status: { enum: ["active", "inactive"] },
        createdAt: { bsonType: "date" },
        updatedAt: { bsonType: "date" },
        version: { bsonType: "int", minimum: 1 },
      },
    },
  },
];

async function setupValidation() {
  try {
    console.log("Connecting to MongoDB Atlas...");

    await client.connect();

    const db = client.db(dbName);

    await db.command({ ping: 1 });

    console.log(`Connected to database: ${dbName}`);
    console.log("Applying JSON Schema validators...\n");

    for (const item of validators) {
      console.log(`Applying validation: ${item.collection}`);

      await db.command({
        collMod: item.collection,
        validator: {
          $jsonSchema: item.schema,
        },
        validationLevel: "strict",
        validationAction: "error",
      });

      console.log(`  Validation enabled: ${item.collection}`);
    }

    console.log("\nSchema validation completed successfully.");
    console.log(`Collections validated: ${validators.length}`);
  } catch (error) {
    console.error("\nSchema validation failed:", error);
    process.exitCode = 1;
  } finally {
    await client.close();
  }
}

setupValidation();
