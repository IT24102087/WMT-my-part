const express = require('express');
const expenseController = require('../controllers/expenseController');

const router = express.Router();

/**
 * Expense Routes
 *
 * POST   /api/v1/expenses              - Create a new expense
 * GET    /api/v1/expenses              - Get all expenses (with search/sort/pagination)
 * GET    /api/v1/expenses/:id          - Get expense by ID
 * GET    /api/v1/expenses/month/:month - Get expense by month (YYYY-MM)
 * PUT    /api/v1/expenses/:id          - Update an expense
 * DELETE /api/v1/expenses/:id          - Delete an expense
 * GET    /api/v1/expenses/stats/dashboard - Get dashboard statistics
 */

// Dashboard statistics
router.get('/dashboard/stats', expenseController.getDashboardStats);

// Create new expense
router.post('/', expenseController.createExpense);

// Get all expenses
router.get('/', expenseController.getAllExpenses);

// Get expense by month (must come before /:id to avoid conflict)
router.get('/month/:month', expenseController.getExpenseByMonth);

// Get expense by ID
router.get('/:id', expenseController.getExpenseById);

// Update expense
router.put('/:id', expenseController.updateExpense);

// Delete expense
router.delete('/:id', expenseController.deleteExpense);

module.exports = router;
