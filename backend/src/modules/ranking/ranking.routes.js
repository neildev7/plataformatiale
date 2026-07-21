const express = require('express');
const { obterRankingMinhaTurma } = require('./ranking.controller');
const { verificarToken } = require('../../middlewares/auth.middleware');

const router = express.Router();

// 🔒 Qualquer pessoa logada pode ver o ranking da sua própria turma
router.get('/minha-turma', verificarToken, obterRankingMinhaTurma);

module.exports = router;