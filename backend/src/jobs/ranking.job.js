// src/jobs/ranking.job.js
const cron = require('node-cron');
const prisma = require('../config/prisma');

// Essa função configura os "robôs" que rodam sozinhos
const iniciarJobs = () => {
  console.log('🤖 Robôs de background iniciados...');

  // Exemplo: Todo domingo às 23:59, esse robô zera ou arquiva o XP da semana
  // O padrão cron "59 23 * * 0" significa: Minuto 59, Hora 23, Qualquer dia, Qualquer mês, Domingo (0)
  cron.schedule('59 23 * * 0', async () => {
    console.log('🏆 Fechando o Ranking da Semana...');
    try {
      // Aqui entraria a lógica para salvar os Top 3 alunos no banco
      // ou gerar uma notificação parabenizando os vencedores da semana.
      
      console.log('✅ Ranking da semana processado com sucesso!');
    } catch (error) {
      console.error('Erro ao processar o job de ranking:', error);
    }
  });

  // Exemplo 2: Robô de limpeza de madrugada (Roda todo dia às 03:00 da manhã)
  cron.schedule('0 3 * * *', () => {
    console.log('🧹 Rodando limpeza de banco de dados e arquivos temporários...');
    // Lógica para apagar tokens expirados ou contas deletadas
  });
};

module.exports = iniciarJobs;