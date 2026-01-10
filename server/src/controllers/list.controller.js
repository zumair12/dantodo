'use strict';

const asyncHandler = require('express-async-handler');
const List = require('../models/list.model');
const Board = require('../models/board.model');
const Card = require('../models/card.model');
const { sendResponse, reorderPositions } = require('../utils/helpers');

/**
 * Helper: verify board access
 */
const verifyBoardAccess = async (boardId, userId) => {
  const board = await Board.findById(boardId);
  if (!board) return null;
  const hasAccess =
    board.owner.equals(userId) || board.members.some((m) => m.user.equals(userId));
  return hasAccess ? board : false;
};

/**
 * @desc  Create a new list within a board
 * @route POST /api/lists
 * @access Private
 */
const createList = asyncHandler(async (req, res) => {
  const { title, boardId } = req.body;

  if (!title?.trim() || !boardId) {
    res.status(422);
    throw new Error('Title and boardId are required');
  }

  const board = await verifyBoardAccess(boardId, req.user._id);
  if (!board) {
    res.status(404);
    throw new Error('Board not found or access denied');
  }

  // Get next position
  const listCount = await List.countDocuments({ board: boardId, isArchived: false });

  const list = await List.create({
    title: title.trim(),
    board: boardId,
    position: listCount,
  });

  // Add to board's lists array
  await Board.findByIdAndUpdate(boardId, { $push: { lists: list._id } });

  sendResponse(res, 201, { list }, 'List created');
});

/**
 * @desc  Update a list (title or archive)
 * @route PATCH /api/lists/:id
 * @access Private
 */
const updateList = asyncHandler(async (req, res) => {
  const list = await List.findById(req.params.id);

  if (!list) {
    res.status(404);
    throw new Error('List not found');
  }

  const board = await verifyBoardAccess(list.board, req.user._id);
  if (board === false) {
    res.status(403);
    throw new Error('Access denied');
  }

  const { title, isArchived } = req.body;
  if (title !== undefined) list.title = title.trim();
  if (isArchived !== undefined) list.isArchived = isArchived;

  await list.save();
  sendResponse(res, 200, { list }, 'List updated');
});

/**
 * @desc  Reorder lists within a board (drag-and-drop)
 * @route PATCH /api/lists/reorder
 * @access Private
 */
const reorderLists = asyncHandler(async (req, res) => {
  const { boardId, listIds } = req.body;

  if (!boardId || !Array.isArray(listIds)) {
    res.status(422);
    throw new Error('boardId and listIds array are required');
  }

  const board = await verifyBoardAccess(boardId, req.user._id);
  if (!board) {
    res.status(403);
    throw new Error('Access denied');
  }

  await reorderPositions(List, listIds);
  await Board.findByIdAndUpdate(boardId, { $set: { lists: listIds } });

  sendResponse(res, 200, {}, 'Lists reordered');
});

/**
 * @desc  Delete a list and its cards
 * @route DELETE /api/lists/:id
 * @access Private
 */
const deleteList = asyncHandler(async (req, res) => {
  const list = await List.findById(req.params.id);

  if (!list) {
    res.status(404);
    throw new Error('List not found');
  }

  const board = await verifyBoardAccess(list.board, req.user._id);
  if (board === false) {
    res.status(403);
    throw new Error('Access denied');
  }

  await Card.deleteMany({ list: list._id });
  await Board.findByIdAndUpdate(list.board, { $pull: { lists: list._id } });
  await list.deleteOne();

  sendResponse(res, 200, {}, 'List deleted');
});

module.exports = { createList, updateList, reorderLists, deleteList };
