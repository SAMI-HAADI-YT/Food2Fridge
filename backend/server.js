const express = require("express");
require("dotenv").config({ override: true });
const cors = require("cors");
const connectDB = require("./config/db");

const authRoutes = require("./routes/authRoutes");
const fridgeRoutes = require("./routes/fridgeRoutes");
const billRoutes = require("./routes/billRoutes");
const recipeRoutes = require("./routes/recipeRoutes");
const cookingRoutes = require("./routes/cookingRoutes");
const savesRoutes = require("./routes/savesRoutes");
const expiryRoutes = require("./routes/expiryRoutes");

const app = express();

/* connect mongodb */
connectDB();

/* middleware */
app.use(cors());
app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ limit: "50mb", extended: true }));

/* routes */
app.use("/api/auth", authRoutes);
app.use("/api/fridge", fridgeRoutes);
app.use("/api/bill", billRoutes);
app.use("/api/recipe", recipeRoutes);
app.use("/api/cooking", cookingRoutes);
app.use("/api/saves", savesRoutes);
app.use("/api/expiry", expiryRoutes);

/* test route */
app.get("/", (req, res) => {
  res.json({
    message: "Food2Fridge API Running 🍕",
    version: "1.0.0",
    endpoints: [
      "/api/auth",
      "/api/fridge",
      "/api/bill",
      "/api/recipe",
      "/api/cooking",
      "/api/saves",
      "/api/expiry",
    ],
  });
});

/* global error handler */
app.use((err, req, res, next) => {
  console.error("Unhandled error:", err);
  res.status(500).json({ message: "Internal server error." });
});

/* server port */
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`🍳 Food2Fridge server running on port ${PORT}`);
});