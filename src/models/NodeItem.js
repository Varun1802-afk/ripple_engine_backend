const mongoose = require('mongoose');

// Schema with strict: false allows storing any dynamic JSON payload sent from n8n
const nodeItemSchema = new mongoose.Schema(
  {
    id: {
      type: String,
      index: true,
    },
    sessionId: {
      type: String,
      index: true,
    },
  },
  {
    collection: 'nodes_collection',
    strict: false,
    timestamps: true,
  }
);

module.exports = mongoose.model('NodeItem', nodeItemSchema);
