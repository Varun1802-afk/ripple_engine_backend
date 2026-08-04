const NodeItem = require('../models/NodeItem');
const { successResponse, errorResponse } = require('../utils/responseHandler');

/**
 * Create or insert graph node(s) into nodes_collection
 * Accepts any JSON payload structure directly from req.body (single object or array)
 * POST /api/nodes & POST /api/nodes/bulk
 */
const createNode = async (req, res, next) => {
  try {
    const payload = req.body;

    if (!payload || (typeof payload === 'object' && Object.keys(payload).length === 0)) {
      return errorResponse(res, 400, 'Request body cannot be empty.');
    }

    let result;
    if (Array.isArray(payload)) {
      result = await NodeItem.insertMany(payload);
    } else if (Array.isArray(payload.nodes)) {
      result = await NodeItem.insertMany(payload.nodes);
    } else if (Array.isArray(payload.items)) {
      result = await NodeItem.insertMany(payload.items);
    } else if (Array.isArray(payload.data)) {
      result = await NodeItem.insertMany(payload.data);
    } else {
      result = await NodeItem.create(payload);
    }

    return successResponse(res, 201, 'Node(s) saved successfully', result);
  } catch (error) {
    next(error);
  }
};

/**
 * Get node by custom string id
 * GET /api/nodes/:id
 */
const getNodeById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const node = await NodeItem.findOne({ id });

    if (!node) {
      return errorResponse(res, 404, `Node with id '${id}' not found.`);
    }

    return successResponse(res, 200, 'Node retrieved successfully', node);
  } catch (error) {
    next(error);
  }
};

/**
 * Get all nodes for a sessionId
 * GET /api/nodes/session/:sessionId
 */
const getNodesBySession = async (req, res, next) => {
  try {
    const { sessionId } = req.params;
    const nodes = await NodeItem.find({ sessionId }).sort({ createdAt: 1 });

    return successResponse(res, 200, `Retrieved ${nodes.length} nodes for session '${sessionId}'`, nodes);
  } catch (error) {
    next(error);
  }
};

/**
 * Update node by custom string id
 * Saves whatever fields are passed in req.body
 * PATCH /api/nodes/:id
 */
const updateNode = async (req, res, next) => {
  try {
    const { id } = req.params;
    const updateData = req.body;

    const updatedNode = await NodeItem.findOneAndUpdate(
      { id },
      { $set: updateData },
      { new: true, runValidators: false, upsert: true }
    );

    return successResponse(res, 200, 'Node updated successfully', updatedNode);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createNode,
  bulkCreateNodes: createNode, // Handle both / and /bulk seamlessly
  getNodeById,
  getNodesBySession,
  updateNode,
};
