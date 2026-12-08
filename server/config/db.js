const mongoose = require('mongoose');

/**
 * Connect to MongoDB using the MONGO_URI from the .env file.
 * Exits the process with a clear message if the connection fails so the
 * developer immediately knows what to fix.
 */
const connectDB = async () => {
  const uri = process.env.MONGO_URI;

  if (!uri) {
    console.error('\n[db] MONGO_URI is missing. Copy .env.example to .env and set it.\n');
    process.exit(1);
  }

  try {
    const conn = await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 10000,
    });
    console.log(`[db] MongoDB connected: ${conn.connection.host}/${conn.connection.name}`);
  } catch (error) {
    console.error('\n[db] MongoDB connection FAILED');
    console.error(`     ${error.message}`);
    console.error('     Check that MongoDB is running and that MONGO_URI in .env is correct.\n');
    process.exit(1);
  }
};

module.exports = connectDB;
