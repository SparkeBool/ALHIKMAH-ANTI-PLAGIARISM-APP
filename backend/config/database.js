import mongoose from "mongoose";
import dotenv from "dotenv";

dotenv.config();

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(
      process.env.MONGODB_URI || "mongodb://localhost:27017/alhikmah",
    );

    console.log(`✓ MongoDB Connected: ${conn.connection.host}`);

    // Fix: Drop registrationNumber unique index if it exists
    // This is needed because registrationNumber should not be unique
    try {
      const userCollection = mongoose.connection.collection("users");
      const indexes = await userCollection.getIndexes();

      if (indexes.registrationNumber_1) {
        await userCollection.dropIndex("registrationNumber_1");
        console.log("✓ Dropped registrationNumber unique index");
      }
    } catch (indexError) {
      // Index may not exist, which is fine
      if (indexError.message.includes("index not found")) {
        console.log("✓ No registrationNumber index to drop");
      } else {
        console.warn(
          "Warning: Could not manage registrationNumber index:",
          indexError.message,
        );
      }
    }

    return conn;
  } catch (error) {
    console.error(`✗ MongoDB connection failed: ${error.message}`);
    process.exit(1);
  }
};

export default connectDB;
