const prisma = require('../../config/prisma');

const obterRankingMinhaTurma = async (req, res) => {
  try {
    const aluno_id = req.usuario.id;

    // 1. Descobre a matrícula do aluno atual para saber a turma dele
    const matriculaDoAluno = await prisma.matricula.findFirst({
      where: { aluno_id: aluno_id },
      include: {
        turma: {
          include: {
            // 2. Busca todas as matrículas dessa turma, trazendo os alunos
            matriculas: {
              include: {
                aluno: {
                  select: { id: true, nome: true, xp: true, ofensiva: true }
                }
              }
            }
          }
        }
      }
    });

    // Se o aluno não tiver matrícula, não tem ranking de turma
    if (!matriculaDoAluno || !matriculaDoAluno.turma) {
      return res.status(200).json({ turmaNome: "Sem Turma", ranking: [] });
    }

    const turma = matriculaDoAluno.turma;

    // 3. Extrai apenas os alunos de dentro das matrículas e ordena por XP
    const alunosDaTurma = turma.matriculas
      .map(mat => mat.aluno) // Puxa o objeto aluno de dentro da matrícula
      .filter(aluno => aluno != null) // Remove nulos por segurança
      .sort((a, b) => b.xp - a.xp); // Ordena do maior XP pro menor

    res.status(200).json({ 
      turmaNome: turma.nome, 
      ranking: alunosDaTurma 
    });

  } catch (error) {
    console.error("🚨 ERRO DETALHADO DO PRISMA:", error.message);
    res.status(500).json({ error: 'Erro interno ao carregar o ranking.' });
  }
};

module.exports = { obterRankingMinhaTurma };