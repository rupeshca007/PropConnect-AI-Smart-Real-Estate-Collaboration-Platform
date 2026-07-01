const router = require('express').Router();

// AI response generator (mock Gemini-powered)
function generateResponse(message) {
  const msg = message.toLowerCase();
  
  if (msg.includes('emi') || msg.includes('loan')) {
    return { text: 'For a ₹95L property with 20% down payment at 8.5% for 20 years, EMI is approximately ₹71,200/month. Would you like me to compare EMIs across different properties?', properties: [] };
  }
  if (msg.includes('invest') || msg.includes('appreciation')) {
    return { text: 'Top investment areas in Bangalore 2026:\n• Indiranagar: 18% appreciation, 4.8% rental yield\n• Whitefield: 15% appreciation, 3.8% rental yield\n• Koramangala: 12% appreciation, 4.2% rental yield\n\nAll three offer excellent long-term returns!', properties: [] };
  }
  if (msg.includes('2 bhk') || msg.includes('two bhk')) {
    return { text: 'I found 3 excellent 2 BHK properties matching your criteria! The top pick is in Koramangala at ₹68L with a 92% livability score.', propertyIds: ['2', '6'] };
  }
  return { text: `Great question! Based on your query about "${message}", here are my recommendations. The Bangalore real estate market is showing strong growth, especially in IT corridors. Would you like specific property suggestions?`, properties: [] };
}

router.post('/chat', (req, res) => {
  const { message } = req.body;
  if (!message) return res.status(400).json({ success: false, message: 'Message required' });
  
  // Simulate AI processing delay
  setTimeout(() => {
    const response = generateResponse(message);
    res.json({ success: true, data: { ...response, timestamp: new Date().toISOString() } });
  }, 800);
});

router.post('/price-predict', (req, res) => {
  const { area, bedrooms, locality, amenities } = req.body;
  // Simple mock price prediction
  const basePrice = { Whitefield: 6500, Koramangala: 8200, Indiranagar: 9500, 'HSR Layout': 7200, 'Electronic City': 5200, default: 6000 };
  const pricePerSqft = basePrice[locality] || basePrice.default;
  const amenityBonus = (amenities?.length || 0) * 50;
  const predictedPrice = Math.round((pricePerSqft + amenityBonus) * (area || 1000));
  
  res.json({
    success: true,
    data: {
      predictedPrice,
      priceRange: { min: Math.round(predictedPrice * 0.9), max: Math.round(predictedPrice * 1.1) },
      pricePerSqft: pricePerSqft + amenityBonus,
      confidence: 87,
      factors: ['Location', 'Area size', 'Amenities', 'Market trends', 'Year of construction'],
    }
  });
});

router.post('/summarize-chat', (req, res) => {
  const { messages } = req.body;
  res.json({
    success: true,
    data: {
      summary: 'Buyer is interested in a 3 BHK apartment under ₹1.2 Cr in Whitefield with covered parking and swimming pool. Preferred floor: 5th or above. Asking about EMI options and possession date.',
      keyPoints: ['Budget: ₹1.2 Cr max', 'Type: 3 BHK', 'Location: Whitefield', 'Must have: Parking, Pool', 'Timeline: Ready to move'],
      sentiment: 'positive',
      nextAction: 'Schedule property visit',
    }
  });
});

module.exports = router;
