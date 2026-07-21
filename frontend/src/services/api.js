import axios from 'axios';

// Cria a instância do carteiro com o endereço do nosso backend
const api = axios.create({
  baseURL: 'http://localhost:3333/api',
});

// Interceptor: Antes de qualquer requisição sair do frontend, ele verifica se tem um token
api.interceptors.request.use((config) => {
  // O Next.js roda no servidor e no cliente, então garantimos que estamos no navegador (window)
  if (typeof window !== 'undefined') {
    const token = localStorage.getItem('token');
    if (token) {
      // Injeta o "crachá" do usuário na requisição
      config.headers.Authorization = `Bearer ${token}`;
    }
  }
  return config;
});

export default api;