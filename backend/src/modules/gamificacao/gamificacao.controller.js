const prisma = require('../../config/prisma');

// Adiciona XP para o aluno quando ele acerta uma questão
const adicionarXP = async (req, res) => {
  try {
    const { quantidade, origem } = req.body; // Origem: "exercicio", "simulado", etc.
    const aluno_id = req.usuario.id;

    const novoXp = await prisma.xp_Historico.create({
      data: { aluno_id, origem, quantidade }
    });

    res.status(201).json({ message: `+${quantidade} XP ganhos!`, xp: novoXp });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Erro ao adicionar XP.' });
  }
};

// Gera o Ranking dos alunos (Soma todo o XP de cada um)
const verRanking = async (req, res) => {
  try {
    const ranking = await prisma.xp_Historico.groupBy({
      by: ['aluno_id'],
      _sum: { quantidade: true },
      orderBy: { _sum: { quantidade: 'desc' } },
      take: 10 // Pega os 10 melhores
    });

    res.status(200).json(ranking);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Erro ao gerar ranking.' });
  }
};

module.exports = { adicionarXP, verRanking };