const express = require('express');

const { criarMateria, listarMaterias, criarModulo, deletarModulo } = require('./materiais.controller');
const { verificarToken, apenasProfessores } = require('../../middlewares/auth.middleware');

const router = express.Router();

// 🔥 O ERRO ESTAVA AQUI: Faltava o '/materias' na string!
router.get('/materias', verificarToken, listarMaterias);
router.post('/materias', verificarToken, apenasProfessores, criarMateria);

router.post('/modulos', verificarToken, apenasProfessores, criarModulo);
router.delete('/modulos/:id', verificarToken, apenasProfessores, deletarModulo);

module.exports = router;