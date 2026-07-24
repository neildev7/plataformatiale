const jwt = require('jsonwebtoken');

const verificarToken = (req, res, next) => {
  // 🔥 NOVO: Agora o Segurança puxa o token magicamente do cofre do Cookie!
  // Usamos req.cookies.token (precisa do cookie-parser ativado no app.js)
  const token = req.cookies?.token;

  if (!token) {
    return res.status(401).json({ error: 'Acesso negado. Token não fornecido ou cookie ausente.' });
  }

  try {
    // 🔥 Mantemos sua auditoria resolvida: Sem fallback inseguro! 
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