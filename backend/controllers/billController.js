const OpenAI = require("openai");
const BillScan = require("../models/BillScan");

const openai = new OpenAI({ apiKey: process.env.OPEN_API_KEY });

exports.scanBill = async (req, res) => {
  try {
    const { image } = req.body;

    if (!image) {
      return res.status(400).json({ message: "Please provide a receipt image." });
    }

    const imageUrl = image.startsWith("data:") ? image : `data:image/jpeg;base64,${image}`;

    const response = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [
        {
          role: "system",
          content: "You are a receipt OCR AI. Always respond with valid JSON only, no markdown formatting or code blocks.",
        },
        {
          role: "user",
          content: [
            {
              type: "text",
              text: `Extract all food items from this supermarket bill. Return a JSON array where each item has: name (string), quantity (number), unit (one of: kg, g, L, pcs), purchaseDate (read from receipt or use "${new Date().toISOString().split("T")[0]}"). Then for each item, estimate: estimatedShelfLifeDays (number, how many days it typically lasts), storageLocation (one of: fridge, freezer, pantry). Return ONLY the JSON array.`,
            },
            {
              type: "image_url",
              image_url: { url: imageUrl, detail: "high" },
            },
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
      console.error("Failed to parse bill OCR response:", content);
      return res.status(500).json({ message: "Failed to parse AI response.", raw: content });
    }

    if (!Array.isArray(items)) {
      items = [items];
    }

    const normalizedItems = items.map((item) => ({
      name: item.name || "Unknown item",
      quantity: Number(item.quantity) || 1,
      unit: item.unit || "pcs",
      purchaseDate: item.purchaseDate ? new Date(item.purchaseDate) : new Date(),
      estimatedShelfLifeDays: Number(item.estimatedShelfLifeDays) || 7,
      storageLocation: item.storageLocation || "fridge",
    }));

    const billScan = await BillScan.create({
      userId: req.userId,
      items: normalizedItems,
      scannedAt: new Date(),
    });

    res.json({
      message: `Extracted ${normalizedItems.length} items from receipt`,
      items: normalizedItems,
      billScan,
    });
  } catch (error) {
    console.error("Bill scan error:", error);
    res.status(500).json({ message: "Failed to scan bill.", error: error.message });
  }
};

exports.getHistory = async (req, res) => {
  try {
    const bills = await BillScan.find({ userId: req.userId }).sort({ scannedAt: -1 });
    res.json(bills);
  } catch (error) {
    console.error("Get bill history error:", error);
    res.status(500).json({ message: "Failed to fetch bill history." });
  }
};
