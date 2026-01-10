'use strict';

const express = require('express');
const {
  createCard,
  getCardById,
  updateCard,
  moveCard,
  addComment,
  addChecklistItem,
  updateChecklistItem,
  deleteCard,
} = require('../controllers/card.controller');
const { protect } = require('../middleware/auth.middleware');

const router = express.Router();

router.use(protect);

router.post('/', createCard);
router.patch('/move', moveCard);

router.route('/:id').get(getCardById).patch(updateCard).delete(deleteCard);
router.post('/:id/comments', addComment);
router.post('/:id/checklist', addChecklistItem);
router.patch('/:id/checklist/:itemId', updateChecklistItem);

module.exports = router;
