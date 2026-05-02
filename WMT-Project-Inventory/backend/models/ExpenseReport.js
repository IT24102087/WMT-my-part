const mongoose = require('mongoose');

const expenseReportSchema = new mongoose.Schema({
    reportUrl: {
        type: String,
        required: [true, 'Report URL is required']
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
}, {
    timestamps: true
});

const ExpenseReport = mongoose.model('ExpenseReport', expenseReportSchema);

module.exports = ExpenseReport;
