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
 * Query graph nodes dynamically using optional query parameters
 * GET /api/nodes
 * Supported query params: sessionId, graphLevel, parentId, domain, and any additional parameters
 */
const getNodes = async (req, res, next) => {
  try {
    const filter = {};

    if (req.query.sessionId) {
      filter.sessionId = req.query.sessionId;
    }
    if (req.query.graphLevel !== undefined) {
      filter.graphLevel = isNaN(Number(req.query.graphLevel))
        ? req.query.graphLevel
        : Number(req.query.graphLevel);
    }
    if (req.query.parentId !== undefined) {
      filter.parentId = req.query.parentId === 'null' ? null : req.query.parentId;
    }
    if (req.query.domain) {
      filter.domain = req.query.domain;
    }

    // Support any additional query parameters passed by n8n dynamically
    Object.keys(req.query).forEach((key) => {
      if (!['sessionId', 'graphLevel', 'parentId', 'domain'].includes(key)) {
        filter[key] = req.query[key];
      }
    });

    const nodes = await NodeItem.find(filter).sort({ createdAt: 1 });
    return successResponse(res, 200, `Retrieved ${nodes.length} nodes matching query criteria`, nodes);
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
 * Get ONLY expanded nodes for a sessionId (specifically for Workflow 4.2)
 * GET /api/nodes/:sessionId/expanded & GET /api/nodes/session/:sessionId/expanded
 */
const getExpandedNodesBySession = async (req, res, next) => {
  try {
    const { sessionId } = req.params;
    const expandedNodes = await NodeItem.find({ sessionId, expanded: true }).sort({ createdAt: 1 });

    return successResponse(
      res,
      200,
      `Retrieved ${expandedNodes.length} expanded nodes for session '${sessionId}'`,
      expandedNodes
    );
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
      { new: true, runValidators: false }
    );

    if (!updatedNode) {
      return errorResponse(res, 404, `Node with id '${id}' not found.`);
    }

    return successResponse(res, 200, 'Node updated successfully', updatedNode);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createNode,
  bulkCreateNodes: createNode,
  getNodes,
  getNodeById,
  getNodesBySession,
  getExpandedNodesBySession,
  updateNode,
};
