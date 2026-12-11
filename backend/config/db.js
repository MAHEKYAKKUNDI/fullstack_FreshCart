
import mongoose from "mongoose";

const connectDB = async () => {
  try {
    if (!process.env.MONGO_URI) throw new Error("MONGO_URI is not configured");
    await mongoose.connect(process.env.MONGO_URI, { dbName: "freshcart", serverSelectionTimeoutMS: 10000 });
    console.log("MongoDB Connected Successfully (freshcart database).");
  } catch (error) {
    const errorName = error instanceof Error ? error.name : "UnknownError";
    const errorMessage = error instanceof Error ? error.message : String(error);
    const safeMessage = errorMessage
      .replace(/mongodb(?:\+srv)?:\/\/[^\s"']+/gi, "[MongoDB URI redacted]")
      .replace(/(mongodb(?:\+srv)?:\/\/[^:]+:)[^@/]+@/gi, "$1[credentials redacted]@");

    console.error(`MongoDB connection failed (${errorName}): ${safeMessage}`);
    throw error;
  }
};

export default connectDB;
