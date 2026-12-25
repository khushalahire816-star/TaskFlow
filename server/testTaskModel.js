const path = require('path');
const dns = require('dns');
const dotenv = require('dotenv');
const mongoose = require('mongoose');
const connectDB = require('./config/db');
const User = require('./models/User');
const Task = require('./models/Task');

dns.setServers(['1.1.1.1', '8.8.8.8']);
dotenv.config({ path: path.resolve(__dirname, '.env') });

async function runTaskModelTests() {
  let createdTaskId = null;

  try {
    await connectDB();

    // 1. Find an existing user
    const existingUser = await User.findOne();
    if (!existingUser) {
      console.log('No existing user found in the User collection. Register a user first and re-run this test.');
      return;
    }

    console.log(`Using existing user: ${existingUser.email} (${existingUser._id})`);

    // 2. Create and save a test task
    const task = new Task({
      user: existingUser._id,
      title: 'Task Model Test',
      project: '#TEST',
      status: 'todo',
      priority: 'medium',
      dueDate: '2026-12-30',
      estimatedHours: 2,
      description: 'Temporary task model test',
    });

    const savedTask = await task.save();
    createdTaskId = savedTask._id;

    console.log('Test task saved successfully:');
    console.log({
      id: savedTask._id.toString(),
      user: savedTask.user.toString(),
      title: savedTask.title,
      project: savedTask.project,
      status: savedTask.status,
      priority: savedTask.priority,
      dueDate: savedTask.dueDate,
      estimatedHours: savedTask.estimatedHours,
      description: savedTask.description,
      createdAt: savedTask.createdAt,
    });

    // 3. Test validation: invalid status
    const invalidStatusTask = new Task({
      user: existingUser._id,
      title: 'Invalid Status Test',
      status: 'invalid-status',
      dueDate: '2026-12-30',
    });

    try {
      await invalidStatusTask.validate();
      throw new Error('Expected validation error for invalid status, but validation passed.');
    } catch (validationError) {
      if (validationError.name === 'ValidationError') {
        console.log('Validation check (invalid status) passed:', validationError.errors.status.message);
      } else {
        throw validationError;
      }
    }

    // 4. Test validation: missing title
    const missingTitleTask = new Task({
      user: existingUser._id,
      dueDate: '2026-12-30',
    });

    try {
      await missingTitleTask.validate();
      throw new Error('Expected validation error for missing title, but validation passed.');
    } catch (validationError) {
      if (validationError.name === 'ValidationError') {
        console.log('Validation check (missing title) passed:', validationError.errors.title.message);
      } else {
        throw validationError;
      }
    }
  } catch (error) {
    console.error('Task model test failed:', error.message);
    process.exitCode = 1;
  } finally {
    // 5. Clean up test task if created
    if (createdTaskId) {
      try {
        await Task.findByIdAndDelete(createdTaskId);
        console.log(`Cleaned up test task (${createdTaskId}).`);
      } catch (cleanupError) {
        console.error('Failed to clean up test task:', cleanupError.message);
      }
    }

    // 6. Disconnect from MongoDB
    await mongoose.disconnect();
    console.log('MongoDB connection closed.');
  }
}

runTaskModelTests();
