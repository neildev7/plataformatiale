const prisma = require('../../config/prisma');

// 🔥 DEFINIÇÃO: Função que pega o perfil do usuário logado
const obterMe = async (req, res) => {
  try {
    // O id vem magicamente do verificarToken!
    const usuarioId = req.usuario.id;

    const usuario = await prisma.usuario.findUnique({
      where: { id: usuarioId },
      select: {
        id: true,
        nome: true,
        email: true,
        xp: true,
        cristais: true,
        ofensiva: true,
        avatar_id: true,
        idioma_preferido: true,
        papel: true
      }
    });

    if (!usuario) {
      return res.status(404).json({ error: 'Usuário não encontrado.' });
    }

    res.status(200).json(usuario);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Erro ao buscar perfil.' });
  }
};

// 🔥 DEFINIÇÃO: Função que lista todos os alunos cadastrados
const listarAlunos = async (req, res) => {
  try {
    // Busca usuários com papel ALUNO
    const alunos = await prisma.usuario.findMany({
      where: { papel: 'ALUNO' },
      select: { id: true, nome: true, email: true, xp: true, cristais: true, ofensiva: true },
      orderBy: { xp: 'desc' } // O neil@teste.com vai aparecer no topo!
    });
    
    res.status(200).json(alunos);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Erro ao buscar alunos.' });
  }
};

// A função atualizarUsuario fica para depois, vamos focar em fazer rodar agora.

// 🔥 O SEGREDO: Exportamos as funções que DEFINIMOS acima
module.exports = { obterMe, listarAlunos };