// prisma/seed.js
require('dotenv').config();

// 🔥 O PULO DO GATO: Em vez de criar um Prisma novo e dar erro de adapter, 
// a gente importa a conexão perfeita que o seu servidor já usa!
const prisma = require('../src/config/prisma');

async function main() {
  console.log('🌱 Iniciando o plantio das matérias do Saresp...');

  const materiasBase = [
    'Português',
    'Matemática',
    'Ciências',
    'História',
    'Geografia'
  ];

  for (const nome of materiasBase) {
    await prisma.materia.upsert({
      where: { nome: nome },
      update: {},
      create: { nome: nome },
    });
    console.log(`✅ ${nome} adicionada.`);
  }

  console.log('🎉 Matérias oficiais criadas com sucesso no banco!');
}

main()
  .catch((e) => {
    console.error('❌ Erro durante o Seed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });