import { betterAuth } from "better-auth";
import { MongoClient, type Db } from "mongodb";
import { mongodbAdapter } from "@better-auth/mongo-adapter";
import { jwt } from "better-auth/plugins";

const MONGODB_URI = process.env.MONGODB_URI as string;
const DB_NAME = "rentora";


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

  socialProviders: {
    google: {
      clientId: process.env.GOOGLE_CLIENT_ID as string,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET as string,
    },
  },

  account: {
    accountLinking: {
      /*
       * This app never verifies emails (by design), so every password-created
       * row has emailVerified: false. Better Auth refuses to link a Google
       * identity to such a row unless this gate is lowered, and users would
       * hit "account not linked" the first time they press Continue with
       * Google. Google already proved ownership of the address, so linking
       * here is safe for our own users — the trade-off is the usual
       * unverified-pre-registration one, which is inherent to shipping
       * without email verification.
       */
      requireLocalEmailVerified: false,
      trustedProviders: ["google"],
    },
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
