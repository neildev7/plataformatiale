const express = require('express');
const router = express.Router();
const aulasController = require('./aulas.controller');
const { verificarToken } = require('../../middlewares/auth.middleware');
// O Express agora vai achar as funções direitinho!
router.get('/', aulasController.listarAulas);
router.post('/', aulasController.criarAula);
router.post('/:id/concluir', verificarToken, aulasController.concluirAula);
router.delete('/:id', verificarToken, aulasController.deletarAula);

router.get('/:id', verificarToken, aulasController.obterAula);

module.exports = router;