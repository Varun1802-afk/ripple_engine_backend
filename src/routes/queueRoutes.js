const express = require('express');
const router = express.Router();
const {
  createQueueItem,
  bulkCreateQueueItems,
  getOldestPending,
  updateQueueStatus,
  getQueueBySession,
} = require('../controllers/queueController');

router.post('/', createQueueItem);
router.post('/bulk', bulkCreateQueueItems);
router.get('/pending', getOldestPending);
router.get('/session/:sessionId', getQueueBySession);
router.patch('/:id/status', updateQueueStatus);

module.exports = router;
