// src/utils/logger.js
const winston = require('winston');

// Cria o nosso "Escrivão" profissional
const logger = winston.createLogger({
  level: 'info',
  format: winston.format.combine(
    winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
    winston.format.json() // Salva num formato fácil de ler por outras ferramentas depois
  ),
  transports: [
    // Tudo que for ERRO, ele salva nesse arquivo
    new winston.transports.File({ filename: 'logs/erros.log', level: 'error' }),
    // Tudo que acontecer no servidor (logins, acessos), ele salva aqui
    new winston.transports.File({ filename: 'logs/sistema.log' }),
  ],
});

// Se a gente estiver programando no computador (ambiente de dev), 
// ele também mostra no terminal pra gente ver na hora!
if (process.env.NODE_ENV !== 'production') {
  logger.add(new winston.transports.Console({
    format: winston.format.simple(),
  }));
}

module.exports = logger;