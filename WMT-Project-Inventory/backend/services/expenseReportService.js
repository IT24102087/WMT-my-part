const ExpenseReport = require('../models/ExpenseReport');

class ExpenseReportService {
    async createReport(reportData) {
        return await ExpenseReport.create(reportData);
    }

    async getAllReports() {
        return await ExpenseReport.find().sort({ createdAt: -1 });
    }

    async getReportById(id) {
        return await ExpenseReport.findById(id);
    }

    async updateReport(id, updateData) {
        return await ExpenseReport.findByIdAndUpdate(id, updateData, { new: true });
    }

    async deleteReport(id) {
        return await ExpenseReport.findByIdAndDelete(id);
    }
}

module.exports = new ExpenseReportService();
