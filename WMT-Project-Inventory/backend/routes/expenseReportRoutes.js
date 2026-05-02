const express = require('express');
const expenseReportController = require('../controllers/expenseReportController');
const upload = require('../middlewares/uploadMiddleware');

const router = express.Router();

// GET all reports
router.get('/', expenseReportController.getAllReports);

// GET single report
router.get('/:id', expenseReportController.getReportById);

// POST create report (with file upload)
router.post('/', upload.single('report'), expenseReportController.createReport);

// PUT update report (with optional file upload)
router.put('/:id', upload.single('report'), expenseReportController.updateReport);

// DELETE report
router.delete('/:id', expenseReportController.deleteReport);

module.exports = router;
