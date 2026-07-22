const prisma = require("../../config/prisma");

// Professor cria o simulado e já envia a lista de exercícios
const criarSimulado = async (req, res) => {
  try {
    const { titulo, ano, materia_id, nivel, exercicios_ids } = req.body;

    // Pega o ID do professor pelo token (importante caso o modelo exija a relação)
    const professor_id = req.usuario.id;

    // 1. Validação de entrada
    if (
      !exercicios_ids ||
      !Array.isArray(exercicios_ids) ||
      exercicios_ids.length === 0
    ) {
      return res
        .status(400)
        .json({ error: "Forneça uma lista válida de IDs de exercícios." });
    }

    if (!materia_id || !titulo) {
      return res
        .status(400)
        .json({ error: "Título e Matéria são obrigatórios." });
    }

    // 2. Verifica se todos os IDs enviados realmente existem no banco
    const exerciciosExistentes = await prisma.exercicio.findMany({
      where: { id: { in: exercicios_ids } },
      select: { id: true },
    });

    const idsValidos = exerciciosExistentes.map((e) => e.id);
    const idsInvalidos = exercicios_ids.filter(
      (id) => !idsValidos.includes(id),
    );

    if (idsInvalidos.length > 0) {
      return res.status(404).json({
        error:
          "Um ou mais exercícios informados não existem no banco de dados.",
        idsInvalidos,
      });
    }

    // 3. Cria o simulado e as relações
    const novoSimulado = await prisma.simulado.create({
      data: {
        titulo,
        ano: parseInt(ano),
        nivel,
        // Conexão com a Matéria
        materia: { connect: { id: materia_id } },
        // (Opcional) Conexão com o Professor, caso seu schema exija. Se não exigir, o Prisma ignora o erro silenciosamente se a chave não existir, mas deixaremos comentado se precisar:
        // professor: { connect: { id: professor_id } },

        questoes: {
          create: exercicios_ids.map((id, index) => ({
            exercicio_id: id,
            ordem: index + 1,
          })),
        },
      },
      include: { questoes: true },
    });

    return res.status(201).json({
      message: "Simulado criado com sucesso!",
      simulado: novoSimulado,
    });
  } catch (error) {
    console.error("Erro ao criar simulado:", error);
    return res
      .status(500)
      .json({
        error: "Erro interno ao criar simulado. Verifique os logs do servidor.",
      });
  }
};

// Lista simulados filtrados por ano escolar
const listarSimulados = async (req, res) => {
  try {
    const { ano } = req.query;
    const filtro = ano ? { ano: parseInt(ano) } : {};

    const simulados = await prisma.simulado.findMany({
      where: filtro,
      include: { materia: true },
    });

    res.status(200).json(simulados);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Erro ao buscar simulados." });
  }
};

// Pega um simulado completo formatado para o Frontend (Quiz)
const obterSimuladoCompleto = async (req, res) => {
  try {
    const { id } = req.params;

    const simulado = await prisma.simulado.findUnique({
      where: { id },
      include: {
        questoes: {
          orderBy: { ordem: "asc" },
          include: {
            exercicio: {
              include: { traducoes: true },
            },
          },
        },
      },
    });

    if (!simulado)
      return res.status(404).json({ error: "Simulado não encontrado." });

    // 🔥 MÁGICA: Puxa as opções de dentro da tradução (pt-BR) e deixa no formato exato que o Frontend precisa
    const simuladoFormatado = {
      ...simulado,
      questoes: simulado.questoes.map((q) => {
        const traducao =
          q.exercicio.traducoes.find((t) => t.idioma === "pt-BR") ||
          q.exercicio.traducoes[0];

        // Remove a resposta certa das opções (Cria uma nova lista sem o campo 'correta')
        const opcoesSeguras = (traducao?.opcoes || []).map(
          ({ correta, ...resto }) => resto,
        );

        return {
          ...q,
          exercicio: {
            ...q.exercicio,
            enunciado: traducao ? traducao.enunciado : q.exercicio.enunciado,
            opcoes: opcoesSeguras, // 🔒 Agora o aluno não tem mais como ver o gabarito!
          },
        };
      }),
    };

    return res.status(200).json(simuladoFormatado);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Erro ao buscar simulado completo." });
  }
};

// 🔥 NOVO: Recebe a prova, corrige, salva as respostas e dá o XP!
const finalizarSimulado = async (req, res) => {
  try {
    const { id } = req.params;
    const { respostas } = req.body;
    const aluno_id = req.usuario.id;

    const simulado = await prisma.simulado.findUnique({
      where: { id },
      include: {
        questoes: { include: { exercicio: { include: { traducoes: true } } } },
      },
    });

    if (!simulado)
      return res.status(404).json({ error: "Simulado não encontrado" });

    let acertos = 0;
    const total = simulado.questoes.length;
    const respostasParaSalvar = [];

    simulado.questoes.forEach((q) => {
      const exercicio = q.exercicio;
      const traducao =
        exercicio.traducoes.find((t) => t.idioma === "pt-BR") ||
        exercicio.traducoes[0];
      const opcoes = traducao && traducao.opcoes ? traducao.opcoes : [];

      const opcaoCorreta = opcoes.find((o) => o.correta === true);
      const respostaAluno = respostas[exercicio.id];

      const acertou = opcaoCorreta && respostaAluno === opcaoCorreta.id;
      if (acertou) acertos += 1;

      respostasParaSalvar.push({
        aluno_id,
        exercicio_id: exercicio.id,
        resposta_dada: respostaAluno ? respostaAluno : "BRANCO",
        correta: acertou,
      });
    });

    const xpGanho = acertos * 50;

    await prisma.$transaction([
      prisma.resposta.createMany({ data: respostasParaSalvar }),
      prisma.usuario.update({
        where: { id: aluno_id },
        data: { xp: { increment: xpGanho } },
      }),
      prisma.xp_Historico.create({
        data: {
          aluno_id,
          origem: `Simulado: ${simulado.titulo}`,
          quantidade: xpGanho,
        },
      }),
    ]);

    res.status(200).json({ acertos, total, xpGanho });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Erro ao finalizar simulado" });
  }
};

module.exports = {
  criarSimulado,
  listarSimulados,
  obterSimuladoCompleto,
  finalizarSimulado,
};
