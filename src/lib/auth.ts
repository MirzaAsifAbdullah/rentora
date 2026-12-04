import { betterAuth } from "better-auth";
import { MongoClient } from "mongodb";
import { mongodbAdapter } from "@better-auth/mongo-adapter";
import { jwt } from "better-auth/plugins";


const client = new MongoClient(process.env.MONGODB_URI as string);
const db = client.db('rentora');

export const auth = betterAuth({
      emailAndPassword: { 
    enabled: true, 
  }, 
  plugins: [jwt()],
  user:{
    additionalFields: {
        role:{
            type:["admin","owner","customer"],
            input:false,
            defaultValue:"customer"
        },
        phone:{
            type:"string",
            input:true,
            defaultValue:""
        },
        address:{
            type:"string",
            input:true,
            defaultValue:""
        }
        
    }
  },
  database: mongodbAdapter(db, {
    client,
  }),
});