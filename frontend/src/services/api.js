import axios from 'axios';

// Cria a instância do carteiro com o endereço do nosso backend
const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3333/api',
  // 🔥 NOVO: A CHAVE DE OURO! Avisa o Axios para SEMPRE enviar e receber os Cookies!
  withCredentials: true 
});


export default api;