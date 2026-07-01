const router = require('express').Router();
router.get('/broker', (req, res) => {
  res.json({ success: true, data: { totalLeads: 248, activeClients: 34, closedDeals: 17, totalRevenue: 3420000, conversionRate: 18.5, avgResponseTime: '12 min', monthlyLeads: [18,24,31,28,35,42,38,45,51,39,48,56], monthlyRevenue: [180000,240000,310000,280000,350000,420000,380000,450000,510000,390000,480000,560000] } });
});
router.get('/market', (req, res) => {
  res.json({ success: true, data: { localities: [{ name: 'Whitefield', change: 15.2, avgPrice: 6550 }, { name: 'Koramangala', change: 12.8, avgPrice: 8200 }, { name: 'Indiranagar', change: 18.1, avgPrice: 9500 }] } });
});
module.exports = router;
