const WorldState = require('../models/WorldState');
const { successResponse, errorResponse } = require('../utils/responseHandler');

/**
 * Create or insert world_state document(s)
 * Accepts any JSON payload structure directly from req.body
 * POST /api/world-state
 */
const createWorldState = async (req, res, next) => {
  try {
    const payload = req.body;

    if (!payload || (typeof payload === 'object' && Object.keys(payload).length === 0)) {
      return errorResponse(res, 400, 'Request body cannot be empty.');
    }

    let result;
    if (Array.isArray(payload)) {
      result = await WorldState.insertMany(payload);
    } else {
      result = await WorldState.create(payload);
    }

    return successResponse(res, 201, 'World state saved successfully', result);
  } catch (error) {
    next(error);
  }
};

/**
 * Get world_state document by sessionId
 * GET /api/world-state/:sessionId
 */
const getWorldState = async (req, res, next) => {
  try {
    const { sessionId } = req.params;
    const worldState = await WorldState.findOne({ sessionId });

    if (!worldState) {
      return errorResponse(res, 404, `World state for sessionId '${sessionId}' not found.`);
    }

    return successResponse(res, 200, 'World state retrieved successfully', worldState);
  } catch (error) {
    next(error);
  }
};

/**
 * Update world_state document by sessionId
 * Saves whatever fields are passed in req.body
 * PATCH /api/world-state/:sessionId
 */
const updateWorldState = async (req, res, next) => {
  try {
    const { sessionId } = req.params;
    const updateData = req.body;

    const updatedWorldState = await WorldState.findOneAndUpdate(
      { sessionId },
      { $set: updateData },
      { new: true, runValidators: false, upsert: true }
    );

    return successResponse(res, 200, 'World state updated successfully', updatedWorldState);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createWorldState,
  getWorldState,
  updateWorldState,
};
