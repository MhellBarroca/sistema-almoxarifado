const express = require('express');
const router = express.Router();
const controller = require('../controllers/equipamentosController');
const { asyncHandler } = require('../middlewares/errorHandler');

// ATENÇÃO: /disponiveis precisa ficar ANTES de /:id, senão o Express
// tentaria tratar "disponiveis" como se fosse um :id.
router.get('/disponiveis', asyncHandler(controller.listarDisponiveis));
router.get('/', asyncHandler(controller.listar));
router.get('/:id', asyncHandler(controller.buscarPorId));
router.post('/', asyncHandler(controller.criar));
router.put('/:id', asyncHandler(controller.atualizar));
router.patch('/:id/status', asyncHandler(controller.alterarStatus));
router.delete('/:id', asyncHandler(controller.remover));

module.exports = router;