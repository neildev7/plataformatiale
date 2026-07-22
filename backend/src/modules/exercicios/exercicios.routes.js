const express = require('express');
const { criarExercicio, listarExerciciosPorAula, responderExercicio } = require('./exercicios.controller');
const { verificarToken, apenasProfessores } = require('../../middlewares/auth.middleware');

const router = express.Router();

// 🔒 Qualquer pessoa logada pode ver os exercícios de uma aula
router.get('/aula/:aula_id', verificarToken, listarExerciciosPorAula);

// 🔥 CORREÇÃO: Trocamos :exercicio_id por :id para bater com o Controller!
// 🔒 Qualquer usuário logado (aluno) pode enviar uma resposta
router.post('/:id/responder', verificarToken, responderExercicio);

// 🔒 Apenas Professores/Admins podem criar exercícios novos
router.post('/', verificarToken, apenasProfessores, criarExercicio);

module.exports = router;