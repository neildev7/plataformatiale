const express = require('express');

// Importando TODAS as funções do controller
const { 
  criarTema, 
  buscarTemaAtivo, 
  entregarRedacao, 
  listarTemas, 
  buscarTemaPorId, 
  listarEntregas, 
  corrigirRedacao 
} = require('./redacoes.controller');

// Importando os bloqueios de segurança
const { verificarToken, apenasProfessores } = require('../../middlewares/auth.middleware');

// INICIALIZANDO O ROUTER (Tem que vir antes de usar ele!)
const router = express.Router();

// Obriga todo mundo a estar logado para acessar qualquer coisa aqui
router.use(verificarToken);

// --------------------------------------------------------
// 🔒 ROTAS GERAIS (Alunos podem acessar)
// --------------------------------------------------------
router.get('/tema-ativo', buscarTemaAtivo);
router.post('/entregar', entregarRedacao);
router.get('/temas', listarTemas);
router.get('/temas/:id', buscarTemaPorId);

// --------------------------------------------------------
// 🔒 ROTAS DOS PROFESSORES (Só professor/admin entra)
// --------------------------------------------------------
router.post('/tema', apenasProfessores, criarTema);
router.get('/entregas', apenasProfessores, listarEntregas);
router.put('/entregas/:id/corrigir', apenasProfessores, corrigirRedacao);

// EXPORTANDO O ROUTER (Tem que ser sempre a última linha!)
module.exports = router;