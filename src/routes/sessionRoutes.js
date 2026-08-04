const express = require('express');
const router = express.Router();
const {
  createSession,
  getSession,
  updateSession,
} = require('../controllers/sessionController');

router.post('/', createSession);
router.get('/:sessionId', getSession);
router.patch('/:sessionId', updateSession);

module.exports = router;
