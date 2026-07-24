const prisma = require('../../config/prisma');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

// Cadastro de novos usuários
const registrar = async (req, res) => {
  try {
    // 🔥 Removemos o CPF (LGPD) e não aceitamos o "papel" vindo da internet
    const { 
      nome, 
      email, 
      senha, 
      data_nascimento, 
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
        // 🔥 SEGURANÇA MÁXIMA: Todo mundo que se cadastra pela API vira ALUNO por padrão.
        // Ninguém consegue forçar a criação de um ADMIN via código malicioso.
        papel: 'ALUNO', 
        data_nascimento: data_nascimento ? new Date(data_nascimento) : null,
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

    // 🔥 NOVO: Cofre httpOnly ativado!
    res.cookie('token', token, {
      httpOnly: true, // O JavaScript do Frontend NÃO consegue ler! (Proteção XSS)
      secure: process.env.NODE_ENV === 'production', // Só trafega em HTTPS quando estiver em produção
      sameSite: 'lax', // Proteção contra roubo de sessão em outras abas (CSRF)
      maxAge: 7 * 24 * 60 * 60 * 1000 // Expira em 7 dias (mesmo tempo do JWT)
    });

    // Removemos o "token" do JSON. Agora ele só vai no Cookie!
    res.status(200).json({
      message: 'Login realizado com sucesso!',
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