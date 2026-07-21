const express = require('express');
const { resumoGeral } = require('./dashboard.controller');
const { verificarToken, apenasProfessores } = require('../../middlewares/auth.middleware');

const router = express.Router();

// 🔒 Apenas professores têm acesso a esse painel de visão geral
router.get('/', verificarToken, apenasProfessores, resumoGeral);

module.exports = router;