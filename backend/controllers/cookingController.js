const OpenAI = require("openai");

const openai = new OpenAI({ apiKey: process.env.OPEN_API_KEY });

// In-memory cooking sessions (for simplicity; could use Redis in production)
const cookingSessions = new Map();

const estimateTimer = (stepText) => {
  const lower = stepText.toLowerCase();
  if (lower.includes("boil")) return 600;
  if (lower.includes("simmer")) return 900;
  if (lower.includes("bake") || lower.includes("roast")) return 1800;
  if (lower.includes("fry") || lower.includes("sauté") || lower.includes("saute")) return 300;
  if (lower.includes("marinate")) return 1800;
  if (lower.includes("rest") || lower.includes("cool")) return 300;
  if (lower.includes("chop") || lower.includes("dice") || lower.includes("slice") || lower.includes("prep")) return 180;
  if (lower.includes("mix") || lower.includes("stir") || lower.includes("combine") || lower.includes("whisk")) return 120;
  if (lower.includes("knead")) return 600;
  if (lower.includes("grill")) return 480;
  return 180; // Default 3 minutes
};

exports.startCooking = async (req, res) => {
  try {
    const { recipeTitle, steps } = req.body;

    if (!recipeTitle || !steps || !Array.isArray(steps) || steps.length === 0) {
      return res.status(400).json({ message: "Recipe title and steps are required." });
    }

    const sessionId = `cook_${req.userId}_${Date.now()}`;

    const stepsWithTimers = steps.map((step, index) => ({
      index,
      description: step,
      timerSeconds: estimateTimer(step),
      completed: false,
    }));

    cookingSessions.set(sessionId, {
      userId: req.userId,
      recipeTitle,
      steps: stepsWithTimers,
      currentStep: 0,
      startedAt: new Date(),
    });

    res.json({
      sessionId,
      recipeTitle,
      totalSteps: stepsWithTimers.length,
      currentStep: stepsWithTimers[0],
    });
  } catch (error) {
    console.error("Start cooking error:", error);
    res.status(500).json({ message: "Failed to start cooking session." });
  }
};

exports.checkProgress = async (req, res) => {
  try {
    const { sessionId, stepIndex, base64Image } = req.body;

    if (!sessionId || stepIndex === undefined || !base64Image) {
      return res.status(400).json({ message: "Session ID, step index, and image are required." });
    }

    const session = cookingSessions.get(sessionId);
    if (!session) {
      return res.status(404).json({ message: "Cooking session not found." });
    }

    const step = session.steps[stepIndex];
    if (!step) {
      return res.status(400).json({ message: "Invalid step index." });
    }

    const imageUrl = base64Image.startsWith("data:")
      ? base64Image
      : `data:image/jpeg;base64,${base64Image}`;

    const response = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [
        {
          role: "user",
          content: [
            {
              type: "text",
              text: `The user is cooking "${session.recipeTitle}". They are on step ${stepIndex + 1}: "${step.description}". Look at this photo and tell them: 1) Is this step done correctly? 2) Any issues (burning, undercooking, etc.)? 3) What should they do next? Be brief, friendly, and encouraging. Use 2-3 short sentences max.`,
            },
            {
              type: "image_url",
              image_url: { url: imageUrl, detail: "high" },
            },
          ],
        },
      ],
      max_tokens: 300,
      temperature: 0.7,
    });

    const feedback = response.choices[0].message.content;

    res.json({
      feedback,
      stepIndex,
      stepDescription: step.description,
    });
  } catch (error) {
    console.error("Check progress error:", error);
    res.status(500).json({ message: "Failed to check progress.", error: error.message });
  }
};

exports.nextStep = async (req, res) => {
  try {
    const { sessionId, stepIndex } = req.body;

    if (!sessionId || stepIndex === undefined) {
      return res.status(400).json({ message: "Session ID and step index are required." });
    }

    const session = cookingSessions.get(sessionId);
    if (!session) {
      return res.status(404).json({ message: "Cooking session not found." });
    }

    // Mark current step as completed
    if (session.steps[stepIndex]) {
      session.steps[stepIndex].completed = true;
    }

    const nextIndex = stepIndex + 1;

    if (nextIndex >= session.steps.length) {
      return res.json({
        completed: true,
        message: `🎉 You've completed "${session.recipeTitle}"! Enjoy your meal!`,
        totalSteps: session.steps.length,
      });
    }

    session.currentStep = nextIndex;

    res.json({
      completed: false,
      currentStep: session.steps[nextIndex],
      progress: `${nextIndex}/${session.steps.length}`,
    });
  } catch (error) {
    console.error("Next step error:", error);
    res.status(500).json({ message: "Failed to get next step." });
  }
};
