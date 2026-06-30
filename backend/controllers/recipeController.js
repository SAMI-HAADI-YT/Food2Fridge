const OpenAI = require("openai");

const openai = new OpenAI({ apiKey: process.env.OPEN_API_KEY });

exports.suggestRecipes = async (req, res) => {
  try {
    const { items } = req.body;

    if (!items || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ message: "Please provide a list of ingredients." });
    }

    const ingredientList = items.join(", ");

    const response = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [
        {
          role: "system",
          content: "You are a professional chef AI. Always respond with valid JSON only, no markdown formatting or code blocks.",
        },
        {
          role: "user",
          content: `Given these ingredients the user has: [${ingredientList}], suggest 5 recipes they can make. For each recipe return a JSON object with: title (string), description (string, 1-2 sentences), ingredients (array of objects with: name, amount, unit, userHas (boolean - true if user already has this ingredient)), difficulty (one of: easy, medium, hard), prepTime (string like "15 mins"), cookTime (string like "30 mins"), servings (number), steps (array of strings, each step detailed). Return a JSON array of 5 recipe objects.`,
        },
      ],
      max_tokens: 4000,
      temperature: 0.7,
    });

    let recipes;
    const content = response.choices[0].message.content.trim();
    try {
      const cleaned = content.replace(/```json\n?/g, "").replace(/```\n?/g, "").trim();
      recipes = JSON.parse(cleaned);
    } catch (parseError) {
      console.error("Failed to parse recipe response:", content);
      return res.status(500).json({ message: "Failed to parse AI response.", raw: content });
    }

    res.json({ recipes });
  } catch (error) {
    console.error("Recipe suggest error:", error);
    res.status(500).json({ message: "Failed to suggest recipes.", error: error.message });
  }
};

exports.followUp = async (req, res) => {
  try {
    const { recipeTitle, question, previousContext } = req.body;

    if (!recipeTitle || !question) {
      return res.status(400).json({ message: "Recipe title and question are required." });
    }

    const messages = [
      {
        role: "system",
        content: `You are a friendly, knowledgeable chef assistant. The user is asking about the recipe "${recipeTitle}". Be helpful, concise, and encouraging. If they ask about substitutions, allergies, or simplifications, provide practical alternatives.`,
      },
    ];

    if (previousContext && Array.isArray(previousContext)) {
      previousContext.forEach((msg) => {
        messages.push({ role: msg.role, content: msg.content });
      });
    }

    messages.push({ role: "user", content: question });

    const response = await openai.chat.completions.create({
      model: "gpt-4o",
      messages,
      max_tokens: 1000,
      temperature: 0.7,
    });

    const answer = response.choices[0].message.content;

    res.json({ answer, role: "assistant" });
  } catch (error) {
    console.error("Follow-up error:", error);
    res.status(500).json({ message: "Failed to get answer.", error: error.message });
  }
};

exports.getNutrition = async (req, res) => {
  try {
    const { recipeTitle, ingredients } = req.body;

    if (!recipeTitle || !ingredients) {
      return res.status(400).json({ message: "Recipe title and ingredients are required." });
    }

    const ingredientList = Array.isArray(ingredients)
      ? ingredients.map((i) => `${i.amount || ""} ${i.unit || ""} ${i.name}`).join(", ")
      : ingredients;

    const response = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [
        {
          role: "system",
          content: "You are a nutrition expert AI. Always respond with valid JSON only, no markdown formatting or code blocks.",
        },
        {
          role: "user",
          content: `Estimate the nutritional information per serving for the recipe "${recipeTitle}" with these ingredients: ${ingredientList}. Return a JSON object with: calories (number), protein (string like "25g"), carbs (string like "40g"), fat (string like "15g"), fiber (string like "5g"), sugar (string like "8g"), sodium (string like "500mg"). Be realistic in your estimates.`,
        },
      ],
      max_tokens: 500,
      temperature: 0.3,
    });

    let nutrition;
    const content = response.choices[0].message.content.trim();
    try {
      const cleaned = content.replace(/```json\n?/g, "").replace(/```\n?/g, "").trim();
      nutrition = JSON.parse(cleaned);
    } catch (parseError) {
      console.error("Failed to parse nutrition response:", content);
      return res.status(500).json({ message: "Failed to parse AI response.", raw: content });
    }

    res.json({ nutrition });
  } catch (error) {
    console.error("Nutrition error:", error);
    res.status(500).json({ message: "Failed to get nutrition info.", error: error.message });
  }
};
