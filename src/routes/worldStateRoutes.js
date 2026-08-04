const express = require('express');
const router = express.Router();
const {
  createWorldState,
  getWorldState,
  updateWorldState,
} = require('../controllers/worldStateController');

router.post('/', createWorldState);
router.get('/:sessionId', getWorldState);
router.patch('/:sessionId', updateWorldState);

module.exports = router;
