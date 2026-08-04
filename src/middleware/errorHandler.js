const { errorResponse } = require('../utils/responseHandler');

/**
 * Async Error Handler Middleware
 */
const errorHandler = (err, req, res, next) => {
  console.error('Unhandled Error:', err);

  // Handle Mongoose Validation Error
  if (err.name === 'ValidationError') {
    const errors = Object.values(err.errors).map((e) => e.message);
    return errorResponse(res, 400, 'Validation Error', errors);
  }

  // Handle Mongoose Duplicate Key Error
  if (err.code === 11000) {
    const field = Object.keys(err.keyValue).join(', ');
    return errorResponse(res, 409, `Duplicate value for field: ${field}`);
  }

  // Handle Mongoose Cast Error (Invalid ID format, etc.)
  if (err.name === 'CastError') {
    return errorResponse(res, 400, `Invalid value for field: ${err.path}`);
  }

  const statusCode = err.statusCode || 500;
  const message = err.message || 'Internal Server Error';

  return errorResponse(res, statusCode, message);
};

module.exports = errorHandler;
