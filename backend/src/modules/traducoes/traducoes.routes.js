const express = require('express');
const { adicionarTraducaoAula, adicionarTraducaoExercicio } = require('./traducoes.controller');
const { verificarToken, apenasProfessores } = require('../../middlewares/auth.middleware');

const router = express.Router();

// 🔒 Apenas professores e admins gerenciam traduções
router.use(verificarToken);
router.use(apenasProfessores);

router.post('/aula', adicionarTraducaoAula);
router.post('/exercicio', adicionarTraducaoExercicio);

module.exports = router;