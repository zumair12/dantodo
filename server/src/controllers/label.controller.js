'use strict';

const asyncHandler = require('express-async-handler');
const Label = require('../models/label.model');
const Board = require('../models/board.model');
const { sendResponse } = require('../utils/helpers');

/**
 * @desc  Get all labels for a board
 * @route GET /api/labels?boardId=xxx
 * @access Private
 */
const getLabelsByBoard = asyncHandler(async (req, res) => {
  const { boardId } = req.query;
  if (!boardId) {
    res.status(422);
    throw new Error('boardId query param is required');
  }
  const labels = await Label.find({ board: boardId });
  sendResponse(res, 200, { labels });
});

/**
 * @desc  Create a new label for a board
 * @route POST /api/labels
 * @access Private
 */
const createLabel = asyncHandler(async (req, res) => {
  const { name, color, boardId } = req.body;
  if (!name?.trim() || !color || !boardId) {
    res.status(422);
    throw new Error('name, color, and boardId are required');
  }

  const label = await Label.create({ name: name.trim(), color, board: boardId });
  await Board.findByIdAndUpdate(boardId, { $push: { labels: label._id } });

  sendResponse(res, 201, { label }, 'Label created');
});

/**
 * @desc  Update a label
 * @route PATCH /api/labels/:id
 * @access Private
 */
const updateLabel = asyncHandler(async (req, res) => {
  const { name, color } = req.body;
  const label = await Label.findByIdAndUpdate(
    req.params.id,
    { ...(name && { name }), ...(color && { color }) },
    { new: true, runValidators: true }
  );

  if (!label) {
    res.status(404);
    throw new Error('Label not found');
  }

  sendResponse(res, 200, { label }, 'Label updated');
});

/**
 * @desc  Delete a label
 * @route DELETE /api/labels/:id
 * @access Private
 */
const deleteLabel = asyncHandler(async (req, res) => {
  const label = await Label.findById(req.params.id);
  if (!label) {
    res.status(404);
    throw new Error('Label not found');
  }

  await Board.findByIdAndUpdate(label.board, { $pull: { labels: label._id } });
  await label.deleteOne();

  sendResponse(res, 200, {}, 'Label deleted');
});

module.exports = { getLabelsByBoard, createLabel, updateLabel, deleteLabel };
