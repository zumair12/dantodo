'use strict';

const express = require('express');
const {
  getBoards,
  createBoard,
  getBoardById,
  updateBoard,
  deleteBoard,
} = require('../controllers/board.controller');
const { protect } = require('../middleware/auth.middleware');

const router = express.Router();

router.use(protect);

router.route('/').get(getBoards).post(createBoard);
router.route('/:id').get(getBoardById).patch(updateBoard).delete(deleteBoard);

module.exports = router;
