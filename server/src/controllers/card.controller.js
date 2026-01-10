'use strict';

const asyncHandler = require('express-async-handler');
const Card = require('../models/card.model');
const List = require('../models/list.model');
const Board = require('../models/board.model');
const { sendResponse, reorderPositions } = require('../utils/helpers');

const populateCard = {
  path: 'labels assignees',
  select: 'name color email',
};

/**
 * Helper: verify user has access to the board that owns this card
 */
const verifyCardAccess = async (card, userId) => {
  const board = await Board.findById(card.board);
  if (!board) return null;
  return board.owner.equals(userId) || board.members.some((m) => m.user.equals(userId));
};

/**
 * @desc  Create a card inside a list
 * @route POST /api/cards
 * @access Private
 */
const createCard = asyncHandler(async (req, res) => {
  const { title, listId, boardId } = req.body;

  if (!title?.trim() || !listId || !boardId) {
    res.status(422);
    throw new Error('title, listId, and boardId are required');
  }

  const list = await List.findById(listId);
  if (!list) {
    res.status(404);
    throw new Error('List not found');
  }

  const cardCount = await Card.countDocuments({ list: listId, isArchived: false });

  const card = await Card.create({
    title: title.trim(),
    list: listId,
    board: boardId,
    position: cardCount,
  });

  await List.findByIdAndUpdate(listId, { $push: { cards: card._id } });

  sendResponse(res, 201, { card }, 'Card created');
});

/**
 * @desc  Get a single card by ID
 * @route GET /api/cards/:id
 * @access Private
 */
const getCardById = asyncHandler(async (req, res) => {
  const card = await Card.findById(req.params.id)
    .populate('labels', 'name color')
    .populate('assignees', 'name email color')
    .populate('comments.author', 'name email color');

  if (!card) {
    res.status(404);
    throw new Error('Card not found');
  }

  sendResponse(res, 200, { card });
});

/**
 * @desc  Update a card's properties
 * @route PATCH /api/cards/:id
 * @access Private
 */
const updateCard = asyncHandler(async (req, res) => {
  const card = await Card.findById(req.params.id);
  if (!card) {
    res.status(404);
    throw new Error('Card not found');
  }

  const hasAccess = await verifyCardAccess(card, req.user._id);
  if (!hasAccess) {
    res.status(403);
    throw new Error('Access denied');
  }

  const { title, description, dueDate, priority, labels, assignees, coverColor, isArchived } =
    req.body;

  if (title !== undefined) card.title = title.trim();
  if (description !== undefined) card.description = description;
  if (dueDate !== undefined) card.dueDate = dueDate;
  if (priority !== undefined) card.priority = priority;
  if (labels !== undefined) card.labels = labels;
  if (assignees !== undefined) card.assignees = assignees;
  if (coverColor !== undefined) card.coverColor = coverColor;
  if (isArchived !== undefined) card.isArchived = isArchived;

  await card.save();
  await card.populate('labels', 'name color');
  await card.populate('assignees', 'name email color');

  sendResponse(res, 200, { card }, 'Card updated');
});

/**
 * @desc  Move a card between lists or reorder within list (DnD)
 * @route PATCH /api/cards/move
 * @access Private
 */
const moveCard = asyncHandler(async (req, res) => {
  const { cardId, sourceListId, destinationListId, sourceCardIds, destinationCardIds } = req.body;

  if (!cardId || !sourceListId || !destinationListId) {
    res.status(422);
    throw new Error('cardId, sourceListId, destinationListId are required');
  }

  const card = await Card.findById(cardId);
  if (!card) {
    res.status(404);
    throw new Error('Card not found');
  }

  const isSameList = sourceListId === destinationListId;

  if (!isSameList) {
    // Remove from source list, add to destination
    await List.findByIdAndUpdate(sourceListId, { $pull: { cards: cardId } });
    await List.findByIdAndUpdate(destinationListId, { $push: { cards: cardId } });
    card.list = destinationListId;
    await card.save();
  }

  // Reorder positions in both lists
  if (sourceCardIds?.length) {
    await reorderPositions(Card, sourceCardIds);
    await List.findByIdAndUpdate(sourceListId, { $set: { cards: sourceCardIds } });
  }

  if (!isSameList && destinationCardIds?.length) {
    await reorderPositions(Card, destinationCardIds);
    await List.findByIdAndUpdate(destinationListId, { $set: { cards: destinationCardIds } });
  }

  sendResponse(res, 200, {}, 'Card moved');
});

/**
 * @desc  Add a comment to a card
 * @route POST /api/cards/:id/comments
 * @access Private
 */
const addComment = asyncHandler(async (req, res) => {
  const { text } = req.body;
  if (!text?.trim()) {
    res.status(422);
    throw new Error('Comment text is required');
  }

  const card = await Card.findByIdAndUpdate(
    req.params.id,
    { $push: { comments: { text: text.trim(), author: req.user._id } } },
    { new: true }
  ).populate('comments.author', 'name email color');

  if (!card) {
    res.status(404);
    throw new Error('Card not found');
  }

  sendResponse(res, 201, { comments: card.comments }, 'Comment added');
});

/**
 * @desc  Update checklist item
 * @route PATCH /api/cards/:id/checklist/:itemId
 * @access Private
 */
const updateChecklistItem = asyncHandler(async (req, res) => {
  const { isCompleted, text } = req.body;

  const card = await Card.findOneAndUpdate(
    { _id: req.params.id, 'checklist._id': req.params.itemId },
    {
      $set: {
        'checklist.$.isCompleted': isCompleted,
        ...(text && { 'checklist.$.text': text }),
      },
    },
    { new: true }
  );

  if (!card) {
    res.status(404);
    throw new Error('Card or checklist item not found');
  }

  sendResponse(res, 200, { checklist: card.checklist }, 'Checklist updated');
});

/**
 * @desc  Add checklist item to card
 * @route POST /api/cards/:id/checklist
 * @access Private
 */
const addChecklistItem = asyncHandler(async (req, res) => {
  const { text } = req.body;
  if (!text?.trim()) {
    res.status(422);
    throw new Error('Checklist item text is required');
  }

  const card = await Card.findByIdAndUpdate(
    req.params.id,
    { $push: { checklist: { text: text.trim(), isCompleted: false } } },
    { new: true }
  );

  if (!card) {
    res.status(404);
    throw new Error('Card not found');
  }

  sendResponse(res, 201, { checklist: card.checklist }, 'Item added');
});

/**
 * @desc  Delete a card
 * @route DELETE /api/cards/:id
 * @access Private
 */
const deleteCard = asyncHandler(async (req, res) => {
  const card = await Card.findById(req.params.id);
  if (!card) {
    res.status(404);
    throw new Error('Card not found');
  }

  await List.findByIdAndUpdate(card.list, { $pull: { cards: card._id } });
  await card.deleteOne();

  sendResponse(res, 200, {}, 'Card deleted');
});

module.exports = {
  createCard,
  getCardById,
  updateCard,
  moveCard,
  addComment,
  addChecklistItem,
  updateChecklistItem,
  deleteCard,
};
