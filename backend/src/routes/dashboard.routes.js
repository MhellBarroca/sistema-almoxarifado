const express = require('express');
const router = express.Router();
const controller = require('../controllers/dashboardController');
const { asyncHandler } = require('../middlewares/errorHandler');

router.get('/resumo', asyncHandler(controller.resumo));

module.exports = router;