const mongoose = require("mongoose");

const connectDB = async () => {
  try {
    const dns = require("dns");
    dns.setServers(["1.1.1.1", "8.8.8.8"]);

    const url = `mongodb+srv://${process.env.MONGO_DB_USERNAME}:${process.env.MONGO_DB_PASSWORD}@${process.env.MONGO_DB_ENDPOINT}/${process.env.DATABASE_NAME}?retryWrites=true&w=majority&appName=Cluster-6`;

    await mongoose.connect(url);

    console.log("MongoDB Connected Successfully");

  } catch (error) {
    console.error("Database Error:", error.message);
    process.exit(1);
  }
};

module.exports = connectDB;