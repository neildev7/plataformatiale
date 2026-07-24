// src/middlewares/error.middleware.js
const logger = require('../utils/logger');

// O Express sabe que é um "Tratador de Erros" porque tem 4 parâmetros (err, req, res, next)
const errorHandler = (err, req, res, next) => {
  // 1. Salva o erro na nossa "caixa preta" (arquivos de log) com detalhes técnicos
  logger.error(`[${req.method}] ${req.originalUrl} >> ${err.message}`, { 
    stack: err.stack,
    body: req.body // Salva o que a pessoa tentou mandar quando deu erro
  });

  // 2. Define o código do erro (Se não tiver um código, assumimos que é 500 - Erro no Servidor)
  const statusCode = err.statusCode || 500;

  // 3. 🔥 BLINDAGEM: Se for erro 500, nós NUNCA mostramos o detalhe técnico pro usuário!
  const mensagemAmigavel = statusCode === 500 
    ? 'Ops! Ocorreu um problema no nosso servidor. Nossa equipe já foi notificada! 🛠️' 
    : err.message;

  // 4. Devolve a resposta limpa e segura
  res.status(statusCode).json({ error: mensagemAmigavel });
};

module.exports = errorHandler;