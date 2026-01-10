'use strict';

const asyncHandler = require('express-async-handler');
const Board = require('../models/board.model');
const List = require('../models/list.model');
const Card = require('../models/card.model');
const Label = require('../models/label.model');
const { sendResponse } = require('../utils/helpers');

/**
 * @desc  Get all boards for the authenticated user
 * @route GET /api/boards
 * @access Private
 */
const getBoards = asyncHandler(async (req, res) => {
  const boards = await Board.find({
    $or: [{ owner: req.user._id }, { 'members.user': req.user._id }],
    isArchived: false,
  })
    .populate('owner', 'name email color')
    .sort({ updatedAt: -1 });

  sendResponse(res, 200, { boards, count: boards.length });
});

/**
 * @desc  Create a new board
 * @route POST /api/boards
 * @access Private
 */
const createBoard = asyncHandler(async (req, res) => {
  const { title, description, background } = req.body;

  if (!title?.trim()) {
    res.status(422);
    throw new Error('Board title is required');
  }

  const board = await Board.create({
    title: title.trim(),
    description: description?.trim() || '',
    background,
    owner: req.user._id,
    members: [{ user: req.user._id, role: 'admin' }],
  });

  await board.populate('owner', 'name email color');
  sendResponse(res, 201, { board }, 'Board created');
});

/**
 * @desc  Get a single board with all lists and cards
 * @route GET /api/boards/:id
 * @access Private
 */
const getBoardById = asyncHandler(async (req, res) => {
  const board = await Board.findById(req.params.id)
    .populate('owner', 'name email color')
    .populate('members.user', 'name email color')
    .populate('labels');

  if (!board) {
    res.status(404);
    throw new Error('Board not found');
  }

  // Authorization check
  const isMember =
    board.owner._id.equals(req.user._id) ||
    board.members.some((m) => m.user._id.equals(req.user._id));

  if (!isMember) {
    res.status(403);
    throw new Error('Access denied');
  }

  // Fetch lists in order
  const lists = await List.find({ board: board._id, isArchived: false })
    .sort({ position: 1 })
    .populate({
      path: 'cards',
      match: { isArchived: false },
      populate: [
        { path: 'labels', select: 'name color' },
        { path: 'assignees', select: 'name email color' },
      ],
      options: { sort: { position: 1 } },
    });

  sendResponse(res, 200, { board, lists });
});

/**
 * @desc  Update a board (title, description, background, star)
 * @route PATCH /api/boards/:id
 * @access Private
 */
const updateBoard = asyncHandler(async (req, res) => {
  const board = await Board.findById(req.params.id);

  if (!board) {
    res.status(404);
    throw new Error('Board not found');
  }

  if (!board.owner.equals(req.user._id)) {
    res.status(403);
    throw new Error('Only the board owner can update it');
  }

  const { title, description, background, isStarred } = req.body;
  if (title !== undefined) board.title = title.trim();
  if (description !== undefined) board.description = description.trim();
  if (background !== undefined) board.background = background;
  if (isStarred !== undefined) board.isStarred = isStarred;

  await board.save();
  await board.populate('owner', 'name email color');
  sendResponse(res, 200, { board }, 'Board updated');
});

/**
 * @desc  Archive / delete a board
 * @route DELETE /api/boards/:id
 * @access Private
 */
const deleteBoard = asyncHandler(async (req, res) => {
  const board = await Board.findById(req.params.id);

  if (!board) {
    res.status(404);
    throw new Error('Board not found');
  }

  if (!board.owner.equals(req.user._id)) {
    res.status(403);
    throw new Error('Only the board owner can delete it');
  }

  // Cascade delete: remove lists, cards, labels
  const lists = await List.find({ board: board._id });
  const listIds = lists.map((l) => l._id);
  await Card.deleteMany({ list: { $in: listIds } });
  await List.deleteMany({ board: board._id });
  await Label.deleteMany({ board: board._id });
  await board.deleteOne();

  sendResponse(res, 200, {}, 'Board deleted');
});

module.exports = { getBoards, createBoard, getBoardById, updateBoard, deleteBoard };
