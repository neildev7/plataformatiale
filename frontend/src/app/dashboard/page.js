'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import api from '../../services/api';
import { useLanguage } from '../../contexts/LanguageContext';
import { 
  Zap, Flame, BookOpen, Target, Gamepad2, 
  Home, Trophy, User, Store, Loader2, Sparkles, 
  Volume2, Smile, CheckCircle, FileEdit, Check
} from 'lucide-react';

export default function Dashboard() {
  const [usuario, setUsuario] = useState(null);
  const [materias, setMaterias] = useState([]); 
  const [missoes, setMissoes] = useState([]); // 🔥 Estado para as missões
  const [carregando, setCarregando] = useState(true);
  const router = useRouter();

  const { t, narrar } = useLanguage();

  useEffect(() => {
    const carregarDados = async () => {
      try {
        const respostaUser = await api.get('/usuarios/me');
        setUsuario(respostaUser.data);

        const respostaMaterias = await api.get('/conteudo/materias');
        setMaterias(respostaMaterias.data);

        // 🔥 Busca as missões no backend (Se a rota não existir, usamos um mock para não quebrar a tela)
        try {
          const respostaMissoes = await api.get('/missoes/diarias');
          setMissoes(respostaMissoes.data);
        } catch (error) {
          // Dados falsos (Mock) enquanto você não cria a rota de missões no backend
          setMissoes([
            { id: 1, titulo: 'Ganhar 50 XP', progresso: 50, total: 50, recompensa: 50, resgatada: false, icone: 'Zap', cor: 'tiale-azul' },
            { id: 2, titulo: 'Acertar 3 questões', progresso: 1, total: 3, recompensa: 30, resgatada: false, icone: 'Target', cor: 'tiale-amarelo' }
          ]);
        }

      } catch (error) {
        console.error('Erro ao carregar os dados:', error);
        localStorage.removeItem('token');
        router.push('/login');
      } finally {
        setCarregando(false);
      }
    };

    carregarDados();
  }, [router]);

  // 🔥 Função para resgatar a missão e ganhar o XP
  const resgatarMissao = async (missao) => {
    try {
      // Aqui você chamaria o backend: await api.post(`/missoes/${missao.id}/resgatar`);
      
      // Atualiza a missão na tela para "resgatada"
      setMissoes(missoes.map(m => m.id === missao.id ? { ...m, resgatada: true } : m));
      
      // Dá o XP pro usuário instantaneamente na tela (efeito visual gostoso)
      setUsuario(prev => ({ ...prev, xp: prev.xp + missao.recompensa }));
      
      // Pequeno confete ou aviso sonoro poderia entrar aqui no futuro! 🎉
    } catch (error) {
      console.error("Erro ao resgatar missão");
    }
  };

  if (carregando) {
    return (
      <div className="min-h-screen bg-tiale-fundo flex flex-col items-center justify-center">
        <Loader2 className="w-16 h-16 text-tiale-azul animate-spin mb-4" />
        <h1 className="text-2xl font-black text-gray-400 animate-pulse">Montando sua jornada...</h1>
      </div>
    );
  }

  const isProfessor = usuario?.papel === 'PROFESSOR';

  return (
    <div className="min-h-screen bg-tiale-fundo flex flex-col md:flex-row font-sans pb-20 md:pb-0">
      
      {/* SIDEBAR (DESKTOP) */}
      <aside className="hidden md:flex flex-col w-64 fixed h-full border-r-2 border-gray-200 bg-white pt-32 px-4 z-40">
        <nav className="flex flex-col gap-2 w-full">
          <button className="flex items-center gap-4 p-4 rounded-2xl bg-tiale-azul/10 text-tiale-azul border-2 border-tiale-azul/20 font-black transition-all">
            <Home size={28} />
            <span className="text-xl">{t('aprender')}</span>
          </button>
          <button onClick={() => router.push('/ranking')} className="flex items-center gap-4 p-4 rounded-2xl text-gray-500 hover:bg-gray-100 font-bold transition-all hover:text-gray-700">
            <Trophy size={28} />
            <span className="text-xl">{t('ranking')}</span>
          </button>
          <button onClick={() => router.push('/perfil')} className="flex items-center gap-4 p-4 rounded-2xl text-gray-500 hover:bg-gray-100 font-bold transition-all hover:text-gray-700">
            <User size={28} />
            <span className="text-xl">{t('perfil')}</span>
          </button>
        </nav>
      </aside>

      {/* NAVBAR (MOBILE) */}
      <nav className="md:hidden fixed bottom-0 w-full bg-white border-t-2 border-gray-200 flex justify-around p-4 z-50 rounded-t-3xl shadow-[0_-10px_20px_rgba(0,0,0,0.05)]">
        <button className="text-tiale-azul flex flex-col items-center gap-1">
          <Home size={28} />
        </button>
        <button onClick={() => router.push('/ranking')} className="text-gray-400 hover:text-gray-600 flex flex-col items-center gap-1">
          <Trophy size={28} />
        </button>
        <button onClick={() => router.push('/loja')} className="text-gray-400 hover:text-gray-600 flex flex-col items-center gap-1">
          <Store size={28} />
        </button>
        <button onClick={() => router.push('/perfil')} className="text-gray-400 hover:text-gray-600 flex flex-col items-center gap-1">
          <User size={28} />
        </button>
      </nav>

      {/* CONTEÚDO PRINCIPAL */}
      <main className="flex-1 md:ml-64 p-6 pt-28 md:pt-10">
        <div className="max-w-5xl mx-auto flex flex-col xl:flex-row gap-8">
          
          <div className="flex-1 space-y-8">
            
            {/* Header de Status */}
            <header className="flex flex-col sm:flex-row justify-between items-center gap-4 bg-white p-6 rounded-[2rem] border-2 border-gray-100 shadow-sm">
              <div className="flex items-center gap-4">
                <h1 className="text-3xl font-black text-gray-800 flex items-center gap-3">
                  {t('saudacao')}, {usuario?.nome.split(' ')[0]}! 
                  <Smile className="text-tiale-amarelo fill-tiale-amarelo/20" size={32} />
                </h1>
                <button 
                  onClick={() => narrar(`${t('saudacao')}, ${usuario?.nome.split(' ')[0]}`)}
                  className="bg-gray-100 text-gray-500 p-3 rounded-full hover:bg-gray-200 hover:text-tiale-azul transition-colors shadow-sm"
                  title="Ouvir"
                >
                  <Volume2 size={24} />
                </button>
              </div>
              
              <div className="flex gap-4">
                {/* 🔥 Foguinho Animado */}
                <div className={`flex items-center gap-2 text-orange-500 font-black text-xl bg-orange-50 px-4 py-2 rounded-2xl border-2 border-orange-100 shadow-sm ${usuario?.ofensiva > 0 ? 'animate-pulse' : 'grayscale opacity-50'}`}>
                  <Flame size={24} className="fill-orange-500" />
                  <span>{usuario?.ofensiva || 0}</span>
                </div>
                {/* XP Animado na troca */}
                <div className="flex items-center gap-2 text-tiale-amareloescuro font-black text-xl bg-tiale-amarelo/10 px-4 py-2 rounded-2xl border-2 border-tiale-amarelo/20 shadow-sm transition-all duration-300">
                  <Zap size={24} className="fill-tiale-amarelo" />
                  <span>{usuario?.xp || 0}</span>
                </div>
              </div>
            </header>

            <div className="flex items-center justify-between gap-3 text-gray-800">
              <div className="flex items-center gap-3">
                <div className="bg-tiale-azul/20 p-2 rounded-xl">
                  <Target className="text-tiale-azul" size={28} />
                </div>
                <h2 className="text-2xl font-black">
                  {isProfessor ? 'Gestão de Turmas' : t('trilha')}
                </h2>
              </div>
              <button 
                onClick={() => narrar(isProfessor ? 'Gestão de Turmas' : t('trilha'))}
                className="bg-tiale-azul/10 text-tiale-azul p-2 rounded-full hover:bg-tiale-azul hover:text-white transition-colors"
              >
                <Volume2 size={24} />
              </button>
            </div>

            {/* Grid de Trilhas */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

              {/* Card de Produção Textual */}
              <div 
                onClick={() => router.push('/redacao')} 
                className="group bg-red-500 rounded-[2rem] p-6 border-b-[8px] border-red-700 cursor-pointer active:border-b-0 active:translate-y-[8px] transition-all relative overflow-hidden flex flex-col justify-between min-h-[220px] text-white"
              >
                <div className="absolute -right-4 -top-4 opacity-10">
                  <FileEdit size={120} />
                </div>
                <div>
                  <h3 className="text-2xl font-black mb-1">Produção Textual</h3>
                  <p className="text-white/80 font-bold">Pratique sua escrita!</p>
                </div>
                <div className="mt-8 flex justify-end relative z-10">
                  <button className="bg-white text-red-500 hover:bg-gray-50 font-black px-6 py-3 rounded-2xl border-b-4 border-gray-200 uppercase tracking-wide text-sm active:border-b-0 active:translate-y-[4px] transition-all">
                    Escrever Agora
                  </button>
                </div>
              </div>
              
              {/* LOOP DAS MATÉRIAS DO BANCO */}
              {materias.map((materia) => (
                <div 
                  key={materia.id}
                  onClick={() => router.push(`/materia/${materia.id}`)} 
                  className="group bg-white rounded-[2rem] p-6 border-2 border-gray-100 border-b-[8px] border-b-gray-200 hover:border-tiale-azul hover:border-b-tiale-azulescuro cursor-pointer active:border-b-2 active:translate-y-[6px] transition-all relative overflow-hidden flex flex-col justify-between min-h-[220px]"
                >
                  <div className="absolute -right-4 -top-4 opacity-5 group-hover:opacity-10 transition-opacity">
                    <BookOpen size={120} />
                  </div>
                  <div>
                    <h3 className="text-2xl font-black text-gray-800 mb-1">{materia.nome}</h3>
                    <p className="text-gray-500 font-bold">
                      {materia.modulos?.length || 0} Módulos disponíveis
                    </p>
                  </div>
                  <div className="mt-8">
                    <div className="flex justify-between text-sm font-black text-tiale-azul mb-2">
                      <span>Progresso</span>
                      <span>0%</span>
                    </div>
                    <div className="w-full bg-gray-100 rounded-full h-5 border-2 border-gray-200 overflow-hidden">
                      <div className="bg-tiale-azul h-full rounded-full w-[0%] relative">
                        <div className="absolute top-1 left-2 right-2 h-1.5 bg-white/30 rounded-full"></div>
                      </div>
                    </div>
                  </div>
                </div>
              ))}

              {/* 🔥 Card do Simulado (AGORA CLICÁVEL) */}
              <div 
                onClick={() => router.push('/simulado')}
                className="group bg-tiale-rosa rounded-[2rem] p-6 border-b-[8px] border-tiale-rosaescuro cursor-pointer active:border-b-0 active:translate-y-[8px] transition-all relative overflow-hidden flex flex-col justify-between min-h-[220px] text-white"
              >
                <div className="absolute -right-4 -top-4 opacity-10">
                  <Gamepad2 size={120} />
                </div>
                <div>
                  <h3 className="text-2xl font-black mb-1">Simulado Oficial</h3>
                  <p className="text-white/80 font-bold">Prepare-se para detonar na prova!</p>
                </div>
                <div className="mt-8 flex justify-end relative z-10">
                  <button className="bg-white text-tiale-rosa hover:bg-gray-50 font-black px-6 py-3 rounded-2xl border-b-4 border-gray-200 uppercase tracking-wide text-sm active:border-b-0 active:translate-y-[4px] transition-all">
                    Entrar na Arena
                  </button>
                </div>
              </div>

            </div>
          </div>

          {/* COLUNA DIREITA: Widgets */}
          <div className="w-full xl:w-80 space-y-6">
            
            <div className="bg-white rounded-[2rem] p-6 border-2 border-gray-100 border-b-[6px] border-b-gray-200">
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                  <Sparkles className="text-tiale-amarelo" size={28} />
                  <h3 className="text-xl font-black text-gray-800">{t('missoes')}</h3>
                </div>
              </div>
              
              {/* 🔥 MISSÕES DINÂMICAS */}
              <div className="space-y-5">
                {missoes.map((missao) => {
                  const completada = missao.progresso >= missao.total;
                  const porcentagem = Math.min((missao.progresso / missao.total) * 100, 100);

                  return (
                    <div key={missao.id} className="flex items-center gap-4 group">
                      {/* Ícone da Missão */}
                      <div className={`w-12 h-12 rounded-full border-4 flex items-center justify-center flex-shrink-0 transition-all ${missao.resgatada ? 'border-gray-200 bg-gray-50' : completada ? 'border-tiale-amarelo bg-tiale-amarelo/10 animate-bounce' : 'border-gray-200 bg-gray-50'}`}>
                        {missao.resgatada ? <CheckCircle size={20} className="text-gray-400" /> : <Target size={20} className={completada ? 'text-tiale-amarelo' : 'text-gray-400'} />}
                      </div>
                      
                      {/* Textos e Barra de Progresso */}
                      <div className="flex-1">
                        <p className={`font-bold text-sm ${missao.resgatada ? 'text-gray-400 line-through' : 'text-gray-700'}`}>
                          {missao.titulo}
                        </p>
                        <div className="w-full bg-gray-100 rounded-full h-3 mt-1 overflow-hidden relative">
                          <div 
                            className={`h-full rounded-full transition-all duration-1000 ${missao.resgatada ? 'bg-gray-300' : 'bg-tiale-amarelo'}`} 
                            style={{ width: `${porcentagem}%` }}
                          ></div>
                        </div>
                      </div>
                      
                      {/* Botão de Ação ou Contador */}
                      {missao.resgatada ? (
                        <div className="w-8 flex justify-center"><Check className="text-gray-300" strokeWidth={3} /></div>
                      ) : completada ? (
                        <button 
                          onClick={() => resgatarMissao(missao)}
                          className="text-tiale-azul font-black text-sm uppercase hover:scale-110 active:scale-95 transition-all bg-tiale-azul/10 px-3 py-1.5 rounded-xl border border-tiale-azul/20"
                        >
                          {t('resgatar')}
                        </button>
                      ) : (
                        <span className="text-gray-400 font-black text-sm w-8 text-right">
                          {missao.progresso}/{missao.total}
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

          </div>
          
        </div>
      </main>

    </div>
  );
}