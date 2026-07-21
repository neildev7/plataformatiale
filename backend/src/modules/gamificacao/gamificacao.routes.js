const express = require('express');
const { adicionarXP, verRanking } = require('./gamificacao.controller');
const { verificarToken } = require('../../middlewares/auth.middleware');

const router = express.Router();

router.post('/xp', verificarToken, adicionarXP);
router.get('/ranking', verificarToken, verRanking);

module.exports = router;