const mongoose = require('mongoose');

// Schema for alternate_decisions collection
const alternateDecisionSchema = new mongoose.Schema(
  {
    sessionId: {
      type: String,
      index: true,
    },
    alternateId: {
      type: String,
      index: true,
    },
    graphType: {
      type: String,
      index: true,
    },
  },
  {
    collection: 'alternate_decisions',
    strict: false,
    timestamps: true,
  }
);

// Compound indices for fast lookup
alternateDecisionSchema.index({ sessionId: 1, alternateId: 1 });
alternateDecisionSchema.index({ sessionId: 1, graphType: 1 });

module.exports = mongoose.model('AlternateDecision', alternateDecisionSchema);
