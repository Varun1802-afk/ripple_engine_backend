const QueueItem = require('../models/QueueItem');
const { successResponse, errorResponse } = require('../utils/responseHandler');

/**
 * Create or insert item(s) into queue_collection
 * Accepts any JSON payload structure directly from req.body (single object or array)
 * POST /api/queue & POST /api/queue/bulk
 */
const createQueueItem = async (req, res, next) => {
  try {
    const payload = req.body;

    if (!payload || (typeof payload === 'object' && Object.keys(payload).length === 0)) {
      return errorResponse(res, 400, 'Request body cannot be empty.');
    }

    let result;
    if (Array.isArray(payload)) {
      result = await QueueItem.insertMany(payload);
    } else if (Array.isArray(payload.items)) {
      result = await QueueItem.insertMany(payload.items);
    } else if (Array.isArray(payload.queue)) {
      result = await QueueItem.insertMany(payload.queue);
    } else if (Array.isArray(payload.data)) {
      result = await QueueItem.insertMany(payload.data);
    } else {
      result = await QueueItem.create(payload);
    }

    return successResponse(res, 201, 'Queue item(s) saved successfully', result);
  } catch (error) {
    next(error);
  }
};

/**
 * Get the oldest pending queue item
 * GET /api/queue/pending
 * Optional query parameter: ?sessionId=XYZ
 */
const getOldestPending = async (req, res, next) => {
  try {
    const filter = { status: 'pending' };
    if (req.query.sessionId) {
      filter.sessionId = req.query.sessionId;
    }

    // Sort by createdAt ascending to get the oldest pending item
    const oldestPending = await QueueItem.findOne(filter).sort({ createdAt: 1 });

    if (!oldestPending) {
      return successResponse(res, 200, 'No pending queue items available', null);
    }

    return successResponse(res, 200, 'Oldest pending queue item retrieved successfully', oldestPending);
  } catch (error) {
    next(error);
  }
};

/**
 * Reset items with status="processing" back to status="pending"
 * Recovery endpoint if Workflow 2 crashes during processing
 * PATCH /api/queue/reset-processing
 * Accepts optional sessionId in req.body or req.query
 */
const resetProcessing = async (req, res, next) => {
  try {
    const filter = { status: 'processing' };
    const sessionId = req.body?.sessionId || req.query?.sessionId;

    if (sessionId) {
      filter.sessionId = sessionId;
    }

    const result = await QueueItem.updateMany(
      filter,
      { $set: { status: 'pending' } }
    );

    return successResponse(res, 200, `Successfully reset ${result.modifiedCount} queue item(s) to pending`, {
      updatedCount: result.modifiedCount,
      modifiedCount: result.modifiedCount,
      matchedCount: result.matchedCount,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Update queue item status by MongoDB _id or by nodeId
 * Saves whatever status or payload fields are passed in req.body
 * PATCH /api/queue/:id/status
 */
const updateQueueStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    const updateData = req.body;

    let updatedItem = null;
    if (id.match(/^[0-9a-fA-F]{24}$/)) {
      updatedItem = await QueueItem.findByIdAndUpdate(
        id,
        { $set: updateData },
        { new: true, runValidators: false }
      );
    }

    if (!updatedItem) {
      updatedItem = await QueueItem.findOneAndUpdate(
        { nodeId: id },
        { $set: updateData },
        { new: true, runValidators: false }
      );
    }

    if (!updatedItem) {
      return errorResponse(res, 404, `Queue item with ID or nodeId '${id}' not found.`);
    }

    return successResponse(res, 200, 'Queue item updated successfully', updatedItem);
  } catch (error) {
    next(error);
  }
};

/**
 * Get all queue items for a session
 * GET /api/queue/session/:sessionId
 */
const getQueueBySession = async (req, res, next) => {
  try {
    const { sessionId } = req.params;
    const items = await QueueItem.find({ sessionId }).sort({ createdAt: 1 });

    return successResponse(res, 200, `Retrieved ${items.length} queue items for session '${sessionId}'`, items);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createQueueItem,
  bulkCreateQueueItems: createQueueItem,
  getOldestPending,
  resetProcessing,
  updateQueueStatus,
  getQueueBySession,
};
