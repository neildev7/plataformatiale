const prisma = require('../../config/prisma');

// --- MATÉRIAS ---

// Cria uma matéria nova (Ex: "Português", "Matemática")
const criarMateria = async (req, res) => {
  try {
    const { nome } = req.body;
    const novaMateria = await prisma.materia.create({ data: { nome } });
    res.status(201).json(novaMateria);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Erro ao criar matéria. Pode ser que ela já exista.' });
  }
};

// Lista todas as matérias disponíveis
const listarMaterias = async (req, res) => {
  try {
    // Agora o Prisma traz a Matéria > Módulos > Aulas tudo de uma vez!
    const materias = await prisma.materia.findMany({
      include: { 
        modulos: {
          orderBy: { ordem: 'asc' },
          include: { aulas: { orderBy: { ordem: 'asc' } } }
        } 
      }
    });
    res.status(200).json(materias);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Erro ao buscar matérias.' });
  }
};

// --- MÓDULOS ---

// Cria um módulo dentro de uma matéria (Ex: "Fração" dentro de Matemática para o 4º Ano)
const criarModulo = async (req, res) => {
  try {
    const { materia_id, ano, titulo, ordem } = req.body;
    const novoModulo = await prisma.modulo.create({
      data: { materia_id, ano, titulo, ordem }
    });
    res.status(201).json(novoModulo);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Erro ao criar módulo.' });
  }
};

// Apaga um módulo e TODAS as aulas dentro dele
const deletarModulo = async (req, res) => {
  try {
    const { id } = req.params;

    // Acha todas as aulas deste módulo
    const aulas = await prisma.aula.findMany({ where: { modulo_id: id } });

    // Apaga os filhos de cada aula
    for (let aula of aulas) {
      await prisma.progresso.deleteMany({ where: { aula_id: aula.id } });
      await prisma.exercicio.deleteMany({ where: { aula_id: aula.id } });
      await prisma.aula.delete({ where: { id: aula.id } });
    }

    // Finalmente, apaga o módulo
    await prisma.modulo.delete({ where: { id } });
    
    res.status(200).json({ message: 'Módulo deletado com sucesso.' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Erro ao deletar módulo.' });
  }
};



module.exports = { criarMateria, listarMaterias, criarModulo, deletarModulo };