const express = require('express');
const router = express.Router();
const controller = require('../controllers/alunosController');
const { asyncHandler } = require('../middlewares/errorHandler');

router.get('/', asyncHandler(controller.listar));
router.get('/:id', asyncHandler(controller.buscarPorId));
router.post('/', asyncHandler(controller.criar));
router.put('/:id', asyncHandler(controller.atualizar));
router.delete('/:id', asyncHandler(controller.remover));

module.exports = router;