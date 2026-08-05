const DecisionSession = require('../models/DecisionSession');
const { successResponse, errorResponse } = require('../utils/responseHandler');

/**
 * Create or insert decision_session document(s)
 * Accepts any JSON payload structure directly from req.body
 * POST /api/sessions
 */
const createSession = async (req, res, next) => {
  try {
    const payload = req.body;

    if (!payload || (typeof payload === 'object' && Object.keys(payload).length === 0)) {
      return errorResponse(res, 400, 'Request body cannot be empty.');
    }

    let result;
    if (Array.isArray(payload)) {
      result = await DecisionSession.insertMany(payload);
    } else if (Array.isArray(payload.sessions)) {
      result = await DecisionSession.insertMany(payload.sessions);
    } else {
      result = await DecisionSession.create(payload);
    }

    return successResponse(res, 201, 'Decision session saved successfully', result);
  } catch (error) {
    next(error);
  }
};

/**
 * Get a decision session by sessionId
 * GET /api/sessions/:sessionId
 */
const getSession = async (req, res, next) => {
  try {
    const { sessionId } = req.params;
    const session = await DecisionSession.findOne({ sessionId });

    if (!session) {
      return errorResponse(res, 404, `Decision session with sessionId '${sessionId}' not found.`);
    }

    return successResponse(res, 200, 'Decision session retrieved successfully', session);
  } catch (error) {
    next(error);
  }
};

/**
 * Update a decision session by sessionId
 * Updates ONLY the fields provided in request body without overwriting unspecified fields
 * PATCH /api/sessions/:sessionId & PATCH /api/decision-session/:sessionId
 */
const updateSession = async (req, res, next) => {
  try {
    const { sessionId } = req.params;
    const updateData = req.body || {};

    const updatedSession = await DecisionSession.findOneAndUpdate(
      { sessionId },
      { $set: updateData },
      { new: true, runValidators: false }
    );

    if (!updatedSession) {
      return errorResponse(res, 404, `Decision session with sessionId '${sessionId}' not found.`);
    }

    return successResponse(res, 200, 'Decision session updated successfully', updatedSession);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createSession,
  getSession,
  updateSession,
};
