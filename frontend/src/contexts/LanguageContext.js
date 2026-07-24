'use client';

import { createContext, useContext, useState, useEffect } from 'react';

const LanguageContext = createContext();

// O Grande Dicionário Global da Plataforma
const dicionario = {
  pt: {
    boasVindasLogin: 'Bem-vindo!',
    jornadaComeca: 'Sua jornada de XP começa aqui.',
    placeholderEmail: 'Qual o seu e-mail?',
    placeholderSenha: 'Sua senha super secreta',
    esqueciSenha: 'Esqueci minha senha',
    entrando: 'Entrando...',
    semPerfil: 'Ainda não tem um perfil?',
    criarConta: 'Criar uma nova conta',
    erroLoginDefault: 'Oops! Algo deu errado. Tente de novo.',

    tituloCadastro: 'Crie sua conta!',
    descCadastro: 'Peça ajuda para um adulto se precisar.',
    nomeCompleto: 'Nome Completo',
    dataNascimento: 'Data de Nascimento',
    nomeResponsavel: 'Nome do Responsável',
    senhaConfirmar: 'Confirme sua Senha',
    btnCadastrar: 'Criar Meu Perfil!',
    jaTemConta: 'Já tem um perfil?',
    senhasNaoBatem: 'As senhas não são iguais!',

    // Menu e Gerais
    bemVindo: 'Bem-vindo à Plataforma!',
    iniciar: 'Começar a Jogar!',
    aprender: 'Aprender',
    ranking: 'Ranking',
    loja: 'Loja',
    perfil: 'Perfil',
    saudacao: 'Oi',
    narrarTexto: 'Ouvir texto',
    
    // Dashboard
    trilha: 'Sua Trilha Saresp',
    missoes: 'Missões do Dia',
    resgatar: 'Resgatar',
    
    // Aula
    moduloMatematica: 'Módulo de Matemática',
    fracoesDivertidas: 'Frações Divertidas',
    introFracoes: 'Introdução às Frações',
    xpConcluir: 'XP ao concluir',
    resumoAula: 'Resumo da Aula',
    praticarAgora: 'Praticar Agora',
    exerciciosEspera: 'Exercícios aguardando',
    textoResumo: 'Nesta aula, aprendemos que uma fração é uma forma de representar partes de um todo. O número de cima indica quantas partes pegamos, e o de baixo em quantas partes o todo foi dividido.',
    
    // Exercício (A Tela da Pizza)
    perguntaPizza: 'Você comeu toda a pizza com seus amigos. Qual fração representa a pizza inteira?',
    op1: '1/4 (Um quarto)',
    op2: '2/4 (Metade)',
    op3: '3/4 (Três quartos)',
    op4: '4/4 (Inteiro)',
    feedbackAcerto: 'Você é incrível!',
    feedbackErro: 'Quase lá!',
    respostaCerta: 'A resposta certa era:',
    verificar: 'Verificar',
    continuar: 'Continuar',
    pular: 'Pular',

    // Ranking
    ligaOuro: 'Liga Ouro',
    descRanking: 'Os melhores alunos da semana! Termina em 2 dias.',
    dias: 'dias',

    // Perfil
    estudante: 'Estudante Saresp',
    entrouEm: 'Entrou em',
    seguindo: 'Seguindo',
    seguidores: 'Seguidores',
    estatisticas: 'Estatísticas',
    diasSeguidos: 'Dias seguidos',
    xpTotal: 'XP Total',
    divisaoAtual: 'Divisão atual',
    vezesTop3: 'Vezes no Top 3',
    conquistas: 'Conquistas',
    fogoAmigo: 'Fogo Amigo',
    descFogo: 'Alcance uma ofensiva de 3 dias.',
    cacadorXp: 'Caçador de XP',
    descCacador: 'Ganhe 5000 de XP total.',
    lendaViva: 'Lenda Viva',
    descLenda: 'Chegue na Liga Diamante.',
    bloqueado: 'Bloqueado',

    // Loja
    tituloLoja: 'Lojinha Saresp',
    descLoja: 'Gaste seus cristais e turbine seus estudos!',
    powerUps: 'Power-Ups',
    congelamento: 'Congelamento',
    descCongelamento: 'Mantém sua ofensiva mesmo se ficar 1 dia sem estudar.',
    refilVidas: 'Refil de Vidas',
    descRefil: 'Recupere todos os seus corações instantaneamente.',
    estilo: 'Estilo',
    estiloso: 'Estiloso',
    descEstiloso: 'Óculos escuros',
    equipado: 'Equipado',
    robo: 'Robô',
    descRobo: 'Corpo metálico',
    realeza: 'Realeza',
    descRealeza: 'Desbloqueia no Nvl 10',

    // Admin (Painel Professor)
    areaRestrita: 'Área Restrita',
    painelProfessor: 'Painel do Professor',
    novaAula: 'Nova Aula',
    criarExercicios: 'Criar Exercícios',
    montarSimulado: 'Montar Simulado',
    publicarAula: 'Publicar Nova Aula',
    descPublicar: 'Adicione o vídeo e o material de apoio para a turma.',
    tituloAula: 'Título da Aula',
    linkVideo: 'Link do Vídeo (YouTube)',
    conteudoAula: 'Resumo / Conteúdo da Aula',
    salvarAula: 'Publicar Aula',
    salvando: 'Salvando...'
  },
  
  en: {
    boasVindasLogin: 'Welcome!',
    jornadaComeca: 'Your XP journey starts here.',
    placeholderEmail: 'What is your email?',
    placeholderSenha: 'Your super secret password',
    esqueciSenha: 'Forgot my password',
    entrando: 'Entering...',
    semPerfil: "Don't have a profile yet?",
    criarConta: 'Create a new account',
    erroLoginDefault: 'Oops! Something went wrong. Try again.',
    // Menu e Gerais
    bemVindo: 'Welcome to the Platform!',
    iniciar: 'Start Playing!',
    aprender: 'Learn',
    ranking: 'Leaderboard',
    loja: 'Shop',
    perfil: 'Profile',
    saudacao: 'Hi',
    narrarTexto: 'Listen to text',

    tituloCadastro: 'Create your account!',
    descCadastro: 'Ask an adult for help if you need it.',
    nomeCompleto: 'Full Name',
    dataNascimento: 'Date of Birth',
    nomeResponsavel: 'Guardian Name',
    senhaConfirmar: 'Confirm your Password',
    btnCadastrar: 'Create My Profile!',
    jaTemConta: 'Already have a profile?',
    senhasNaoBatem: 'Passwords do not match!',
    
    // Dashboard
    trilha: 'Your Saresp Path',
    missoes: 'Daily Quests',
    resgatar: 'Claim',
    
    // Aula
    moduloMatematica: 'Math Module',
    fracoesDivertidas: 'Fun Fractions',
    introFracoes: 'Introduction to Fractions',
    xpConcluir: 'XP upon completion',
    resumoAula: 'Lesson Summary',
    praticarAgora: 'Practice Now',
    exerciciosEspera: 'Exercises waiting',
    textoResumo: 'In this lesson, we learned that a fraction is a way to represent parts of a whole. The top number indicates how many parts we take, and the bottom one how many parts the whole was divided into.',
    
    // Exercício
    perguntaPizza: 'You ate the whole pizza with your friends. What fraction represents the entire pizza?',
    op1: '1/4 (One quarter)',
    op2: '2/4 (Half)',
    op3: '3/4 (Three quarters)',
    op4: '4/4 (Whole)',
    feedbackAcerto: 'You are amazing!',
    feedbackErro: 'Almost there!',
    respostaCerta: 'The correct answer was:',
    verificar: 'Check',
    continuar: 'Continue',
    pular: 'Skip',

    // Ranking
    ligaOuro: 'Gold League',
    descRanking: 'The best students of the week! Ends in 2 days.',
    dias: 'days',

    // Perfil
    estudante: 'Saresp Student',
    entrouEm: 'Joined in',
    seguindo: 'Following',
    seguidores: 'Followers',
    estatisticas: 'Statistics',
    diasSeguidos: 'Day streak',
    xpTotal: 'Total XP',
    divisaoAtual: 'Current division',
    vezesTop3: 'Times in Top 3',
    conquistas: 'Achievements',
    fogoAmigo: 'Friendly Fire',
    descFogo: 'Reach a 3-day streak.',
    cacadorXp: 'XP Hunter',
    descCacador: 'Earn 5000 total XP.',
    lendaViva: 'Living Legend',
    descLenda: 'Reach the Diamond League.',
    bloqueado: 'Locked',

    // Loja
    tituloLoja: 'Saresp Shop',
    descLoja: 'Spend your crystals and boost your studies!',
    powerUps: 'Power-Ups',
    congelamento: 'Streak Freeze',
    descCongelamento: 'Keep your streak even if you miss a day of studying.',
    refilVidas: 'Life Refill',
    descRefil: 'Instantly recover all your hearts.',
    estilo: 'Style',
    estiloso: 'Stylish',
    descEstiloso: 'Sunglasses',
    equipado: 'Equipped',
    robo: 'Robot',
    descRobo: 'Metallic body',
    realeza: 'Royalty',
    descRealeza: 'Unlocks at Lvl 10',

    // Admin
    areaRestrita: 'Restricted Area',
    painelProfessor: 'Teacher Dashboard',
    novaAula: 'New Lesson',
    criarExercicios: 'Create Exercises',
    montarSimulado: 'Build Mock Exam',
    publicarAula: 'Publish New Lesson',
    descPublicar: 'Add the video and support material for the class.',
    tituloAula: 'Lesson Title',
    linkVideo: 'Video Link (YouTube)',
    conteudoAula: 'Summary / Lesson Content',
    salvarAula: 'Publish Lesson',
    salvando: 'Saving...'
  },
  
  es: {
    boasVindasLogin: '¡Bienvenido!',
    jornadaComeca: 'Tu viaje de XP comienza aquí.',
    placeholderEmail: '¿Cuál es tu correo electrónico?',
    placeholderSenha: 'Tu contraseña súper secreta',
    esqueciSenha: 'Olvidé mi contraseña',
    entrando: 'Entrando...',
    semPerfil: '¿Aún no tienes un perfil?',
    criarConta: 'Crear una nueva cuenta',
    erroLoginDefault: '¡Uy! Algo salió mal. Inténtalo de nuevo.',
    // Menu e Gerais
    bemVindo: '¡Bienvenido a la Plataforma!',
    iniciar: '¡Empezar a Jugar!',
    aprender: 'Aprender',
    ranking: 'Clasificación',
    loja: 'Tienda',
    perfil: 'Perfil',
    saudacao: 'Hola',
    narrarTexto: 'Escuchar texto',

    tituloCadastro: '¡Crea tu cuenta!',
    descCadastro: 'Pide ayuda a un adulto si la necesitas.',
    nomeCompleto: 'Nombre Completo',
    dataNascimento: 'Fecha de Nacimiento',
    nomeResponsavel: 'Nombre del Tutor',
    senhaConfirmar: 'Confirma tu Contraseña',
    btnCadastrar: '¡Crear Mi Perfil!',
    jaTemConta: '¿Ya tienes un perfil?',
    senhasNaoBatem: '¡Las contraseñas no coinciden!',
    
    // Dashboard
    trilha: 'Tu Ruta Saresp',
    missoes: 'Misiones Diarias',
    resgatar: 'Canjear',
    
    // Aula
    moduloMatematica: 'Módulo de Matemáticas',
    fracoesDivertidas: 'Fracciones Divertidas',
    introFracoes: 'Introducción a las Fracciones',
    xpConcluir: 'XP al completar',
    resumoAula: 'Resumen de la Clase',
    praticarAgora: 'Practicar Ahora',
    exerciciosEspera: 'Ejercicios esperando',
    textoResumo: 'En esta clase, aprendimos que una fracción es una forma de representar partes de un todo. El número de arriba indica cuántas partes tomamos, y el de abajo en cuántas partes se dividió el todo.',
    
    // Exercício
    perguntaPizza: 'Te comiste toda la pizza con tus amigos. ¿Qué fracción representa la pizza entera?',
    op1: '1/4 (Un cuarto)',
    op2: '2/4 (Mitad)',
    op3: '3/4 (Tres cuartos)',
    op4: '4/4 (Entero)',
    feedbackAcerto: '¡Eres increíble!',
    feedbackErro: '¡Casi lo logras!',
    respostaCerta: 'La respuesta correcta era:',
    verificar: 'Comprobar',
    continuar: 'Continuar',
    pular: 'Saltar',

    // Ranking
    ligaOuro: 'Liga Oro',
    descRanking: '¡Los mejores estudiantes de la semana! Termina en 2 días.',
    dias: 'días',

    // Perfil
    estudante: 'Estudiante Saresp',
    entrouEm: 'Se unió en',
    seguindo: 'Siguiendo',
    seguidores: 'Seguidores',
    estatisticas: 'Estadísticas',
    diasSeguidos: 'Días seguidos',
    xpTotal: 'XP Total',
    divisaoAtual: 'División actual',
    vezesTop3: 'Veces en el Top 3',
    conquistas: 'Logros',
    fogoAmigo: 'Fuego Amigo',
    descFogo: 'Alcanza una racha de 3 días.',
    cacadorXp: 'Cazador de XP',
    descCacador: 'Gana 5000 de XP total.',
    lendaViva: 'Leyenda Viva',
    descLenda: 'Llega a la Liga Diamante.',
    bloqueado: 'Bloqueado',

    // Loja
    tituloLoja: 'Tienda Saresp',
    descLoja: '¡Gasta tus cristales y potencia tus estudios!',
    powerUps: 'Potenciadores',
    congelamento: 'Congelador de Racha',
    descCongelamento: 'Mantén tu racha aunque no estudies un día.',
    refilVidas: 'Recarga de Vidas',
    descRefil: 'Recupera todos tus corazones al instante.',
    estilo: 'Estilo',
    estiloso: 'Con Estilo',
    descEstiloso: 'Gafas de sol',
    equipado: 'Equipado',
    robo: 'Robot',
    descRobo: 'Cuerpo metálico',
    realeza: 'Realeza',
    descRealeza: 'Se desbloquea en el Nvl 10',

    // Admin
    areaRestrita: 'Área Restringida',
    painelProfessor: 'Panel del Profesor',
    novaAula: 'Nueva Clase',
    criarExercicios: 'Crear Ejercicios',
    montarSimulado: 'Armar Simulacro',
    publicarAula: 'Publicar Nueva Clase',
    descPublicar: 'Agrega el video y el material de apoyo para la clase.',
    tituloAula: 'Título de la Clase',
    linkVideo: 'Enlace del Video (YouTube)',
    conteudoAula: 'Resumen / Contenido de la Clase',
    salvarAula: 'Publicar Clase',
    salvando: 'Guardando...'
  }
};

