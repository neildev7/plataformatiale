const prisma = require('../../config/prisma');

const criarTurma = async (req, res) => {
  try {
    const { nome, ano_letivo } = req.body;
    const professor_id = req.usuario.id; 

    const novaTurma = await prisma.turma.create({
      data: { nome, ano_letivo, professor_id }
    });

    res.status(201).json({ message: 'Turma criada!', turma: novaTurma });
  } catch (error) { res.status(500).json({ error: 'Erro ao criar a turma.' }); }
};

const listarMinhasTurmas = async (req, res) => {
  try {
    const turmas = await prisma.turma.findMany({
      where: { professor_id: req.usuario.id },
      orderBy: { ano_letivo: 'asc' }
    });
    res.status(200).json(turmas);
  } catch (error) { res.status(500).json({ error: 'Erro ao buscar turmas.' }); }
};

// Atualizar o nome ou ano da turma (Blindado contra IDOR)
const atualizarTurma = async (req, res) => {
  try {
    const id = req.params.id;
    const professor_id = req.usuario.id;
    const { nome, ano_letivo } = req.body;

    // Tenta atualizar SOMENTE se a turma existir e pertencer a este professor
    const turma = await prisma.turma.updateMany({
      where: { id, professor_id },
      data: { nome, ano_letivo }
    });

    if (turma.count === 0) {
      return res.status(403).json({ error: 'Acesso Negado: Turma inexistente ou não pertence a você.' });
    }

    res.status(200).json({ message: 'Turma atualizada com sucesso!' });
  } catch (error) { res.status(500).json({ error: 'Erro ao atualizar turma.' }); }
};

// Deletar a turma (Blindado contra IDOR)
const deletarTurma = async (req, res) => {
  try {
    const id = req.params.id;
    const professor_id = req.usuario.id;

    // 🔥 TRAVA DE SEGURANÇA: Verifica se a turma PERTENCE a esse professor logado
    const turmaValida = await prisma.turma.findFirst({
      where: { id, professor_id }
    });

    if (!turmaValida) {
      return res.status(403).json({ error: 'Acesso Negado: Esta turma não pertence a você.' });
    }

    await prisma.matricula.deleteMany({ where: { turma_id: id } });
    await prisma.turma.delete({ where: { id } });
    
    res.status(200).json({ message: 'Turma deletada!' });
  } catch (error) { res.status(500).json({ error: 'Erro ao deletar turma.' }); }
};

// Matricular Aluno (Blindado contra IDOR)
const matricularAluno = async (req, res) => {
  try {
    const turma_id = req.params.id || req.params.turma_id;
    const professor_id = req.usuario.id;
    const { aluno_id } = req.body;

    const turmaValida = await prisma.turma.findFirst({
      where: { id: turma_id, professor_id }
    });

    if (!turmaValida) {
      return res.status(403).json({ error: 'Acesso Negado: Esta turma não pertence a você.' });
    }

    const matriculaExistente = await prisma.matricula.findFirst({
      where: { aluno_id, turma_id }
    });

    if (matriculaExistente) return res.status(400).json({ error: 'Já está matriculado.' });

    const novaMatricula = await prisma.matricula.create({
      data: { aluno_id, turma_id }
    });

    res.status(201).json({ message: 'Matriculado!', matricula: novaMatricula });
  } catch (error) { res.status(500).json({ error: 'Erro ao matricular.' }); }
};

// Expulsar/Remover aluno da turma (Blindado contra IDOR)
const removerAlunoDaTurma = async (req, res) => {
  try {
    const { turma_id, aluno_id } = req.params;
    const professor_id = req.usuario.id;

    const turmaValida = await prisma.turma.findFirst({
      where: { id: turma_id, professor_id }
    });

    if (!turmaValida) {
      return res.status(403).json({ error: 'Acesso Negado: Esta turma não pertence a você.' });
    }

    await prisma.matricula.deleteMany({
      where: { turma_id, aluno_id }
    });
    
    res.status(200).json({ message: 'Aluno removido da turma!' });
  } catch (error) { res.status(500).json({ error: 'Erro ao remover aluno.' }); }
};

// Listar Alunos da Turma (Blindado contra IDOR)
const listarAlunosDaTurma = async (req, res) => {
  try {
    const turma_id = req.params.turma_id || req.params.id;
    const professor_id = req.usuario.id;

    const turmaValida = await prisma.turma.findFirst({
      where: { id: turma_id, professor_id }
    });

    if (!turmaValida) {
      return res.status(403).json({ error: 'Acesso Negado: Você não pode ver os alunos dessa turma.' });
    }

    const matriculas = await prisma.matricula.findMany({
      where: { turma_id },
      include: {
        aluno: { select: { id: true, nome: true, email: true, xp: true, cristais: true, ofensiva: true } }
      }
    });

    const alunos = matriculas.map(m => m.aluno).sort((a, b) => b.xp - a.xp);
    res.status(200).json(alunos);
  } catch (error) { res.status(500).json({ error: 'Erro ao listar alunos.' }); }
};

module.exports = { 
  criarTurma, listarMinhasTurmas, atualizarTurma, deletarTurma, 
  matricularAluno, removerAlunoDaTurma, listarAlunosDaTurma 
};