const express = require('express');
const { criarSimulado, listarSimulados, obterSimuladoCompleto, finalizarSimulado } = require('./simulados.controller');
const { verificarToken, apenasProfessores } = require('../../middlewares/auth.middleware');

const router = express.Router();

// 🔒 Alunos e professores podem listar e abrir simulados
router.get('/', verificarToken, listarSimulados);
router.get('/:id', verificarToken, obterSimuladoCompleto);

// 🔒 Alunos enviam a prova finalizada para correção
router.post('/:id/finalizar', verificarToken, finalizarSimulado);

// 🔒 Apenas professores podem criar novos simulados
router.post('/', verificarToken, apenasProfessores, criarSimulado);

module.exports = router;