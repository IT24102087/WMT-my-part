const yup = require('yup');

/**
 * Expense Validation Schemas
 *
 * Defines validation rules for expense creation and updates.
 * Uses Yup for schema validation.
 */

// Create Expense Schema
const createExpenseSchema = yup.object().shape({
  amount: yup
    .number()
    .required('Amount is required')
    .positive('Amount must be greater than 0')
    .typeError('Amount must be a number'),

  expenseMonth: yup
    .string()
    .required('Month is required')
    .matches(
      /^\d{4}-\d{2}$/,
      'Month must be in format YYYY-MM (e.g., 2026-03)'
    ),

  description: yup
    .string()
    .max(500, 'Description cannot exceed 500 characters')
    .nullable(),
});

// Update Expense Schema (same as create for now)
const updateExpenseSchema = yup.object().shape({
  amount: yup
    .number()
    .required('Amount is required')
    .positive('Amount must be greater than 0')
    .typeError('Amount must be a number'),

  expenseMonth: yup
    .string()
    .required('Month is required')
    .matches(
      /^\d{4}-\d{2}$/,
      'Month must be in format YYYY-MM (e.g., 2026-03)'
    ),

  description: yup
    .string()
    .max(500, 'Description cannot exceed 500 characters')
    .nullable(),
});

// Query Validation Schema
const queryExpenseSchema = yup.object().shape({
  search: yup
    .string()
    .transform((value) => (value === '' ? undefined : value))
    .matches(
      /^\d{4}-\d{2}$/,
      {
        message: 'Search must be in format YYYY-MM',
        excludeEmptyString: true
      }
    )
    .nullable(),

  sortBy: yup
    .string()
    .oneOf(['amount', 'expenseMonth', 'createdAt'], 'Invalid sort field')
    .default('createdAt'),

  page: yup
    .number()
    .min(1, 'Page must be at least 1')
    .default(1),

  limit: yup
    .number()
    .min(1, 'Limit must be at least 1')
    .max(100, 'Limit cannot exceed 100')
    .default(10),
});

/**
 * Validate expense data
 *
 * @param {Object} data - The data to validate
 * @param {Object} schema - The schema to use (create or update)
 * @returns {Promise<Object>} The validated data
 * @throws {ValidationError} If validation fails
 */
const validateExpense = async (data, schema = createExpenseSchema) => {
  try {
    const validatedData = await schema.validate(data, {
      abortEarly: false,
      stripUnknown: true,
    });
    return { success: true, data: validatedData };
  } catch (error) {
    const errors = {};
    if (error.inner) {
      error.inner.forEach((err) => {
        errors[err.path] = err.message;
      });
    }
    return { success: false, errors };
  }
};

module.exports = {
  createExpenseSchema,
  updateExpenseSchema,
  queryExpenseSchema,
  validateExpense,
};
