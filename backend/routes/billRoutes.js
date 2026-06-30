const express = require("express");
const router = express.Router();
const { scanBill, getHistory } = require("../controllers/billController");
const verifyToken = require("../middleware/verifyToken");

router.use(verifyToken);

router.post("/scan", scanBill);
router.get("/history", getHistory);

module.exports = router;