export const LanguageProvider = ({ children }) => {
  const [idioma, setIdiomaState] = useState('pt');
  const [montado, setMontado] = useState(false);

  // 🔥 LÊ O IDIOMA SALVO QUANDO A PÁGINA CARREGA (Memória)
  useEffect(() => {
    setMontado(true);
    const idiomaSalvo = localStorage.getItem('idioma_preferido');
    if (idiomaSalvo && dicionario[idiomaSalvo]) {
      setIdiomaState(idiomaSalvo);
    }
  }, []);

  // 🔥 SALVA O IDIOMA QUANDO O ALUNO TROCA A BANDEIRINHA
  const setIdioma = (novoIdioma) => {
    setIdiomaState(novoIdioma);
    localStorage.setItem('idioma_preferido', novoIdioma);
  };

  // A função T busca a palavra no idioma atual
  const t = (chave) => {
    if (!montado) return dicionario['pt'][chave] || chave; // Evita erro de hidratação no Next.js
    return dicionario[idioma][chave] || chave;
  };

  // A Inteligência do Narrador
  const narrar = (texto) => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel(); 
      const utterance = new SpeechSynthesisUtterance(texto);
      
      if (idioma === 'pt') utterance.lang = 'pt-BR';
      if (idioma === 'en') utterance.lang = 'en-US';
      // 🔥 TOQUE MÁGICO: Sotaque Latino-Americano para a Bolívia!
      if (idioma === 'es') utterance.lang = 'es-MX'; 
      
      utterance.rate = 0.9; 
      window.speechSynthesis.speak(utterance);
    }
  };

  return (
    <LanguageContext.Provider value={{ idioma, setIdioma, t, narrar }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => useContext(LanguageContext);