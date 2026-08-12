const AlternateDecision = require('../models/AlternateDecision');
const AlternateGraphNode = require('../models/AlternateGraphNode');
const { successResponse, errorResponse } = require('../utils/responseHandler');

/**
 * Store alternate decision cards into alternate_decisions collection
 * POST /api/alternate-decisions
 */
const storeAlternateCards = async (req, res, next) => {
  try {
    const payload = req.body;

    if (!payload || (typeof payload === 'object' && Object.keys(payload).length === 0)) {
      return errorResponse(res, 400, 'Request body cannot be empty.');
    }

    let cardsToStore = [];
    const rootSessionId = payload.sessionId || null;

    if (Array.isArray(payload)) {
      cardsToStore = payload;
    } else if (Array.isArray(payload.alternatives)) {
      cardsToStore = payload.alternatives.map((card) => ({
        ...card,
        sessionId: card.sessionId || rootSessionId,
      }));
    } else if (Array.isArray(payload.cards)) {
      cardsToStore = payload.cards.map((card) => ({
        ...card,
        sessionId: card.sessionId || rootSessionId,
      }));
    } else if (typeof payload === 'object') {
      cardsToStore = [payload];
    }

    if (cardsToStore.length === 0) {
      return errorResponse(res, 400, 'No valid alternate decision cards found in payload.');
    }

    // Upsert each card by (sessionId + alternateId) to maintain idempotency
    const bulkOps = cardsToStore.map((card) => {
      const sessionId = card.sessionId || rootSessionId;
      const alternateId = card.alternateId;

      return {
        updateOne: {
          filter: { sessionId, alternateId },
          update: { $set: { ...card, sessionId, alternateId } },
          upsert: true,
        },
      };
    });

    await AlternateDecision.bulkWrite(bulkOps);

    // Fetch and return stored cards
    const sampleSessionId = cardsToStore[0].sessionId || rootSessionId;
    const storedCards = await AlternateDecision.find({
      sessionId: sampleSessionId,
      graphType: { $ne: 'LAST' },
    }).sort({ createdAt: 1 });

    return successResponse(
      res,
      201,
      `Stored ${cardsToStore.length} alternate decision card(s) successfully`,
      storedCards
    );
  } catch (error) {
    next(error);
  }
};

/**
 * Get alternate decision cards for a session (excludes convergence graph documents)
 * GET /api/alternate-decisions/:sessionId
 * Supports optional query parameter: ?alternateId=alt_001
 */
const getAlternateCards = async (req, res, next) => {
  try {
    const { sessionId } = req.params;
    const { alternateId } = req.query;

    if (!sessionId) {
      return errorResponse(res, 400, 'sessionId parameter is required.');
    }

    const filter = { sessionId, graphType: { $ne: 'LAST' } };
    if (alternateId) {
      filter.alternateId = alternateId;
    }

    const cards = await AlternateDecision.find(filter).sort({ createdAt: 1 });

    if (alternateId) {
      if (cards.length === 0) {
        return errorResponse(
          res,
          404,
          `Alternate card with alternateId '${alternateId}' for session '${sessionId}' not found.`
        );
      }
      return successResponse(
        res,
        200,
        `Retrieved alternate card '${alternateId}' for session '${sessionId}'`,
        cards.length === 1 ? cards[0] : cards
      );
    }

    return successResponse(
      res,
      200,
      `Retrieved ${cards.length} alternate decision card(s) for session '${sessionId}'`,
      cards
    );
  } catch (error) {
    next(error);
  }
};

/**
 * Get the convergence graph document for a session (identified by sessionId + graphType: "LAST")
 * GET /api/alternate-decisions/convergence-graph/:sessionId & GET /api/alternate-decisions/:sessionId/convergence-graph
 */
const getConvergenceGraph = async (req, res, next) => {
  try {
    const { sessionId } = req.params;

    if (!sessionId) {
      return errorResponse(res, 400, 'sessionId parameter is required.');
    }

    const convergenceDoc = await AlternateDecision.findOne({
      sessionId,
      graphType: 'LAST',
    });

    if (!convergenceDoc) {
      return errorResponse(
        res,
        404,
        `Convergence graph for session '${sessionId}' not found.`
      );
    }

    return successResponse(
      res,
      200,
      `Retrieved convergence graph for session '${sessionId}'`,
      convergenceDoc
    );
  } catch (error) {
    next(error);
  }
};

/**
 * Save alternate graph nodes into alternate_graph_nodes collection
 * POST /api/alternate-decisions/:alternateId/graph & POST /api/alternate-decisions/graph
 */
const saveAlternateGraph = async (req, res, next) => {
  try {
    const payload = req.body || {};
    const paramAlternateId = req.params.alternateId;

    const sessionId = payload.sessionId || req.query.sessionId;
    const alternateId = payload.alternateId || paramAlternateId || req.query.alternateId;

    if (!sessionId || !alternateId) {
      return errorResponse(res, 400, 'sessionId and alternateId are required to save an alternate graph.');
    }

    let nodesToStore = [];
    if (Array.isArray(payload)) {
      nodesToStore = payload;
    } else if (Array.isArray(payload.nodes)) {
      nodesToStore = payload.nodes;
    } else if (Array.isArray(payload.data)) {
      nodesToStore = payload.data;
    } else if (typeof payload === 'object' && payload.id) {
      nodesToStore = [payload];
    }

    if (nodesToStore.length === 0) {
      return errorResponse(res, 400, 'No valid nodes provided in request body under key "nodes".');
    }

    const formattedNodes = nodesToStore.map((node) => ({
      ...node,
      sessionId,
      alternateId,
    }));

    await AlternateGraphNode.deleteMany({ sessionId, alternateId });
    const storedNodes = await AlternateGraphNode.insertMany(formattedNodes);

    return successResponse(
      res,
      201,
      `Stored ${storedNodes.length} alternate graph node(s) for alternateId '${alternateId}'`,
      storedNodes
    );
  } catch (error) {
    next(error);
  }
};

/**
 * Get alternate graph nodes for a session and alternate decision
 * GET /api/alternate-decisions/:sessionId/:alternateId/graph
 */
const getAlternateGraph = async (req, res, next) => {
  try {
    const { sessionId, alternateId } = req.params;

    const nodes = await AlternateGraphNode.find({ sessionId, alternateId }).sort({ createdAt: 1 });

    if (nodes.length === 0) {
      return errorResponse(
        res,
        404,
        `No alternate graph found for session '${sessionId}' and alternateId '${alternateId}'.`
      );
    }

    return successResponse(
      res,
      200,
      `Retrieved ${nodes.length} alternate graph node(s) for alternateId '${alternateId}'`,
      nodes
    );
  } catch (error) {
    next(error);
  }
};

module.exports = {
  storeAlternateCards,
  getAlternateCards,
  getConvergenceGraph,
  saveAlternateGraph,
  getAlternateGraph,
};
