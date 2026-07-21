const prisma = require('../../config/prisma');

// Adiciona uma tradução para uma aula existente
const adicionarTraducaoAula = async (req, res) => {
  try {
    const { aula_id, idioma, titulo, descricao, legenda_url } = req.body;
    
    const traducao = await prisma.aula_Traducao.create({
      data: { aula_id, idioma, titulo, descricao, legenda_url }
    });
    
    res.status(201).json({ message: `Tradução (${idioma}) da aula adicionada!`, traducao });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Erro ao adicionar tradução da aula.' });
  }
};

// Adiciona uma tradução para um exercício existente
const adicionarTraducaoExercicio = async (req, res) => {
  try {
    const { exercicio_id, idioma, enunciado, opcoes } = req.body;
    
    const traducao = await prisma.exercicio_Traducao.create({
      data: { exercicio_id, idioma, enunciado, opcoes } // opcoes envia o JSON traduzido
    });
    
    res.status(201).json({ message: `Tradução (${idioma}) do exercício adicionada!`, traducao });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Erro ao adicionar tradução do exercício.' });
  }
};

module.exports = { adicionarTraducaoAula, adicionarTraducaoExercicio };