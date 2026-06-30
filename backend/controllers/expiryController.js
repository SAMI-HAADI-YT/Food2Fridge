const BillScan = require("../models/BillScan");

exports.getAlerts = async (req, res) => {
  try {
    const bills = await BillScan.find({ userId: req.userId }).sort({ scannedAt: -1 });

    if (!bills || bills.length === 0) {
      return res.json({ urgent: [], soon: [], ok: [], summary: "No scanned bills found." });
    }

    const now = new Date();
    const urgent = [];
    const soon = [];
    const ok = [];

    bills.forEach((bill) => {
      bill.items.forEach((item) => {
        const purchaseDate = new Date(item.purchaseDate);
        const expiryDate = new Date(
          purchaseDate.getTime() + item.estimatedShelfLifeDays * 24 * 60 * 60 * 1000
        );
        const daysRemaining = Math.ceil((expiryDate - now) / (24 * 60 * 60 * 1000));

        const alertItem = {
          name: item.name,
          quantity: item.quantity,
          unit: item.unit,
          storageLocation: item.storageLocation,
          purchaseDate: item.purchaseDate,
          expiryDate,
          daysRemaining,
          shelfLifeDays: item.estimatedShelfLifeDays,
        };

        if (daysRemaining <= 0) {
          alertItem.status = "expired";
          urgent.push(alertItem);
        } else if (daysRemaining <= 3) {
          alertItem.status = "urgent";
          urgent.push(alertItem);
        } else if (daysRemaining <= 7) {
          alertItem.status = "soon";
          soon.push(alertItem);
        } else {
          alertItem.status = "ok";
          ok.push(alertItem);
        }
      });
    });

    // Sort by days remaining (most urgent first)
    urgent.sort((a, b) => a.daysRemaining - b.daysRemaining);
    soon.sort((a, b) => a.daysRemaining - b.daysRemaining);

    res.json({
      urgent,
      soon,
      ok,
      summary: `${urgent.length} items expiring soon, ${soon.length} items to watch`,
    });
  } catch (error) {
    console.error("Expiry alerts error:", error);
    res.status(500).json({ message: "Failed to get expiry alerts." });
  }
};
