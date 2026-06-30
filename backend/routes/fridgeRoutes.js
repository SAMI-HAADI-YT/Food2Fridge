const express = require("express");
const router = express.Router();
const { scanFridge, getInventory, removeItem } = require("../controllers/fridgeController");
const verifyToken = require("../middleware/verifyToken");

router.use(verifyToken);

router.post("/scan", scanFridge);
router.get("/inventory", getInventory);
router.delete("/inventory/:itemName", removeItem);

module.exports = router;
