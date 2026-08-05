const express = require('express');
const router = express.Router();
const {
  createNode,
  bulkCreateNodes,
  getNodes,
  getNodeById,
  getNodesBySession,
  updateNode,
} = require('../controllers/nodeController');

router.get('/', getNodes);
router.post('/', createNode);
router.post('/bulk', bulkCreateNodes);
router.get('/session/:sessionId', getNodesBySession);
router.get('/:id', getNodeById);
router.patch('/:id', updateNode);

module.exports = router;
