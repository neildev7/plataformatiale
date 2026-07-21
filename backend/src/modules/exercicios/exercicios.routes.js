const express = require('express');
const { criarExercicio, listarExerciciosPorAula, responderExercicio } = require('./exercicios.controller');
const { verificarToken, apenasProfessores } = require('../../middlewares/auth.middleware');

const router = express.Router();

// 🔒 Qualquer pessoa logada pode ver os exercícios de uma aula
router.get('/aula/:aula_id', verificarToken, listarExerciciosPorAula);

// 🔒 Qualquer usuário logado (aluno) pode enviar uma resposta
router.post('/:exercicio_id/responder', verificarToken, responderExercicio);

// 🔒 Apenas Professores/Admins podem criar exercícios novos
router.post('/', verificarToken, apenasProfessores, criarExercicio);

module.exports = router;