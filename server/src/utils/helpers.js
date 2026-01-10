'use strict';

const jwt = require('jsonwebtoken');

/**
 * Generate a signed JWT token for the given user ID
 * @param {string} id - MongoDB user ObjectId
 * @returns {string} Signed JWT token
 */
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRE || '30d',
  });
};

/**
 * Send a standardized JSON response
 */
const sendResponse = (res, statusCode, data, message = 'Success') => {
  res.status(statusCode).json({
    success: true,
    message,
    data,
  });
};

/**
 * Reorder an array of documents by position field
 * @param {Array} items - Array of Mongoose documents with position field
 */
const reorderPositions = async (Model, ids) => {
  const bulkOps = ids.map((id, index) => ({
    updateOne: {
      filter: { _id: id },
      update: { $set: { position: index } },
    },
  }));
  await Model.bulkWrite(bulkOps);
};

module.exports = { generateToken, sendResponse, reorderPositions };
