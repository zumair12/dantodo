'use strict';

const express = require('express');
const { getLabelsByBoard, createLabel, updateLabel, deleteLabel } = require('../controllers/label.controller');
const { protect } = require('../middleware/auth.middleware');

const router = express.Router();

router.use(protect);

router.route('/').get(getLabelsByBoard).post(createLabel);
router.route('/:id').patch(updateLabel).delete(deleteLabel);

module.exports = router;
