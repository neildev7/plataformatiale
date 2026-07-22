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
    // 🔥 AUDITORIA RESOLVIDA: Sem fallback inseguro! Puxa direto do .env
    const segredo = process.env.JWT_SECRET;
    
    if (!segredo) {
      console.error('FALHA CRÍTICA DE SEGURANÇA: JWT_SECRET não configurado.');
      return res.status(500).json({ error: 'Erro interno de configuração do servidor.' });
    }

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
  // 🔥 Permite se for PROFESSOR ou ADMIN (Perfeito para a sua irmã!)
  if (req.usuario && (req.usuario.papel === 'PROFESSOR' || req.usuario.papel === 'ADMIN')) {
    return next();
  }

  return res.status(403).json({ error: 'Acesso negado: Apenas professores ou administradores.' });
};

module.exports = { verificarToken, apenasProfessores };