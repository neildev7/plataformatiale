require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet'); // 🔥 NOVO: Segurança de cabeçalhos HTTP
const rateLimit = require('express-rate-limit'); // 🔥 NOVO: Proteção contra Força Bruta

const prisma = require('./config/prisma');
const authRoutes = require('./modules/auth/auth.routes');
const turmasRoutes = require('./modules/turmas/turmas.routes');
const materiaisRoutes = require('./modules/materiais/materiais.routes');
const aulasRoutes = require('./modules/aulas/aulas.routes');
const exerciciosRoutes = require('./modules/exercicios/exercicios.routes');
const simuladosRoutes = require('./modules/simulados/simulados.routes');
const usuariosRoutes = require('./modules/usuarios/usuarios.routes');
const progressoRoutes = require('./modules/progresso/progresso.routes');
const gamificacaoRoutes = require('./modules/gamificacao/gamificacao.routes');
const traducoesRoutes = require('./modules/traducoes/traducoes.routes');
const dashboardRoutes = require('./modules/dashboard/dashboard.routes');
const iniciarJobs = require('./jobs/ranking.job');
const rotasRedacoes = require('./modules/redacoes/redacoes.routes');
const rankingRoutes = require('./modules/ranking/ranking.routes');

const app = express();

// 🛡️ 1. HELMET: Esconde informações do servidor e previne ataques XSS
app.use(helmet());

// 🛡️ 2. RATE LIMITING: Bloqueia robôs e ataques de Força Bruta (DDoS)
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // Janela de 15 minutos
  max: 150, // Limita a 150 requisições por IP a cada 15 minutos
  message: { error: 'Muitas requisições deste IP, tente novamente em 15 minutos. 🛑' },
  standardHeaders: true, 
  legacyHeaders: false,
});
// Aplica o limite de requisições em todas as rotas da API
app.use('/api', limiter);

// 🛡️ 3. CORS: Configurado de forma mais estrita
app.use(cors({
  // Quando for pra produção (Vercel/Netlify), troque '*' pelo link do seu frontend real!
  origin: process.env.FRONTEND_URL || '*', 
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  credentials: true
}));

app.use(express.json());

// Rota de Teste (Health Check)
app.get('/api/health', async (req, res) => {
  try {
    // Fazemos um "ping" rápido no banco para ver se ele responde
    await prisma.$queryRaw`SELECT 1`;
    
    res.status(200).json({ 
      status: 'online', 
      message: 'Servidor da Plataforma rodando, blindado e conectado ao Supabase! 🚀🛡️' 
    });
  } catch (error) {
    console.error('Erro no banco:', error);
    res.status(500).json({ status: 'error', message: 'Erro ao conectar no banco' });
  }
});

app.use('/api/auth', authRoutes);
app.use('/api/conteudo', materiaisRoutes);
app.use('/api/turmas', turmasRoutes);
app.use('/api/aulas', aulasRoutes);
app.use('/api/exercicios', exerciciosRoutes);
app.use('/api/simulados', simuladosRoutes);
app.use('/api/usuarios', usuariosRoutes);
app.use('/api/progresso', progressoRoutes);
app.use('/api/gamificacao', gamificacaoRoutes);
app.use('/api/redacoes', rotasRedacoes);
app.use('/api/ranking', rankingRoutes);

const PORT = process.env.PORT || 3333;

app.listen(PORT, () => {
  console.log(`🔥 Servidor voando na porta http://localhost:${PORT}`);
  console.log(`➡️  Teste a conexão acessando: http://localhost:${PORT}/api/health`);
});

iniciarJobs();