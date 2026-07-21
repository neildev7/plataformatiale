const prisma = require('../../config/prisma');

// Professor cria um exercício e já salva a versão em Português
const criarExercicio = async (req, res) => {
  try {
    const { aula_id, tipo, enunciado, dificuldade, pontos_xp, opcoes } = req.body;

    const novoExercicio = await prisma.exercicio.create({
      data: {
        aula_id,
        tipo, // Ex: "MULTIPLA_ESCOLHA", "LEITURA", "MATEMATICA"
        enunciado,
        dificuldade: dificuldade || 1,
        pontos_xp: pontos_xp || 10,
        // Usamos o poder do Prisma para já criar a tradução PT-BR na mesma tacada
        traducoes: {
          create: {
            idioma: 'pt-BR',
            enunciado,
            opcoes // As alternativas da questão em formato JSON
          }
        }
      },
      include: { traducoes: true }
    });

    res.status(201).json({ message: 'Exercício criado com sucesso!', exercicio: novoExercicio });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Erro interno ao criar o exercício.' });
  }
};

// Lista os exercícios de uma aula específica
const listarExerciciosPorAula = async (req, res) => {
  try {
    const { aula_id } = req.params;

    const exercicios = await prisma.exercicio.findMany({
      where: { aula_id },
      include: { traducoes: true } // Traz o enunciado e opções nos idiomas disponíveis
    });

    res.status(200).json(exercicios);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Erro ao buscar exercícios.' });
  }
};

// Aluno responde um exercício
const responderExercicio = async (req, res) => {
  try {
    const { exercicio_id } = req.params;
    const { resposta_dada, correta, tempo_gasto } = req.body;
    
    // Pega o ID do aluno direto do Token de segurança
    const aluno_id = req.usuario.id;

    // Salva a tentativa no banco
    const resposta = await prisma.resposta.create({
      data: {
        aluno_id,
        exercicio_id,
        resposta_dada,
        correta,
        tempo_gasto
      }
    });

    // TODO Futuro: Se 'correta' for true, injetar XP no perfil do aluno aqui!

    res.status(201).json({ message: 'Resposta registrada!', resposta });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Erro ao registrar resposta.' });
  }
};

module.exports = { criarExercicio, listarExerciciosPorAula, responderExercicio };