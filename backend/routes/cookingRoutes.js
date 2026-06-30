const express = require("express");
const router = express.Router();
const { startCooking, checkProgress, nextStep } = require("../controllers/cookingController");
const verifyToken = require("../middleware/verifyToken");

router.use(verifyToken);

router.post("/start", startCooking);
router.post("/check-progress", checkProgress);
router.post("/next-step", nextStep);

module.exports = router;
