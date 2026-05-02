const expenseReportService = require('../services/expenseReportService');
const path = require('path');
const fs = require('fs');

class ExpenseReportController {
    // Create a new report (handles file upload)
    async createReport(req, res) {
        try {
            if (!req.file) {
                return res.status(400).json({ success: false, message: 'No file uploaded' });
            }

            // Construct the public URL
            // Assuming the server serves 'uploads' folder as static
            const protocol = req.protocol;
            const host = req.get('host');
            const reportUrl = `${protocol}://${host}/uploads/${req.file.filename}`;

            const report = await expenseReportService.createReport({
                reportUrl,
                createdAt: new Date()
            });

            res.status(201).json({
                success: true,
                data: report,
                message: 'Report uploaded and saved successfully'
            });
        } catch (error) {
            res.status(500).json({
                success: false,
                message: 'Failed to upload report',
                error: error.message
            });
        }
    }

    // Get all reports
    async getAllReports(req, res) {
        try {
            const reports = await expenseReportService.getAllReports();
            res.status(200).json({
                success: true,
                data: reports
            });
        } catch (error) {
            res.status(500).json({
                success: false,
                message: 'Failed to fetch reports',
                error: error.message
            });
        }
    }

    // Get report by ID
    async getReportById(req, res) {
        try {
            const report = await expenseReportService.getReportById(req.params.id);
            if (!report) {
                return res.status(404).json({ success: false, message: 'Report not found' });
            }
            res.status(200).json({
                success: true,
                data: report
            });
        } catch (error) {
            res.status(500).json({
                success: false,
                message: 'Failed to fetch report',
                error: error.message
            });
        }
    }

    // Update report (URL only for simplicity, or handle new file)
    async updateReport(req, res) {
        try {
            const updateData = {};
            
            if (req.file) {
                const protocol = req.protocol;
                const host = req.get('host');
                updateData.reportUrl = `${protocol}://${host}/uploads/${req.file.filename}`;
                
                // Optional: Delete old file if necessary
                const oldReport = await expenseReportService.getReportById(req.params.id);
                if (oldReport && oldReport.reportUrl) {
                    const oldFileName = oldReport.reportUrl.split('/').pop();
                    const oldPath = path.join(__dirname, '../uploads', oldFileName);
                    if (fs.existsSync(oldPath)) {
                        fs.unlinkSync(oldPath);
                    }
                }
            }

            const report = await expenseReportService.updateReport(req.params.id, updateData);
            if (!report) {
                return res.status(404).json({ success: false, message: 'Report not found' });
            }

            res.status(200).json({
                success: true,
                data: report,
                message: 'Report updated successfully'
            });
        } catch (error) {
            res.status(500).json({
                success: false,
                message: 'Failed to update report',
                error: error.message
            });
        }
    }

    // Delete report
    async deleteReport(req, res) {
        try {
            const report = await expenseReportService.getReportById(req.params.id);
            if (!report) {
                return res.status(404).json({ success: false, message: 'Report not found' });
            }

            // Delete file from disk
            const fileName = report.reportUrl.split('/').pop();
            const filePath = path.join(__dirname, '../uploads', fileName);
            if (fs.existsSync(filePath)) {
                fs.unlinkSync(filePath);
            }

            await expenseReportService.deleteReport(req.params.id);

            res.status(200).json({
                success: true,
                message: 'Report deleted successfully'
            });
        } catch (error) {
            res.status(500).json({
                success: false,
                message: 'Failed to delete report',
                error: error.message
            });
        }
    }
}

module.exports = new ExpenseReportController();
