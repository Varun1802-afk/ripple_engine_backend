const express = require('express');
const router = express.Router();
const {
  createNode,
  bulkCreateNodes,
  getNodeById,
  getNodesBySession,
  updateNode,
} = require('../controllers/nodeController');

router.post('/', createNode);
router.post('/bulk', bulkCreateNodes);
router.get('/:id', getNodeById);
router.get('/session/:sessionId', getNodesBySession);
router.patch('/:id', updateNode);

module.exports = router;
