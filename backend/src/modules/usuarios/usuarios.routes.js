const express = require('express');
const { verificarToken } = require('../../middlewares/auth.middleware');

// 🔥 AJUSTE: Importamos os nomes EXATOS do controller
const { obterMe, listarAlunos } = require('./usuarios.controller');

const router = express.Router();

// Rotas: /api/usuarios/...

// 🔥 AJUSTE: Usamos obterMe no lugar de meuPerfil
router.get('/me', verificarToken, obterMe);

// Essa rota já estava quase certa, agora vai funcionar!
router.get('/alunos', verificarToken, listarAlunos);

module.exports = router;