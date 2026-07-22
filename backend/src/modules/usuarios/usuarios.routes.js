const express = require('express');

// ✅ IMPORTAÇÃO ÚNICA do middleware
const { verificarToken, apenasProfessores } = require('../../middlewares/auth.middleware');

// 🔥 IMPORTAMOS OS NOMES EXATOS DO CONTROLLER
const { obterMe, listarAlunos } = require('./usuarios.controller');

const router = express.Router();

// Rotas: /api/usuarios/...

// Obtém os dados do usuário logado (aluno ou professor)
router.get('/me', verificarToken, obterMe);

// 🔥 LISTAR ALUNOS (Blindado): Só quem é professor pode ver a lista com os e-mails!
// Correção: Usamos direto a função 'listarAlunos' que importamos lá em cima
router.get('/alunos', verificarToken, apenasProfessores, listarAlunos);

module.exports = router;