const express = require("express");
const router = express.Router();
const { suggestRecipes, followUp, getNutrition } = require("../controllers/recipeController");
const verifyToken = require("../middleware/verifyToken");

router.use(verifyToken);

router.post("/suggest", suggestRecipes);
router.post("/followup", followUp);
router.post("/nutrition", getNutrition);

module.exports = router;
