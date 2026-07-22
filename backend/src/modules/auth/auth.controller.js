const prisma = require('../../config/prisma');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

// Cadastro de novos usuários
const registrar = async (req, res) => {
  try {
    // Pegamos todos os dados que vêm do Frontend
    const { 
      nome, 
      email, 
      senha, 
      papel, 
      data_nascimento, 
      cpf_responsavel, 
      nome_responsavel 
    } = req.body;

    // Verifica se o email já existe
    const usuarioExistente = await prisma.usuario.findUnique({ where: { email } });
    if (usuarioExistente) {
      return res.status(400).json({ error: 'Esse email já está em uso.' });
    }

    // Criptografa a senha
    const salt = await bcrypt.genSalt(10);
    const senha_hash = await bcrypt.hash(senha, salt);

    // Salva no PostgreSQL
    const novoUsuario = await prisma.usuario.create({
      data: {
        nome,
        email,
        senha_hash,
        papel: papel || 'ALUNO', 
        data_nascimento: data_nascimento ? new Date(data_nascimento) : null,
        cpf_responsavel,
        nome_responsavel,
        xp: 0,
        ofensiva: 0,
        cristais: 0
      },
    });

    res.status(201).json({
      message: 'Usuário criado com sucesso!',
      usuario: { 
        id: novoUsuario.id, 
        nome: novoUsuario.nome, 
        email: novoUsuario.email, 
        papel: novoUsuario.papel 
      }
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Erro interno ao criar usuário.' });
  }
};

// Login do usuário
const login = async (req, res) => {
  try {
    const { email, senha } = req.body;

    // 🔥 Proteção contra Enumeração (3.7): Não dizemos o que deu errado
    const erroGenerico = 'E-mail ou senha inválidos.';

    const usuario = await prisma.usuario.findUnique({ where: { email } });
    
    if (!usuario) {
      return res.status(401).json({ error: erroGenerico });
    }

    const senhaValida = await bcrypt.compare(senha, usuario.senha_hash);
    if (!senhaValida) {
      return res.status(401).json({ error: erroGenerico });
    }

    // 🔥 Proteção de JWT (3.3): Falha imediatamente se não houver o segredo no .env
    if (!process.env.JWT_SECRET) {
      throw new Error("FALHA CRÍTICA: JWT_SECRET não configurado no servidor.");
    }

    const token = jwt.sign(
      { id: usuario.id, papel: usuario.papel },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.status(200).json({
      message: 'Login realizado com sucesso!',
      token,
      usuario: { 
        id: usuario.id, nome: usuario.nome, email: usuario.email, 
        papel: usuario.papel, xp: usuario.xp, ofensiva: usuario.ofensiva, cristais: usuario.cristais 
      }
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Erro interno ao fazer login.' });
  }
};

module.exports = { registrar, login };