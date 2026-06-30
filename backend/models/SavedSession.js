const mongoose = require("mongoose");

const savedSessionSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
    index: true,
  },
  title: {
    type: String,
    required: [true, "Title is required"],
    trim: true,
    maxlength: 200,
  },
  type: {
    type: String,
    enum: ["recipe", "cooking", "chat"],
    required: true,
  },
  content: {
    type: String,
    required: true,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

savedSessionSchema.index({ userId: 1, createdAt: -1 });

module.exports = mongoose.model("SavedSession", savedSessionSchema);
