const prisma = require('../../config/prisma');

// Salva o quanto o aluno assistiu de uma aula ou completou de um módulo
const atualizarProgresso = async (req, res) => {
  try {
    const { referencia_id, percentual } = req.body;
    const aluno_id = req.usuario.id;

    // Tenta achar o progresso atual. Se não existir, o Prisma cria um novo (Upsert)
    const progressoAtualizado = await prisma.progresso.findFirst({
      where: { aluno_id, referencia_id }
    });

    if (progressoAtualizado) {
      await prisma.progresso.update({
        where: { id: progressoAtualizado.id },
        data: { percentual, concluido_em: percentual >= 100 ? new Date() : null }
      });
    } else {
      await prisma.progresso.create({
        data: { aluno_id, referencia_id, percentual, concluido_em: percentual >= 100 ? new Date() : null }
      });
    }

    res.status(200).json({ message: 'Progresso salvo!' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Erro ao salvar progresso.' });
  }
};

module.exports = { atualizarProgresso };