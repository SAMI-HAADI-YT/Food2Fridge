const SavedSession = require("../models/SavedSession");

exports.saveSession = async (req, res) => {
  try {
    const { title, type, content } = req.body;

    if (!title || !type || !content) {
      return res.status(400).json({ message: "Title, type, and content are required." });
    }

    if (!["recipe", "cooking", "chat"].includes(type)) {
      return res.status(400).json({ message: "Type must be recipe, cooking, or chat." });
    }

    const contentStr = typeof content === "string" ? content : JSON.stringify(content);

    const session = await SavedSession.create({
      userId: req.userId,
      title,
      type,
      content: contentStr,
    });

    res.status(201).json({ message: "Session saved successfully", session });
  } catch (error) {
    console.error("Save session error:", error);
    res.status(500).json({ message: "Failed to save session." });
  }
};

exports.getSaves = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;
    const search = req.query.search || "";

    const filter = { userId: req.userId };
    if (search) {
      filter.title = { $regex: search, $options: "i" };
    }

    const [sessions, total] = await Promise.all([
      SavedSession.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
      SavedSession.countDocuments(filter),
    ]);

    res.json({
      sessions,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error("Get saves error:", error);
    res.status(500).json({ message: "Failed to fetch saves." });
  }
};

exports.getSaveById = async (req, res) => {
  try {
    const session = await SavedSession.findOne({
      _id: req.params.id,
      userId: req.userId,
    });

    if (!session) {
      return res.status(404).json({ message: "Saved session not found." });
    }

    res.json(session);
  } catch (error) {
    console.error("Get save error:", error);
    res.status(500).json({ message: "Failed to fetch saved session." });
  }
};

exports.deleteSave = async (req, res) => {
  try {
    const session = await SavedSession.findOneAndDelete({
      _id: req.params.id,
      userId: req.userId,
    });

    if (!session) {
      return res.status(404).json({ message: "Saved session not found." });
    }

    res.json({ message: "Session deleted successfully." });
  } catch (error) {
    console.error("Delete save error:", error);
    res.status(500).json({ message: "Failed to delete session." });
  }
};
