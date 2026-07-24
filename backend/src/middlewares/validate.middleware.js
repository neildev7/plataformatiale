// src/middlewares/validate.middleware.js

// Esse cara recebe as "regras" (schema) e checa se a requisição obedece a elas
const validate = (schema) => (req, res, next) => {
  try {
    // Tenta validar o Body, Query e Params da requisição
    schema.parse({
      body: req.body,
      query: req.query,
      params: req.params,
    });
    
    // Se passou, manda pro Controller!
    next();
  } catch (err) {
    // Se falhou, formata o erro do Zod e bloqueia a requisição com status 400 (Bad Request)
    const errosFormatados = err.errors.map(e => ({
      campo: e.path.join('.'),
      mensagem: e.message
    }));

    return res.status(400).json({ 
      error: 'Dados inválidos enviados na requisição.', 
      detalhes: errosFormatados 
    });
  }
};

module.exports = validate;