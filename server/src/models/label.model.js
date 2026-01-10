'use strict';

const mongoose = require('mongoose');

const labelSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Label name is required'],
      trim: true,
      maxlength: [50, 'Label name must be no more than 50 characters'],
    },
    color: {
      type: String,
      required: [true, 'Label color is required'],
      match: [/^#[0-9A-Fa-f]{6}$/, 'Color must be a valid hex color'],
    },
    board: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Board',
      required: true,
    },
  },
  {
    timestamps: true,
    toJSON: { versionKey: false },
  }
);

labelSchema.index({ board: 1 });

module.exports = mongoose.model('Label', labelSchema);
