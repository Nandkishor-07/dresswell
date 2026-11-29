
import { MongoClient, type Db } from "mongodb";

const options = {
  maxPoolSize: 10,
  minPoolSize: 0,
  serverSelectionTimeoutMS: 5000,
  appName: "dresswell",
};

const globalForMongo = globalThis as typeof globalThis & {
  _mongoClientPromise?: Promise<MongoClient>;
};

let clientPromise: Promise<MongoClient> | undefined;

function getClientPromise(): Promise<MongoClient> {
  if (process.env.NODE_ENV === "development") {
    if (!globalForMongo._mongoClientPromise) {
      const uri = process.env.MONGODB_URI;

      if (!uri) {
        throw new Error("Please define MONGODB_URI in your environment");
      }

      const client = new MongoClient(uri, options);
      globalForMongo._mongoClientPromise = client.connect();
    }

    return globalForMongo._mongoClientPromise;
  }

  if (!clientPromise) {
    const uri = process.env.MONGODB_URI;

    if (!uri) {
      throw new Error("Please define MONGODB_URI in your environment");
    }

    const client = new MongoClient(uri, options);
    clientPromise = client.connect();
  }

  return clientPromise;
}

export async function getMongoClient(): Promise<MongoClient> {
  return getClientPromise();
}

export async function getDb(): Promise<Db> {
  const dbName = process.env.MONGODB_DB;

  if (!dbName) {
    throw new Error("Please define MONGODB_DB in your environment");
  }

  const client = await getMongoClient();

  return client.db(dbName);
}
