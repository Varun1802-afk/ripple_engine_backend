const mongoose = require('mongoose');

// Schema with strict: false allows storing any dynamic JSON payload sent from n8n
const queueItemSchema = new mongoose.Schema(
  {
    sessionId: {
      type: String,
      index: true,
    },
    nodeId: {
      type: String,
      index: true,
    },
    status: {
      type: String,
      index: true,
    },
  },
  {
    collection: 'queue_collection',
    strict: false,
    timestamps: true,
  }
);

module.exports = mongoose.model('QueueItem', queueItemSchema);
