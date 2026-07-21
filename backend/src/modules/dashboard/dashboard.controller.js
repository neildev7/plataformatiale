const prisma = require('../../config/prisma');

// Traz um resumo rápido para a tela inicial do professor ou admin
const resumoGeral = async (req, res) => {
  try {
    // Usamos o 'count' do Prisma que é extremamente rápido no banco
    const totalAlunos = await prisma.usuario.count({ where: { papel: 'ALUNO' } });
    const totalTurmas = await prisma.turma.count();
    const totalAulas = await prisma.aula.count();
    const totalExercicios = await prisma.exercicio.count();
    const totalSimulados = await prisma.simulado.count();

    res.status(200).json({
      totalAlunos,
      totalTurmas,
      totalAulas,
      totalExercicios,
      totalSimulados
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Erro ao carregar os dados do dashboard.' });
  }
};

module.exports = { resumoGeral };