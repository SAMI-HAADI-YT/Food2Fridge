const mongoose = require("mongoose");

const billItemSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  quantity: { type: Number, default: 1 },
  unit: { type: String, default: "pcs" },
  purchaseDate: { type: Date, default: Date.now },
  estimatedShelfLifeDays: { type: Number, default: 7 },
  storageLocation: {
    type: String,
    enum: ["fridge", "pantry", "freezer"],
    default: "fridge",
  },
}, { _id: false });

const billScanSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
    index: true,
  },
  items: [billItemSchema],
  scannedAt: {
    type: Date,
    default: Date.now,
  },
});

billScanSchema.index({ userId: 1, scannedAt: -1 });

module.exports = mongoose.model("BillScan", billScanSchema);
