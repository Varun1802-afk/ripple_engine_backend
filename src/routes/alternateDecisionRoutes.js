const express = require('express');
const router = express.Router();
const {
  storeAlternateCards,
  getAlternateCards,
  saveAlternateGraph,
  getAlternateGraph,
} = require('../controllers/alternateDecisionController');

// Card routes
router.post('/', storeAlternateCards);

// Alternate graph routes (place specific sub-paths before general :sessionId routes)
router.post('/graph', saveAlternateGraph);
router.post('/:alternateId/graph', saveAlternateGraph);
router.get('/:sessionId/:alternateId/graph', getAlternateGraph);

// Get cards (all or single via ?alternateId=...)
router.get('/:sessionId', getAlternateCards);

module.exports = router;
