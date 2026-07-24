const express = require('express');
const { verificarToken, apenasProfessores } = require('../../middlewares/auth.middleware');

// Adicione o deletarMinhaConta na importação!
const { obterMe, listarAlunos, deletarMinhaConta } = require('./usuarios.controller');

const router = express.Router();

// Rotas: /api/usuarios/...

// Obtém os dados do usuário logado
router.get('/me', verificarToken, obterMe);

// 🔥 NOVA: O usuário apaga a PRÓPRIA conta (Tem que estar logado)
router.delete('/me', verificarToken, deletarMinhaConta);

// Lista todos os alunos (Só Professores)
router.get('/alunos', verificarToken, apenasProfessores, listarAlunos);

module.exports = router;