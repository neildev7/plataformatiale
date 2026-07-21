const express = require('express');
const { atualizarProgresso } = require('./progresso.controller');
const { verificarToken } = require('../../middlewares/auth.middleware');

const router = express.Router();

router.post('/', verificarToken, atualizarProgresso);

module.exports = router;