const mongoose = require('mongoose');
const Task = require('../models/Task');

const DUE_DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;
const VALID_STATUSES = ['todo', 'in-progress', 'completed'];
const VALID_PRIORITIES = ['low', 'medium', 'high'];

/**
 * POST /api/tasks
 * Create a new task owned by the authenticated user.
 */
async function createTask(req, res) {
  try {
    if (!req.user || !req.user._id) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required.',
      });
    }

    const { title, project, priority, dueDate, estimatedHours, description } = req.body || {};

    // Validate required string fields
    if (typeof title !== 'string' || !title.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Task title is required and must be a non-empty string.',
      });
    }

    if (typeof dueDate !== 'string' || !dueDate.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Due date is required and must be a non-empty string in YYYY-MM-DD format.',
      });
    }

    // Build payload with explicit allowlisted fields only (status uses model default)
    const taskData = {
      user: req.user._id,
      title: title.trim(),
      dueDate: dueDate.trim(),
    };

    if (typeof project === 'string' && project.trim()) {
      taskData.project = project.trim();
    }
    if (priority !== undefined) {
      taskData.priority = priority;
    }
    if (estimatedHours !== undefined) {
      taskData.estimatedHours = estimatedHours;
    }
    if (typeof description === 'string' && description.trim()) {
      taskData.description = description.trim();
    }

    const task = await Task.create(taskData);

    return res.status(201).json({
      success: true,
      message: 'Task created successfully.',
      task,
    });
  } catch (error) {
    if (error && error.name === 'ValidationError') {
      const firstError = Object.values(error.errors)[0];
      return res.status(400).json({
        success: false,
        message: firstError ? firstError.message : 'Invalid task input.',
      });
    }

    if (error && error.name === 'CastError') {
      return res.status(400).json({
        success: false,
        message: `Invalid value for ${error.path}.`,
      });
    }

    console.error('Create task error:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Internal server error while creating task.',
    });
  }
}

/**
 * GET /api/tasks
 * Retrieve all tasks belonging to the authenticated user, sorted newest first.
 */
async function getTasks(req, res) {
  try {
    if (!req.user || !req.user._id) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required.',
      });
    }

    const tasks = await Task.find({ user: req.user._id }).sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      message: 'Tasks retrieved successfully.',
      count: tasks.length,
      tasks,
    });
  } catch (error) {
    console.error('Get tasks error:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Internal server error while retrieving tasks.',
    });
  }
}

/**
 * PATCH /api/tasks/:id (or PUT)
 * Partially update an existing task owned by the authenticated user.
 */
async function updateTask(req, res) {
  try {
    if (!req.user || !req.user._id) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required.',
      });
    }

    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid task ID.',
      });
    }

    const { title, project, status, priority, dueDate, estimatedHours, description } =
      req.body || {};

    const updates = {};

    if (title !== undefined) {
      if (typeof title !== 'string' || !title.trim()) {
        return res.status(400).json({
          success: false,
          message: 'Task title must be a non-empty string.',
        });
      }
      updates.title = title.trim();
    }

    if (project !== undefined) {
      if (typeof project !== 'string') {
        return res.status(400).json({
          success: false,
          message: 'Project must be a string.',
        });
      }
      updates.project = project.trim();
    }

    if (description !== undefined) {
      if (typeof description !== 'string') {
        return res.status(400).json({
          success: false,
          message: 'Description must be a string.',
        });
      }
      updates.description = description;
    }

    if (dueDate !== undefined) {
      if (typeof dueDate !== 'string' || !DUE_DATE_REGEX.test(dueDate.trim())) {
        return res.status(400).json({
          success: false,
          message: 'Due date must be in YYYY-MM-DD format.',
        });
      }
      updates.dueDate = dueDate.trim();
    }

    if (estimatedHours !== undefined) {
      if (
        typeof estimatedHours !== 'number' ||
        !Number.isFinite(estimatedHours) ||
        estimatedHours < 0
      ) {
        return res.status(400).json({
          success: false,
          message: 'Estimated hours must be a non-negative number.',
        });
      }
      updates.estimatedHours = estimatedHours;
    }

    if (status !== undefined) {
      if (!VALID_STATUSES.includes(status)) {
        return res.status(400).json({
          success: false,
          message: `Status must be one of: ${VALID_STATUSES.join(', ')}.`,
        });
      }
      updates.status = status;
    }

    if (priority !== undefined) {
      if (!VALID_PRIORITIES.includes(priority)) {
        return res.status(400).json({
          success: false,
          message: `Priority must be one of: ${VALID_PRIORITIES.join(', ')}.`,
        });
      }
      updates.priority = priority;
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({
        success: false,
        message: 'No valid update fields provided.',
      });
    }

    const updatedTask = await Task.findOneAndUpdate(
      { _id: id, user: req.user._id },
      { $set: updates },
      { new: true, runValidators: true }
    );

    if (!updatedTask) {
      return res.status(404).json({
        success: false,
        message: 'Task not found.',
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Task updated successfully.',
      task: updatedTask,
    });
  } catch (error) {
    if (error && error.name === 'ValidationError') {
      const firstError = Object.values(error.errors)[0];
      return res.status(400).json({
        success: false,
        message: firstError ? firstError.message : 'Invalid task update data.',
      });
    }

    if (error && error.name === 'CastError') {
      return res.status(400).json({
        success: false,
        message: `Invalid value for ${error.path}.`,
      });
    }

    console.error('Update task error:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Internal server error while updating task.',
    });
  }
}

module.exports = {
  createTask,
  getTasks,
  updateTask,
};
