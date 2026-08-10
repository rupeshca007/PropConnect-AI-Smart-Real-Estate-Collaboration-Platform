const router = require('express').Router();
const geminiService = require('../services/gemini.service');
const properties = require('../data/properties.json');
const logger = require('../utils/logger');

// POST /api/ai/chat - AI Property Assistant
router.post('/chat', async (req, res) => {
  try {
    const { message, history = [] } = req.body;
    if (!message || typeof message !== 'string') {
      return res.status(400).json({ success: false, message: 'Message string is required' });
    }

    const aiResult = await geminiService.generateChatResponse({
      message: message.trim(),
      contextProperties: properties,
      history,
    });

    // Populate property objects if matched IDs are returned
    let matchedProperties = [];
    if (aiResult.propertyIds && aiResult.propertyIds.length > 0) {
      matchedProperties = properties.filter(p => aiResult.propertyIds.includes(p.id));
    }

    res.json({
      success: true,
      data: {
        text: aiResult.text,
        properties: matchedProperties,
        propertyIds: aiResult.propertyIds || [],
        source: aiResult.source || 'ai-engine',
        timestamp: new Date().toISOString(),
      },
    });
  } catch (err) {
    logger.error(`AI Chat Error: ${err.message}`);
    res.status(500).json({ success: false, message: 'AI processing failed', error: err.message });
  }
});

// POST /api/ai/summarize-chat - Summarize Buyer-Broker Conversation with Gemini
router.post('/summarize-chat', async (req, res) => {
  try {
    const { messages = [] } = req.body;
    if (!Array.isArray(messages)) {
      return res.status(400).json({ success: false, message: 'Messages array is required' });
    }

    const summaryData = await geminiService.summarizeChat({ messages });
    res.json({
      success: true,
      data: summaryData,
    });
  } catch (err) {
    logger.error(`AI Summarize Error: ${err.message}`);
    res.status(500).json({ success: false, message: 'Chat summarization failed', error: err.message });
  }
});

// POST /api/ai/price-predict - ML & Heuristic Valuation
router.post('/price-predict', async (req, res) => {
  try {
    const { area, bedrooms, locality, amenities } = req.body;
    const prediction = await geminiService.predictPrice({
      area: Number(area) || 1000,
      bedrooms: Number(bedrooms) || 2,
      locality: locality || 'Whitefield',
      amenities: Array.isArray(amenities) ? amenities : [],
    });

    res.json({
      success: true,
      data: prediction,
    });
  } catch (err) {
    logger.error(`Price Prediction Error: ${err.message}`);
    res.status(500).json({ success: false, message: 'Price prediction failed' });
  }
});

// POST /api/ai/emi - Natural Language EMI Calculation
router.post('/emi', (req, res) => {
  try {
    const { price, principal, rate, tenureYears, downPaymentPercent } = req.body;
    const amount = Number(price || principal || 9500000);
    const emiResult = geminiService.calculateEMI({
      principal: amount,
      rate: Number(rate) || 8.5,
      tenureYears: Number(tenureYears) || 20,
      downPaymentPercent: Number(downPaymentPercent) || 20,
    });

    res.json({
      success: true,
      data: emiResult,
    });
  } catch (err) {
    res.status(500).json({ success: false, message: 'EMI calculation failed' });
  }
});

module.exports = router;
