import { MongoClient } from "mongodb";

const uri =
  "mongodb+srv://sahadeepika2005_db_user:Dinodex12345@dinodex.y8xtkt0.mongodb.net/?appName=dinodex";

console.log("Starting...");

const client = new MongoClient(uri);

try {
  console.log("Connecting...");
  await client.connect();
  console.log("✅ Connected successfully!");
} catch (err) {
  console.error(err);
} finally {
  await client.close();
}