import { betterAuth } from "better-auth";
import { MongoClient, type Db } from "mongodb";
import { mongodbAdapter } from "@better-auth/mongo-adapter";
import { jwt } from "better-auth/plugins";

const MONGODB_URI = process.env.MONGODB_URI as string;
const DB_NAME = "rentora";

/*
 * The driver closes a MongoClient for good the moment connect() fails, and it
 * never retries on that instance. So we own the connection ourselves: a failed
 * attempt rejects OUR promise, we drop that client, and the next request builds
 * a fresh one. Nothing internal to the driver is used.
 */
let client: MongoClient | null = null;

function connectClient(): MongoClient {
  if (client) return client;

  const fresh = new MongoClient(MONGODB_URI, { serverSelectionTimeoutMS: 10000 });
  client = fresh;

  void fresh.connect().catch((error: Error) => {
    console.error(`[mongo] connect failed (${error.name}); discarded that client.`);
    // Only drop it if a newer client has not replaced it in the meantime.
    if (client === fresh) client = null;
  });

  return fresh;
}

/*
 * Better Auth keeps these two handles for the whole life of the process, so
 * they are routed through connectClient() instead of pointing at one fixed
 * client. The adapter only ever calls collection(), startSession() and db().
 */
const db = {
  collection: (name: string) => connectClient().db(DB_NAME).collection(name),
} as unknown as Db;

const mongoClient = {
  startSession: () => connectClient().startSession(),
  db: (name?: string) => connectClient().db(name ?? DB_NAME),
} as unknown as MongoClient;


export const auth = betterAuth({
  baseURL: process.env.BETTER_AUTH_URL,
  secret: process.env.BETTER_AUTH_SECRET,

  emailAndPassword: {
    enabled: true,
  },

  plugins: [
    jwt({
      jwt: {
        definePayload: ({ user }) => ({
          id: user.id,
          email: user.email,
          role: user.role,
        }),
      },
    }),
  ],

  user: {
    additionalFields: {
      role: {
        type: "string",
        input: false,
        defaultValue: "customer",
      },
      phone: {
        type: "string",
        input: true,
        defaultValue: "",
      },
      address: {
        type: "string",
        input: true,
        defaultValue: "",
      },
    },
  },

  database: mongodbAdapter(db, {
    client: mongoClient,
  }),
});
