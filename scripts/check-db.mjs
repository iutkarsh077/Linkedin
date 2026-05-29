import "dotenv/config";
import mongoose from "mongoose";

await mongoose.connect(process.env.MONGODB_URI);

const linkedinDb = mongoose.connection.client.db("linkedin");
const cols = await linkedinDb.listCollections().toArray();
console.log("linkedin collections:", cols.map((c) => c.name));

const count = await linkedinDb.collection("users").countDocuments();
console.log("linkedin.users document count:", count);

const testDb = mongoose.connection.client.db("test");
const testCount = await testDb.collection("users").countDocuments({
  fullName: { $exists: true },
});
console.log("test.users with fullName:", testCount);

const recent = await linkedinDb
  .collection("users")
  .find()
  .sort({ createdAt: -1 })
  .limit(3)
  .toArray();
console.log("Recent linkedin.users:", recent);

await mongoose.disconnect();
