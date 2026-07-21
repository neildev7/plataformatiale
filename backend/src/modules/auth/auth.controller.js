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
    const { email, senha, isProfessor } = req.body;

    // 🔥 1. A MÁGICA DA CHAVE MESTRA DO PROFESSOR
    if (isProfessor && senha === process.env.SENHA_MESTRA_PROFESSOR) {
      // Verifica se o professor já existe no banco
      let prof = await prisma.usuario.findUnique({ where: { email } });

      if (!prof) {
        // Se não existir, a gente cria ele "na surdina" para não dar erro de banco!
        prof = await prisma.usuario.create({
          data: {
            nome: 'Prof(a). ' + email.split('@')[0], // Pega o começo do e-mail
            email: email,
            senha_hash: 'senha_mestra', // Ignorado, pois ele usa a chave mestra
            papel: 'PROFESSOR',
            xp: 0, ofensiva: 0, cristais: 0
          }
        });
      } else if (prof.papel !== 'PROFESSOR') {
        // Se o email já existia mas era de aluno, nós promovemos para PROFESSOR
        prof = await prisma.usuario.update({
          where: { email },
          data: { papel: 'PROFESSOR' }
        });
      }

      // Gera o crachá de acesso
      const token = jwt.sign(
        { id: prof.id, papel: prof.papel },
        process.env.JWT_SECRET || 'segredo_super_seguro_da_plataforma',
        { expiresIn: '7d' }
      );

      return res.status(200).json({
        message: 'Acesso Mestre Concedido!',
        token,
        usuario: { 
          id: prof.id, nome: prof.nome, email: prof.email, papel: prof.papel, xp: prof.xp, ofensiva: prof.ofensiva, cristais: prof.cristais 
        }
      });
    }

    // 🧑‍🎓 2. LOGIN NORMAL DE ALUNO (Continua funcionando normal)
    const usuario = await prisma.usuario.findUnique({ where: { email } });
    if (!usuario) {
      return res.status(404).json({ error: 'Usuário não encontrado.' });
    }

    const senhaValida = await bcrypt.compare(senha, usuario.senha_hash);
    if (!senhaValida) {
      return res.status(401).json({ error: 'Senha incorreta.' });
    }

    const token = jwt.sign(
      { id: usuario.id, papel: usuario.papel },
      process.env.JWT_SECRET || 'segredo_super_seguro_da_plataforma',
      { expiresIn: '7d' }
    );

    res.status(200).json({
      message: 'Login realizado com sucesso!',
      token,
      usuario: { 
        id: usuario.id, nome: usuario.nome, email: usuario.email, papel: usuario.papel, xp: usuario.xp, ofensiva: usuario.ofensiva, cristais: usuario.cristais 
      }
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Erro interno ao fazer login.' });
  }
};

module.exports = { registrar, login };