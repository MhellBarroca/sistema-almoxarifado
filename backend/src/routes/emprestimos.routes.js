const express = require('express');
const router = express.Router();
const controller = require('../controllers/emprestimosController');
const { asyncHandler } = require('../middlewares/errorHandler');

router.get('/ativos', asyncHandler(controller.listarAtivos));
router.get('/atrasados', asyncHandler(controller.listarAtrasados));
router.get('/', asyncHandler(controller.listar));
router.get('/:id', asyncHandler(controller.buscarPorId));
router.post('/', asyncHandler(controller.criar));
router.put('/:id/devolucao', asyncHandler(controller.registrarDevolucao));

module.exports = router;