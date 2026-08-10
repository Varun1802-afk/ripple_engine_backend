const mongoose = require('mongoose');

// Schema for alternate_graph_nodes collection
const alternateGraphNodeSchema = new mongoose.Schema(
  {
    sessionId: {
      type: String,
      required: true,
      index: true,
    },
    alternateId: {
      type: String,
      required: true,
      index: true,
    },
    id: {
      type: String,
      index: true,
    },
  },
  {
    collection: 'alternate_graph_nodes',
    strict: false,
    timestamps: true,
  }
);

// Compound index for fast lookup of alternate graph nodes by session and alternate decision
alternateGraphNodeSchema.index({ sessionId: 1, alternateId: 1 });

module.exports = mongoose.model('AlternateGraphNode', alternateGraphNodeSchema);
