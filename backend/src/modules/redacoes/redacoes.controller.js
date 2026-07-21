const prisma = require('../../config/prisma');

// 🔥 1. A FUNÇÃO QUE FALTAVA: Cria um novo tema de redação (Professor/Admin)
const criarTema = async (req, res) => {
  try {
    const { titulo, descricao, criterios, limite_linhas } = req.body;
    
    // 🔥 Pega o ID do professor que está fazendo a requisição (pelo Token)
    const professor_id = req.usuario.id; 

    // O Prisma salva o novo tema de redação e conecta ao professor
    const novoTema = await prisma.redacao_Tema.create({
      data: {
        titulo,
        descricao,
        criterios,
        limite_linhas,
        // Conecta este tema ao usuário (professor) que está criando
        professor: {
          connect: { id: professor_id }
        }
      }
    });

    res.status(201).json({ message: 'Tema criado com sucesso!', tema: novoTema });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Erro interno ao criar tema de redação.' });
  }
};

const buscarTemaAtivo = async (req, res) => {
  try {
    const tema = await prisma.redacao_Tema.findFirst({
      orderBy: { criado_em: 'desc' }
    });
    if (!tema) {
      return res.status(404).json({ error: 'Nenhum tema de redação disponível no momento.' });
    }
    res.status(200).json(tema);
  } catch (error) {
    res.status(500).json({ error: 'Erro ao buscar o tema.' });
  }
};

const entregarRedacao = async (req, res) => {
  try {
    const { tema_id, texto } = req.body;
    const aluno_id = req.usuario.id;

    const novaEntrega = await prisma.redacao_Entrega.create({
      data: { tema_id, aluno_id, texto }
    });
    res.status(201).json({ message: 'Redação enviada!', entrega: novaEntrega });
  } catch (error) {
    res.status(500).json({ error: 'Erro ao enviar redação.' });
  }
};

const listarTemas = async (req, res) => {
  try {
    const temas = await prisma.redacao_Tema.findMany({
      orderBy: { criado_em: 'desc' }
    });
    res.status(200).json(temas);
  } catch (error) {
    res.status(500).json({ error: 'Erro ao buscar temas.' });
  }
};

const buscarTemaPorId = async (req, res) => {
  try {
    const tema = await prisma.redacao_Tema.findUnique({
      where: { id: req.params.id }
    });
    if (!tema) return res.status(404).json({ error: 'Tema não encontrado.' });
    res.status(200).json(tema);
  } catch (error) {
    res.status(500).json({ error: 'Erro ao buscar o tema.' });
  }
};

// 🔥 BUSCA TODAS AS REDAÇÕES ENTREGUES PELOS ALUNOS PARA O PROFESSOR CORRIGIR
// 🔥 BUSCA TODAS AS REDAÇÕES ENTREGUES PELOS ALUNOS PARA O PROFESSOR CORRIGIR
const listarEntregas = async (req, res) => {
  try {
    const entregas = await prisma.redacao_Entrega.findMany({
      include: {
        aluno: { select: { nome: true, email: true } }, // Nome correto da relação!
        tema: { select: { titulo: true } }              // Nome correto da relação!
      },
      orderBy: { enviado_em: 'desc' } // 🔥 CORREÇÃO: O nome da coluna no seu banco é enviado_em
    });

    // Formata o nome da data para o Frontend (que está esperando 'criado_em') não dar pau
    const entregasFormatadas = entregas.map(entrega => ({
      ...entrega,
      criado_em: entrega.enviado_em 
    }));

    res.status(200).json(entregasFormatadas);
  } catch (error) {
    console.error("🚨 ERRO DETALHADO DO PRISMA:", error.message);
    res.status(500).json({ error: 'Erro ao buscar entregas.' });
  }
};

// 🔥 SALVA A NOTA (0 a 1000) E O FEEDBACK NA REDAÇÃO DO ALUNO
const corrigirRedacao = async (req, res) => {
  try {
    const { id } = req.params;
    const { nota, feedback } = req.body;

    const entregaCorrigida = await prisma.redacao_Entrega.update({
      where: { id },
      data: { 
        nota: Number(nota), 
        feedback 
      }
    });

    res.status(200).json({ message: 'Correção salva com sucesso!', entrega: entregaCorrigida });
  } catch (error) {
    res.status(500).json({ error: 'Erro ao salvar correção.' });
  }
};

// 🔥 Não esqueça de exportar a nova função aqui no final!
module.exports = { criarTema, buscarTemaAtivo, entregarRedacao, listarTemas, buscarTemaPorId, listarEntregas, corrigirRedacao };