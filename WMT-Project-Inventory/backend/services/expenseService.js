const Expense = require('../models/Expense');

/**
 * Expense Service
 *
 * Handles business logic for expense management.
 * Enforces one-expense-per-month constraint and provides CRUD operations.
 */

class ExpenseService {
  /**
   * Create a new expense
   *
   * Validates that no expense already exists for this month.
   *
   * @param {Object} expenseData - The expense data
   * @param {Number} expenseData.amount - Expense amount
   * @param {String} expenseData.expenseMonth - Month in YYYY-MM format
   * @param {String} expenseData.description - Optional description
   * @returns {Promise<Object>} The created expense
   * @throws {Error} If expense already exists for month
   */
  async createExpense(expenseData) {
    try {
      // Check if expense already exists for this month
      const existingExpense = await Expense.findOne({
        expenseMonth: expenseData.expenseMonth,
      });

      if (existingExpense) {
        const error = new Error(
          `An expense already exists for ${expenseData.expenseMonth}. Please update the existing expense instead.`
        );
        error.code = 'MONTH_EXISTS';
        error.statusCode = 409;
        throw error;
      }

      // Create new expense
      const expense = new Expense(expenseData);
      await expense.save();

      return {
        success: true,
        data: expense.toJSON(),
        message: 'Expense created successfully',
      };
    } catch (error) {
      throw error;
    }
  }

  /**
   * Get expense by ID
   *
   * @param {String} id - The expense ID
   * @returns {Promise<Object>} The expense
   * @throws {Error} If expense not found
   */
  async getExpenseById(id) {
    try {
      const expense = await Expense.findById(id);

      if (!expense) {
        const error = new Error(`Expense not found: ${id}`);
        error.code = 'NOT_FOUND';
        error.statusCode = 404;
        throw error;
      }

      return {
        success: true,
        data: expense.toJSON(),
      };
    } catch (error) {
      throw error;
    }
  }

  /**
   * Get expense by expense month
   *
   * @param {String} expenseMonth - The month in YYYY-MM format
   * @returns {Promise<Object|null>} The expense if found
   */
  async getExpenseByExpenseMonth(expenseMonth) {
    try {
      const expense = await Expense.findOne({ expenseMonth });
      return {
        success: true,
        data: expense ? expense.toJSON() : null,
      };
    } catch (error) {
      throw error;
    }
  }

  /**
   * Update an expense
   *
   * Allows updating amount and description, but not the expenseMonth.
   * If changing month, validates no other expense exists for the new month.
   *
   * @param {String} id - The expense ID
   * @param {Object} updateData - The new expense data
   * @returns {Promise<Object>} The updated expense
   * @throws {Error} If validation fails or expense not found
   */
  async updateExpense(id, updateData) {
    try {
      const expense = await Expense.findById(id);

      if (!expense) {
        const error = new Error(`Expense not found: ${id}`);
        error.code = 'NOT_FOUND';
        error.statusCode = 404;
        throw error;
      }

      // If changing month, check that no other expense exists for the new month
      if (expense.expenseMonth !== updateData.expenseMonth) {
        const existingExpense = await Expense.findOne({
          expenseMonth: updateData.expenseMonth,
          _id: { $ne: id }, // Exclude current expense
        });

        if (existingExpense) {
          const error = new Error(
            `An expense already exists for ${updateData.expenseMonth}.`
          );
          error.code = 'MONTH_EXISTS';
          error.statusCode = 409;
          throw error;
        }
      }

      // Update expense
      expense.amount = updateData.amount;
      expense.expenseMonth = updateData.expenseMonth;
      expense.description = updateData.description || null;

      await expense.save();

      return {
        success: true,
        data: expense.toJSON(),
        message: 'Expense updated successfully',
      };
    } catch (error) {
      throw error;
    }
  }

  /**
   * Delete an expense by ID
   *
   * @param {String} id - The expense ID
   * @returns {Promise<Object>} Deletion confirmation
   * @throws {Error} If expense not found
   */
  async deleteExpense(id) {
    try {
      const expense = await Expense.findByIdAndDelete(id);

      if (!expense) {
        const error = new Error(`Expense not found: ${id}`);
        error.code = 'NOT_FOUND';
        error.statusCode = 404;
        throw error;
      }

      return {
        success: true,
        message: 'Expense deleted successfully',
      };
    } catch (error) {
      throw error;
    }
  }

