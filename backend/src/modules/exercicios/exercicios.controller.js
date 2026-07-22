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

    // 🔥 MÁGICA DE SEGURANÇA (Correção 3.1 do Claude): 
    // Vamos varrer os exercícios e arrancar o campo 'correta' antes de mandar pro Frontend!
    const exerciciosSeguros = exercicios.map(ex => {
      return {
        ...ex,
        traducoes: ex.traducoes.map(traducao => {
          // Desestrutura tirando o 'correta' e mantendo o resto (id, texto, imagem)
          const opcoesSeguras = (traducao.opcoes || []).map(({ correta, ...resto }) => resto);
          return {
            ...traducao,
            opcoes: opcoesSeguras
          };
        })
      };
    });

    res.status(200).json(exerciciosSeguros);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Erro ao buscar exercícios.' });
  }
};

// Aluno responde um exercício
// 🔥 O SERVIDOR CALCULA SE ESTÁ CERTO, NUNCA CONFIE NO CLIENTE
const responderExercicio = async (req, res) => {
  try {
    // 🔥 CORREÇÃO: Pegamos o ID do exercício que vem na URL (params)
    const exercicio_id = req.params.id; 
    
    // Pegamos a resposta e o tempo que vêm no corpo (body)
    const { resposta_dada, tempo_gasto } = req.body;
    
    const aluno_id = req.usuario.id;

    // 1. O servidor busca o gabarito no banco
    const exercicio = await prisma.exercicio.findUnique({
      where: { id: exercicio_id },
      include: { traducoes: true }
    });

    if (!exercicio) return res.status(404).json({ error: 'Exercício não encontrado.' });

    // 2. Descobre qual era a opção correta internamente
    const traducao = exercicio.traducoes.find(t => t.idioma === 'pt-BR') || exercicio.traducoes[0];
    const opcoes = traducao?.opcoes || [];
    const opcaoCorreta = opcoes.find(o => o.correta === true);

    // 3. O servidor dá o veredito final
    const acertou = opcaoCorreta && resposta_dada === opcaoCorreta.id;

    // 4. Salva no banco de forma segura
    const resposta = await prisma.resposta.create({
      data: {
        aluno_id,
        exercicio_id,
        resposta_dada: resposta_dada || "BRANCO",
        correta: acertou, // ← Valor calculado pelo Backend!
        tempo_gasto: tempo_gasto || 0
      }
    });

    // 🔥 Devolvemos a opção certa para o frontend poder mostrar na tela de erro
    res.status(200).json({ 
      message: 'Resposta registrada!', 
      correta: acertou,
      opcao_correta_id: opcaoCorreta?.id 
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Erro ao registrar resposta.' });
  }
};

module.exports = { criarExercicio, listarExerciciosPorAula, responderExercicio };