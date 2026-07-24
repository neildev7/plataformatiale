const request = require('supertest');
const app = require('../src/app'); 

describe('Testes de Saúde da API', () => {
  
  it('Deve retornar status 200 e mostrar que a API está viva', async () => {
    // O Supertest simula o frontend batendo nessa rota
    const res = await request(app).get('/api/health'); // Troque pela rota que você usa para testar se tá online
    
    // O Jest confere se o resultado é o que a gente esperava
    expect(res.statusCode).toEqual(200);
  });

});