  /**
   * Get all expenses ordered by expense month (most recent first)
   *
   * @param {Object} options - Query options
   * @param {String} options.sortBy - Field to sort by (amount, expenseMonth, createdAt)
   * @param {Number} options.page - Page number (default: 1)
   * @param {Number} options.limit - Results per page (default: 10)
   * @returns {Promise<Object>} List of expenses with pagination info
   */
  async getAllExpenses(options = {}) {
    try {
      const {
        sortBy = 'createdAt',
        page = 1,
        limit = 10,
      } = options;

      // Build sort object
      let sortObj = {};
      if (sortBy === 'amount') {
        sortObj = { amount: -1 };
      } else if (sortBy === 'expenseMonth') {
        sortObj = { expenseMonth: -1 };
      } else {
        sortObj = { createdAt: -1 };
      }

      // Calculate pagination
      const skip = (page - 1) * limit;

      // Query
      const expenses = await Expense.find()
        .sort(sortObj)
        .skip(skip)
        .limit(limit)
        .lean();

      // Get total count
      const total = await Expense.countDocuments();

      return {
        success: true,
        data: expenses,
        pagination: {
          page,
          limit,
          total,
          pages: Math.ceil(total / limit),
        },
      };
    } catch (error) {
      throw error;
    }
  }

  /**
   * Check if an expense exists for a given month
   *
   * @param {String} expenseMonth - The month in YYYY-MM format
   * @returns {Promise<Boolean>} True if expense exists
   */
  async expenseExistsForMonth(expenseMonth) {
    try {
      const count = await Expense.countDocuments({ expenseMonth });
      return count > 0;
    } catch (error) {
      throw error;
    }
  }

  /**
   * Get expenses for a specific month
   *
   * @param {String} expenseMonth - The month in YYYY-MM format
   * @returns {Promise<Array>} List of expenses for the month
   */
  async getExpensesByMonth(expenseMonth) {
    try {
      const expenses = await Expense.find({ expenseMonth }).lean();

      return {
        success: true,
        data: expenses,
      };
    } catch (error) {
      throw error;
    }
  }

  /**
   * Get all expenses sorted by specified field
   *
   * @param {String} sortBy - Field to sort by (createdAt, amount, expenseMonth)
   * @returns {Promise<Array>} Sorted expenses
   */
  async getAllExpensesSorted(sortBy = 'createdAt') {
    try {
      let sortObj = {};

      if (sortBy === 'amount') {
        sortObj = { amount: -1 };
      } else if (sortBy === 'expenseMonth') {
        sortObj = { expenseMonth: -1 };
      } else {
        sortObj = { createdAt: -1 };
      }

      const expenses = await Expense.find()
        .sort(sortObj)
        .lean();

      return {
        success: true,
        data: expenses,
      };
    } catch (error) {
      throw error;
    }
  }

  /**
   * Get expense statistics/dashboard data
   *
   * @returns {Promise<Object>} Dashboard statistics
   */
  async getDashboardStats() {
    try {
      const today = new Date();
      const currentMonth = `${today.getFullYear()}-${String(
        today.getMonth() + 1
      ).padStart(2, '0')}`;

      // Total expenses
      const totalExpenses = await Expense.countDocuments();

      // Sum of all expenses
      const allExpensesSum = await Expense.aggregate([
        {
          $group: {
            _id: null,
            total: {
              $sum: {
                $toDouble: '$amount',
              },
            },
          },
        },
      ]);

      // Current month expenses
      const currentMonthExpense = await Expense.findOne({
        expenseMonth: currentMonth,
      }).lean();

      // Last 12 months data for chart
      const monthlyData = await Expense.aggregate([
        {
          $group: {
            _id: '$expenseMonth',
            total: {
              $sum: {
                $toDouble: '$amount',
              },
            },
          },
        },
        {
          $sort: {
            _id: -1,
          },
        },
        {
          $limit: 12,
        },
      ]);

      return {
        success: true,
        data: {
          totalExpenses,
          totalAmount: allExpensesSum[0]?.total || 0,
          currentMonthAmount: currentMonthExpense?.amount
            ? parseFloat(currentMonthExpense.amount.toString())
            : 0,
          monthlyData: monthlyData.map((item) => ({
            month: item._id,
            amount: item.total,
          })),
        },
      };
    } catch (error) {
      throw error;
    }
  }
}

module.exports = new ExpenseService();
