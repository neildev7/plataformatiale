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

const deletarMinhaConta = async (req, res, next) => {
  try {
    // Pega o ID de quem está logado (protegido pelo Token)
    const id = req.usuario.id;

    // 🛡️ O poder do $transaction do Prisma: Ele tenta apagar tudo. 
    // Se der erro no meio do caminho, ele desfaz tudo para não deixar o banco corrompido.
    await prisma.$transaction([
      prisma.resposta.deleteMany({ where: { aluno_id: id } }),
      prisma.progresso.deleteMany({ where: { aluno_id: id } }),
      prisma.matricula.deleteMany({ where: { aluno_id: id } }),
      prisma.usuario.delete({ where: { id } })
    ]);

    // Como o nosso token agora vive no Cookie (httpOnly), nós mandamos o navegador destruir ele!
    res.clearCookie('token');

    res.status(200).json({ message: 'Seus dados foram permanentemente apagados da plataforma.' });
  } catch (error) {
    // Repassa o erro para o nosso novo Escrivão (Winston) anotar na caixa preta!
    next(error); 
  }
};

// A função atualizarUsuario fica para depois, vamos focar em fazer rodar agora.

// 🔥 O SEGREDO: Exportamos as funções que DEFINIMOS acima
module.exports = { obterMe, listarAlunos, deletarMinhaConta };