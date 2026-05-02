const expenseService = require('../services/expenseService');
const { validateExpense, createExpenseSchema, updateExpenseSchema, queryExpenseSchema } = require('../validations/expenseValidation');

/**
 * Expense Controller
 *
 * Handles HTTP requests for expense CRUD operations.
 * Validates input and delegates business logic to service layer.
 */

// Create a new expense
const createExpense = async (req, res) => {
  try {
    // Validate request body
    const validation = await validateExpense(req.body, createExpenseSchema);
    if (!validation.success) {
      return res.status(400).json({
        success: false,
        message: 'Validation error',
        errors: validation.errors,
      });
    }

    // Call service to create expense
    const result = await expenseService.createExpense(validation.data);

    res.status(201).json(result);
  } catch (error) {
    console.error('Error creating expense:', error);

    if (error.code === 'MONTH_EXISTS') {
      return res.status(error.statusCode || 409).json({
        success: false,
        message: error.message,
        code: error.code,
      });
    }

    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message,
    });
  }
};

// Get all expenses with optional search and sort
const getAllExpenses = async (req, res) => {
  try {
    // Validate query parameters
    const validation = await validateExpense(req.query, queryExpenseSchema);
    if (!validation.success) {
      return res.status(400).json({
        success: false,
        message: 'Invalid query parameters',
        errors: validation.errors,
      });
    }

    const { search, sortBy, page, limit } = validation.data;
    console.log('[Debug] Query Params:', { search, sortBy, page, limit });

    let result;

    // If search is provided, get expense for that month
    if (search) {
      result = await expenseService.getExpensesByMonth(search);
    } else {
      // Get all expenses with pagination and sorting
      result = await expenseService.getAllExpenses({
        sortBy,
        page,
        limit,
      });
    }

    res.status(200).json(result);
  } catch (error) {
    console.error('Error fetching expenses:', error);

    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message,
    });
  }
};

// Get expense by ID
const getExpenseById = async (req, res) => {
  try {
    const { id } = req.params;

    const result = await expenseService.getExpenseById(id);

    res.status(200).json(result);
  } catch (error) {
    console.error('Error fetching expense:', error);

    if (error.code === 'NOT_FOUND') {
      return res.status(error.statusCode || 404).json({
        success: false,
        message: error.message,
        code: error.code,
      });
    }

    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message,
    });
  }
};

// Get expense by month
const getExpenseByMonth = async (req, res) => {
  try {
    const { month } = req.params;

    // Validate month format
    if (!/^\d{4}-\d{2}$/.test(month)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid month format. Use YYYY-MM',
      });
    }

    const result = await expenseService.getExpenseByExpenseMonth(month);

    res.status(200).json(result);
  } catch (error) {
    console.error('Error fetching expense by month:', error);

    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message,
    });
  }
};

// Update an expense
const updateExpense = async (req, res) => {
  try {
    const { id } = req.params;

    // Validate request body
    const validation = await validateExpense(req.body, updateExpenseSchema);
    if (!validation.success) {
      return res.status(400).json({
        success: false,
        message: 'Validation error',
        errors: validation.errors,
      });
    }

    // Call service to update expense
    const result = await expenseService.updateExpense(id, validation.data);

    res.status(200).json(result);
  } catch (error) {
    console.error('Error updating expense:', error);

    if (error.code === 'NOT_FOUND') {
      return res.status(error.statusCode || 404).json({
        success: false,
        message: error.message,
        code: error.code,
      });
    }

    if (error.code === 'MONTH_EXISTS') {
      return res.status(error.statusCode || 409).json({
        success: false,
        message: error.message,
        code: error.code,
      });
    }

    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message,
    });
  }
};

// Delete an expense
const deleteExpense = async (req, res) => {
  try {
    const { id } = req.params;

    const result = await expenseService.deleteExpense(id);

    res.status(200).json(result);
  } catch (error) {
    console.error('Error deleting expense:', error);

    if (error.code === 'NOT_FOUND') {
      return res.status(error.statusCode || 404).json({
        success: false,
        message: error.message,
        code: error.code,
      });
    }

    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message,
    });
  }
};

// Get dashboard statistics
const getDashboardStats = async (req, res) => {
  try {
    const result = await expenseService.getDashboardStats();

    res.status(200).json(result);
  } catch (error) {
    console.error('Error fetching dashboard stats:', error);

    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message,
    });
  }
};

module.exports = {
  createExpense,
  getAllExpenses,
  getExpenseById,
  getExpenseByMonth,
  updateExpense,
  deleteExpense,
  getDashboardStats,
};
