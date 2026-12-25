const mongoose = require('mongoose');

const attachmentSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Attachment name is required'],
  },
  size: {
    type: Number,
  },
  mimeType: {
    type: String,
  },
  url: {
    type: String,
  },
  uploadedAt: {
    type: Date,
    default: Date.now,
  },
});

const commentSchema = new mongoose.Schema({
  authorId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
  },
  authorName: {
    type: String,
    required: [true, 'Comment author name is required'],
  },
  content: {
    type: String,
    required: [true, 'Comment content is required'],
    trim: true,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

const activitySchema = new mongoose.Schema({
  text: {
    type: String,
    required: [true, 'Activity text is required'],
  },
  meta: {
    type: String,
  },
  color: {
    type: String,
    enum: ['primary', 'secondary', 'tertiary'],
    default: 'secondary',
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

const taskSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Task owner is required'],
    },
    title: {
      type: String,
      required: [true, 'Task title is required'],
      trim: true,
    },
    project: {
      type: String,
      default: '#CORE',
      trim: true,
    },
    status: {
      type: String,
      enum: ['todo', 'in-progress', 'completed'],
      default: 'todo',
    },
    priority: {
      type: String,
      enum: ['low', 'medium', 'high'],
      default: 'medium',
    },
    dueDate: {
      type: String,
      required: [true, 'Due date is required'],
      match: [/^\d{4}-\d{2}-\d{2}$/, 'Due date must be in YYYY-MM-DD format'],
    },
    estimatedHours: {
      type: Number,
      default: 6.0,
      min: [0, 'Estimated hours cannot be negative'],
    },
    description: {
      type: String,
      default: 'No description provided.',
    },
    attachments: [attachmentSchema],
    comments: [commentSchema],
    activity: [activitySchema],
  },
  {
    timestamps: true,
  }
);

taskSchema.index({ user: 1, createdAt: -1 });

module.exports = mongoose.model('Task', taskSchema);
