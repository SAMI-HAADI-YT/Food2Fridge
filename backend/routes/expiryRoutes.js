const express = require("express");
const router = express.Router();
const { getAlerts } = require("../controllers/expiryController");
const verifyToken = require("../middleware/verifyToken");

router.use(verifyToken);

router.get("/alerts", getAlerts);

module.exports = router;
