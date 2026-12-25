const express = require('express');
const { createTask, getTasks } = require('../controllers/taskController');
const userAuth = require('../middleware/userAuth');

const router = express.Router();

router.get('/', userAuth, getTasks);
router.post('/', userAuth, createTask);

module.exports = router;
