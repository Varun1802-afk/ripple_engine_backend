const express = require('express');
const router = express.Router();
const {
  storeAlternateCards,
  getAlternateCards,
  getConvergenceGraph,
  saveAlternateGraph,
  getAlternateGraph,
} = require('../controllers/alternateDecisionController');

// Card routes
router.post('/', storeAlternateCards);

// Convergence graph routes (must come before general :sessionId parameter route)
router.get('/convergence-graph/:sessionId', getConvergenceGraph);
router.get('/:sessionId/convergence-graph', getConvergenceGraph);

// Alternate graph routes
router.post('/graph', saveAlternateGraph);
router.post('/:alternateId/graph', saveAlternateGraph);
router.get('/:sessionId/:alternateId/graph', getAlternateGraph);

// Get cards (all or single via ?alternateId=...)
router.get('/:sessionId', getAlternateCards);

module.exports = router;
