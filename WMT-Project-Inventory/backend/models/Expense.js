const mongoose = require('mongoose');

/**
 * Expense Schema
 *
 * Represents a monthly expense record in the database.
 * Enforces one-expense-per-month constraint through unique index.
 *
 * Constraints:
 * - Only one expense per month (uniqueIndex on expenseMonth)
 * - Amount must be positive
 * - expenseMonth in YYYY-MM format
 * - description is optional
 * - createdAt is immutable
 * - updatedAt auto-updated
 */

const expenseSchema = new mongoose.Schema(
  {
    amount: {
      type: mongoose.Schema.Types.Decimal128,
      required: [true, 'Amount is required'],
      validate: {
        validator: function (v) {
          const decimalValue = mongoose.Types.Decimal128.fromString(v.toString());
          return parseFloat(decimalValue.toString()) > 0;
        },
        message: 'Amount must be greater than 0',
      },
      get: function (v) {
        return v ? parseFloat(v.toString()) : v;
      },
    },

    expenseMonth: {
      type: String,
      required: [true, 'Month is required'],
      match: [
        /^\d{4}-\d{2}$/,
        'Month must be in format YYYY-MM (e.g., 2026-03)',
      ],
      unique: true,
      sparse: true,
      index: true,
    },

    description: {
      type: String,
      maxlength: [500, 'Description cannot exceed 500 characters'],
      default: null,
    },

    createdAt: {
      type: Date,
      default: Date.now,
      immutable: true,
    },

    updatedAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: false, // We handle timestamps manually
    toJSON: { getters: true },
    toObject: { getters: true },
  }
);

// Compound index for better query performance
expenseSchema.index({ expenseMonth: 1, createdAt: -1 });

// Middleware to update updatedAt on save
expenseSchema.pre('save', function (next) {
  if (!this.isNew) {
    this.updatedAt = new Date();
  }
  next();
});

// Virtual for formatted month display
expenseSchema.virtual('formattedMonth').get(function () {
  const [year, month] = this.expenseMonth.split('-');
  const date = new Date(year, parseInt(month) - 1);
  return date.toLocaleDateString('en-US', { year: 'numeric', month: 'long' });
});

const Expense = mongoose.model('Expense', expenseSchema);

module.exports = Expense;
