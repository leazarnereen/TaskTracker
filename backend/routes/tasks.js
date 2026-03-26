const express = require('express');
const { body } = require('express-validator');
const {
  getTasks, createTask, getTask,
  updateTask, deleteTask, toggleComplete
} = require('../controllers/taskController');
const { protect } = require('../middleware/auth');

const router = express.Router();

const taskValidation = [
  body('title').optional().trim().notEmpty().withMessage('Title cannot be empty').isLength({ max: 100 }),
  body('description').optional().trim().isLength({ max: 1000 }),
  body('status').optional().isIn(['todo', 'inprogress', 'done']).withMessage('Invalid status'),
  body('priority').optional().isIn(['low', 'medium', 'high']).withMessage('Invalid priority'),
  body('dueDate').optional({ nullable: true }).isISO8601().withMessage('Invalid date format')
];

router.use(protect);

router.route('/')
  .get(getTasks)
  .post([
    body('title').trim().notEmpty().withMessage('Title is required').isLength({ max: 100 }),
    ...taskValidation.slice(1)
  ], createTask);

router.route('/:id')
  .get(getTask)
  .put(taskValidation, updateTask)
  .delete(deleteTask);

router.patch('/:id/complete', toggleComplete);

module.exports = router;
