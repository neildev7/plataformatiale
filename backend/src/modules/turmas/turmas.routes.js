const express = require('express');
const { 
  criarTurma, listarMinhasTurmas, atualizarTurma, deletarTurma, 
  matricularAluno, removerAlunoDaTurma, listarAlunosDaTurma 
} = require('./turmas.controller');
const { verificarToken, apenasProfessores } = require('../../middlewares/auth.middleware');

const router = express.Router();

router.use(verificarToken);
router.use(apenasProfessores);

// Rotas da Turma
router.get('/', listarMinhasTurmas);
router.post('/', criarTurma);
router.put('/:id', atualizarTurma);
router.delete('/:id', deletarTurma);

// Rotas de Matrícula (Alunos na Turma)
router.get('/:turma_id/alunos', listarAlunosDaTurma);
router.post('/:turma_id/matricular', matricularAluno);
router.delete('/:turma_id/alunos/:aluno_id', removerAlunoDaTurma);

module.exports = router;