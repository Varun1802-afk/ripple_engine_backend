const mongoose = require('mongoose');

// Schema with strict: false allows storing any dynamic JSON payload sent from n8n
const worldStateSchema = new mongoose.Schema(
  {
    sessionId: {
      type: String,
      index: true,
    },
  },
  {
    collection: 'world_state',
    strict: false,
    timestamps: true,
  }
);

module.exports = mongoose.model('WorldState', worldStateSchema);
