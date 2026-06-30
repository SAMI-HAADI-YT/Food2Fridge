const mongoose = require("mongoose");

const fridgeItemSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  category: {
    type: String,
    enum: ["dairy", "vegetable", "fruit", "meat", "beverage", "leftover", "condiment", "other"],
    default: "other",
  },
  storageLocation: {
    type: String,
    enum: ["fridge", "pantry", "freezer"],
    default: "fridge",
  },
  estimatedExpiryDate: { type: Date },
  quantity: { type: String, default: "1" },
  unit: { type: String, default: "pcs" },
}, { _id: false });

const fridgeInventorySchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
    index: true,
  },
  items: [fridgeItemSchema],
  lastScannedAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model("FridgeInventory", fridgeInventorySchema);
