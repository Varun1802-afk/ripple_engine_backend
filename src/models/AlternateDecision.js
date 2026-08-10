const mongoose = require('mongoose');

// Schema for alternate_decisions collection
const alternateDecisionSchema = new mongoose.Schema(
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
  },
  {
    collection: 'alternate_decisions',
    strict: false,
    timestamps: true,
  }
);

// Compound index for fast lookup of a specific alternate card in a session
alternateDecisionSchema.index({ sessionId: 1, alternateId: 1 });

module.exports = mongoose.model('AlternateDecision', alternateDecisionSchema);
