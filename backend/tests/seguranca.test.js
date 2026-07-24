const request = require('supertest');
const app = require('../src/app');

describe('Testes de Segurança - Middlewares', () => {

  it('Deve bloquear a criação de aulas se não houver Token JWT (Erro 401)', async () => {
    // Simulando um hacker tentando criar uma aula sem estar logado
    const res = await request(app)
      .post('/api/aulas')
      .send({
        modulo_id: 'algum-uuid',
        titulo: 'Aula Hacker',
        conteudo: 'Conteúdo malicioso',
        xp: 100
      });

    // O sistema DEVE barrar com 401 (Acesso negado)
    expect(res.statusCode).toEqual(401);
    expect(res.body).toHaveProperty('error', 'Acesso negado. Token não fornecido.');
  });

  it('Deve bloquear a criação de aulas se o Token for inválido/falso (Erro 401)', async () => {
    // Simulando um aluno tentando usar um token inventado
    const res = await request(app)
      .post('/api/aulas')
      .set('Authorization', 'Bearer token_inventado_pelo_hacker_123')
      .send({
        modulo_id: 'algum-uuid',
        titulo: 'Aula Hacker',
        conteudo: 'Conteúdo malicioso',
        xp: 100
      });

    // O sistema DEVE barrar com 401 (Token inválido)
    expect(res.statusCode).toEqual(401);
    expect(res.body).toHaveProperty('error', 'Token inválido ou expirado.');
  });

});