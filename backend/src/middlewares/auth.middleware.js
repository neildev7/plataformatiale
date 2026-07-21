const jwt = require('jsonwebtoken');

const verificarToken = (req, res, next) => {
  // Pega o token do cabeçalho da requisição
  const authHeader = req.headers.authorization;

  if (!authHeader) {
    return res.status(401).json({ error: 'Acesso negado. Token não fornecido.' });
  }

  // O padrão é "Bearer [TOKEN]", então nós separamos para pegar só a chave
  const partes = authHeader.split(' ');
  if (partes.length !== 2 || partes[0] !== 'Bearer') {
    return res.status(401).json({ error: 'Erro no formato do token.' });
  }

  const token = partes[1];

  try {
    // Verifica se o token é válido usando o mesmo segredo que usamos no login
    const segredo = process.env.JWT_SECRET || 'segredo_super_seguro_da_plataforma';
    const usuarioDecodificado = jwt.verify(token, segredo);
    
    // Injeta os dados do usuário na requisição para as próximas rotas usarem
    req.usuario = usuarioDecodificado; 
    
    // Libera a passagem!
    next();
  } catch (error) {
    return res.status(401).json({ error: 'Token inválido ou expirado.' });
  }
};

// Middleware extra para bloquear alunos de mexerem onde não devem
const apenasProfessores = (req, res, next) => {
  if (req.usuario.papel !== 'PROFESSOR' && req.usuario.papel !== 'ADMIN') {
    return res.status(403).json({ error: 'Acesso restrito apenas para Professores e Administradores.' });
  }
  next();
};

module.exports = { verificarToken, apenasProfessores };