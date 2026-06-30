const OpenAI = require("openai");
const FridgeInventory = require("../models/FridgeInventory");

const openai = new OpenAI({ apiKey: process.env.OPEN_API_KEY });

exports.scanFridge = async (req, res) => {
  try {
    const { images } = req.body;

    if (!images || !Array.isArray(images) || images.length === 0) {
      return res.status(400).json({ message: "Please provide at least one image." });
    }

    if (images.length > 4) {
      return res.status(400).json({ message: "Maximum 4 images allowed." });
    }

    const imageMessages = images.map((base64Img) => ({
      type: "image_url",
      image_url: {
        url: base64Img.startsWith("data:") ? base64Img : `data:image/jpeg;base64,${base64Img}`,
        detail: "high",
      },
    }));

    const response = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [
        {
          role: "system",
          content: "You are a food detection AI. Always respond with valid JSON only, no markdown formatting or code blocks.",
        },
        {
          role: "user",
          content: [
            {
              type: "text",
              text: `Analyze these fridge images and return a JSON array of all food items you see. Each item should have: name (string), quantity (string like "2" or "500g"), category (one of: dairy, vegetable, fruit, meat, beverage, leftover, condiment, other), and storageLocation (one of: fridge, freezer, pantry). Return ONLY the JSON array, no explanation.`,
            },
            ...imageMessages,
          ],
        },
      ],
      max_tokens: 2000,
      temperature: 0.3,
    });

    let items;
    const content = response.choices[0].message.content.trim();
    try {
      const cleaned = content.replace(/```json\n?/g, "").replace(/```\n?/g, "").trim();
      items = JSON.parse(cleaned);
    } catch (parseError) {
      console.error("Failed to parse OpenAI response:", content);
      return res.status(500).json({ message: "Failed to parse AI response.", raw: content });
    }

    if (!Array.isArray(items)) {
      items = [items];
    }

    const normalizedItems = items.map((item) => ({
      name: item.name || "Unknown item",
      category: item.category || "other",
      storageLocation: item.storageLocation || "fridge",
      quantity: String(item.quantity || "1"),
      unit: item.unit || "pcs",
      estimatedExpiryDate: item.estimatedExpiryDate
        ? new Date(item.estimatedExpiryDate)
        : new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    }));

    let inventory = await FridgeInventory.findOne({ userId: req.userId });

    if (inventory) {
      inventory.items.push(...normalizedItems);
      inventory.lastScannedAt = new Date();
      await inventory.save();
    } else {
      inventory = await FridgeInventory.create({
        userId: req.userId,
        items: normalizedItems,
        lastScannedAt: new Date(),
      });
    }

    res.json({
      message: `Detected ${normalizedItems.length} items`,
      items: normalizedItems,
      inventory,
    });
  } catch (error) {
    console.error("Fridge scan error:", error);
    res.status(500).json({ message: "Failed to scan fridge.", error: error.message });
  }
};

exports.getInventory = async (req, res) => {
  try {
    const inventory = await FridgeInventory.findOne({ userId: req.userId });

    if (!inventory) {
      return res.json({ items: [], lastScannedAt: null });
    }

    res.json(inventory);
  } catch (error) {
    console.error("Get inventory error:", error);
    res.status(500).json({ message: "Failed to fetch inventory." });
  }
};

exports.removeItem = async (req, res) => {
  try {
    const { itemName } = req.params;
    const inventory = await FridgeInventory.findOne({ userId: req.userId });

    if (!inventory) {
      return res.status(404).json({ message: "No inventory found." });
    }

    const initialLength = inventory.items.length;
    inventory.items = inventory.items.filter(
      (item) => item.name.toLowerCase() !== decodeURIComponent(itemName).toLowerCase()
    );

    if (inventory.items.length === initialLength) {
      return res.status(404).json({ message: `Item "${itemName}" not found in inventory.` });
    }

    await inventory.save();
    res.json({ message: `Removed "${itemName}" from inventory.`, inventory });
  } catch (error) {
    console.error("Remove item error:", error);
    res.status(500).json({ message: "Failed to remove item." });
  }
};
