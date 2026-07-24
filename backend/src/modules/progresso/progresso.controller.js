const prisma = require('../../config/prisma');

// Salva o quanto o aluno assistiu de uma aula ou completou de um módulo
const atualizarProgresso = async (req, res) => {
  try {
    // 🔥 CORREÇÃO: O Frontend pode estar mandando 'referencia_id' ou 'aula_id'. 
    // Nós pegamos o que vier, mas usamos como 'aula_id' para o Banco de Dados!
    const aula_id = req.body.aula_id || req.body.referencia_id;
    const { percentual } = req.body;
    const aluno_id = req.usuario.id;

    if (!aula_id) {
      return res.status(400).json({ error: 'O ID da aula é obrigatório.' });
    }

    // Tenta achar o progresso atual.
    const progressoAtualizado = await prisma.progresso.findFirst({
      where: { 
        aluno_id: aluno_id, 
        aula_id: aula_id // ← Aqui estava o erro! Agora está chamando a coluna certa.
      }
    });

    if (progressoAtualizado) {
      await prisma.progresso.update({
        where: { id: progressoAtualizado.id },
        data: { percentual, concluido_em: percentual >= 100 ? new Date() : null }
      });
    } else {
      await prisma.progresso.create({
        data: { 
          aluno_id: aluno_id, 
          aula_id: aula_id, // ← E aqui também, chamando a coluna certa!
          percentual, 
          concluido_em: percentual >= 100 ? new Date() : null 
        }
      });
    }

    res.status(200).json({ message: 'Progresso salvo!' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Erro ao salvar progresso.' });
  }
};

module.exports = { atualizarProgresso };