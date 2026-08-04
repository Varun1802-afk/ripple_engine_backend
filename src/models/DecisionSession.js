const mongoose = require('mongoose');

// Schema with strict: false allows storing any dynamic JSON payload sent from n8n
const decisionSessionSchema = new mongoose.Schema(
  {
    sessionId: {
      type: String,
      index: true,
    },
  },
  {
    collection: 'decision_session',
    strict: false,
    timestamps: true,
  }
);

module.exports = mongoose.model('DecisionSession', decisionSessionSchema);
