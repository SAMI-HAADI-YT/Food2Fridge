const express = require("express");
const router = express.Router();
const { saveSession, getSaves, getSaveById, deleteSave } = require("../controllers/savesController");
const verifyToken = require("../middleware/verifyToken");

router.use(verifyToken);

router.post("/", saveSession);
router.get("/", getSaves);
router.get("/:id", getSaveById);
router.delete("/:id", deleteSave);

module.exports = router;
