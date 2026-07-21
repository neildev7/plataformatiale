const prisma = require('../../config/prisma');

// Lista todas as aulas (usado em alguns lugares do painel)
const listarAulas = async (req, res) => {
  try {
    const aulas = await prisma.aula.findMany();
    res.status(200).json(aulas);
  } catch (error) {
    res.status(500).json({ error: 'Erro ao listar aulas' });
  }
};

// Professor cria a aula (Agora com material em PDF!)
const criarAula = async (req, res) => {
  try {
    const { modulo_id, titulo, descricao, video_url, material_url, ordem } = req.body;
    
    const novaAula = await prisma.aula.create({
      data: { 
        modulo_id, 
        titulo, 
        descricao, 
        video_url, 
        material_url, // 🔥 Novo campo sendo salvo
        ordem: ordem || 1 
      }
    });

    res.status(201).json({ message: 'Aula criada com sucesso!', aula: novaAula });
  } catch (error) {
    res.status(500).json({ error: 'Erro ao criar a aula.' });
  }
};

// Aluno clica para assistir a aula
const obterAula = async (req, res) => {
  try {
    const { id } = req.params;
    const aluno_id = req.usuario.id; // Pegamos de quem é o token!

    const aula = await prisma.aula.findUnique({
      where: { id }
    });

    if (!aula) return res.status(404).json({ error: 'Aula não encontrada.' });

    // 🔥 VERIFICA SE O ALUNO JÁ ASSISTIU ANTES!
    const progressoExistente = await prisma.progresso.findUnique({
      where: {
        aluno_id_aula_id: { aluno_id: aluno_id, aula_id: id }
      }
    });

    // Devolvemos a aula e avisamos o frontend se ela já foi concluída
    res.status(200).json({ 
      ...aula, 
      ja_concluida: !!progressoExistente 
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Erro ao carregar a aula.' });
  }
};

// O Aluno clica no Botão Verde "Concluir Aula"
const concluirAula = async (req, res) => {
  try {
    const aluno_id = req.usuario.id; 
    const aula_id = req.params.id; // O ID da aula que vem na URL

    // 1. CHECAGEM ANTI-FARM: Verifica se já concluiu
    const jaConcluiu = await prisma.progresso.findUnique({
      where: {
        aluno_id_aula_id: { aluno_id, aula_id }
      }
    });

    if (jaConcluiu) {
      return res.status(400).json({ error: 'Você já concluiu esta aula e já resgatou seu XP!' });
    }

    // 2. Registra oficialmente que ele assistiu
    await prisma.progresso.create({
      data: { aluno_id, aula_id }
    });

    // 3. Dá o XP e os Cristais
    const xpGanho = 50;
    const cristaisGanhos = 10;

    const usuarioAtualizado = await prisma.usuario.update({
      where: { id: aluno_id },
      data: {
        xp: { increment: xpGanho },
        cristais: { increment: cristaisGanhos }
      }
    });

    res.status(200).json({
      message: 'Aula concluída com sucesso!',
      recompensas: { xp: xpGanho, cristais: cristaisGanhos },
      usuario: {
        xp: usuarioAtualizado.xp,
        cristais: usuarioAtualizado.cristais
      }
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Erro ao registrar conclusão da aula.' });
  }
};

const deletarAula = async (req, res) => {
  try {
    const { id } = req.params;
    
    // 1. Limpa as dependências para não quebrar o banco
    await prisma.progresso.deleteMany({ where: { aula_id: id } });
    await prisma.exercicio.deleteMany({ where: { aula_id: id } });
    
    // 2. Apaga a aula
    await prisma.aula.delete({ where: { id } });
    
    res.status(200).json({ message: 'Aula deletada com sucesso.' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Erro ao deletar aula.' });
  }
};

module.exports = { listarAulas, criarAula, obterAula, concluirAula, deletarAula };