// src/utils/helpers.js

// Gera uma senha aleatória de 6 caracteres (ex: para gerar o primeiro acesso do aluno)
const gerarSenhaAleatoria = () => {
  return Math.random().toString(36).slice(-6).toUpperCase();
};

// Formata a data para o padrão Brasileiro (útil para relatórios)
const formatarDataBR = (data) => {
  return new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  }).format(new Date(data));
};

module.exports = { gerarSenhaAleatoria, formatarDataBR };