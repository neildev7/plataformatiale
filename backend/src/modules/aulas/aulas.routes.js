const express = require('express');
const router = express.Router();
const aulasController = require('./aulas.controller');

// ✅ IMPORTAÇÃO ÚNICA: Pegamos o crachá normal e o de mestre na mesma linha!
const { verificarToken, apenasProfessores } = require('../../middlewares/auth.middleware');

// O Express agora vai achar as funções direitinho!

// Listar todas as aulas (Qualquer pessoa logada pode ver)
router.get('/', verificarToken, aulasController.listarAulas);

// 🔥 CRIAR AULA (Blindado): Tem que ter token E ser professor!
router.post('/', verificarToken, apenasProfessores, aulasController.criarAula);

// Concluir aula (Qualquer aluno logado)
router.post('/:id/concluir', verificarToken, aulasController.concluirAula);

// 🔥 DELETAR AULA (Blindado): Tem que ter token E ser professor!
router.delete('/:id', verificarToken, apenasProfessores, aulasController.deletarAula);

// Obter uma aula específica
router.get('/:id', verificarToken, aulasController.obterAula);

module.exports = router;