'use strict';

const express = require('express');
const { createList, updateList, reorderLists, deleteList } = require('../controllers/list.controller');
const { protect } = require('../middleware/auth.middleware');

const router = express.Router();

router.use(protect);

router.post('/', createList);
router.patch('/reorder', reorderLists);
router.route('/:id').patch(updateList).delete(deleteList);

module.exports = router;
