'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useLanguage } from '../../contexts/LanguageContext';
import api from '../../services/api';
import { 
  Home, Trophy, Store, User, Flame, Zap, Shield, 
  Star, Settings, Medal, Volume2, Loader2, BookOpen, AlertTriangle
} from 'lucide-react';

export default function Perfil() {
  const router = useRouter();
  
  // Puxamos nosso cérebro de tradução e o narrador!
  const { t, narrar } = useLanguage();

  // Estados reais baseados no banco de dados
  const [usuario, setUsuario] = useState(null);
  const [carregando, setCarregando] = useState(true);

  useEffect(() => {
    const carregarPerfil = async () => {
      try {
        const resp = await api.get('/usuarios/me');
        setUsuario(resp.data);
      } catch (error) {
        console.error("Erro ao carregar perfil:", error);
        router.push('/login');
      } finally {
        setCarregando(false);
      }
    };

    carregarPerfil();
  }, []);

  // Função para pegar a inicial do nome pro Avatar
  const getIniciais = (nome) => {
    if (!nome) return '??';
    const partes = nome.trim().split(' ');
    if (partes.length > 1) return (partes[0][0] + partes[1][0]).toUpperCase();
    return partes[0].substring(0, 2).toUpperCase();
  };

  const handleLogout = () => {
    if (window.confirm('Tem certeza que deseja sair?')) {
      // Como o token agora vive no Cookie seguro, nós só limpamos os dados da tela
      localStorage.removeItem('usuario');
      // E mandamos pro login (lá o backend vai barrar se o cookie expirar)
      router.push('/login');
    }
  };

  // 🔥 NOVO: Ação de Deleção LGPD (Direito ao Esquecimento)
  const handleExcluirConta = async () => {
    const confirmacao1 = window.confirm('🚨 ATENÇÃO! Você tem certeza absoluta?');
    if (confirmacao1) {
      const confirmacao2 = window.confirm('Essa ação vai apagar TODO o seu progresso, cristais e histórico para sempre. NÃO TEM VOLTA. Deseja mesmo excluir?');
      
      if (confirmacao2) {
        try {
          setCarregando(true);
          // Chama a nossa rota blindada do backend que apaga tudo em cascata
          await api.delete('/usuarios/me');
          
          // Limpa o navegador e expulsa o usuário
          localStorage.removeItem('usuario');
          router.push('/login');
        } catch (error) {
          alert('Erro ao excluir conta. Tente novamente mais tarde.');
          setCarregando(false);
        }
      }
    }
  };

  if (carregando) {
    return (
      <div className="min-h-screen bg-tiale-fundo flex items-center justify-center">
        <Loader2 className="w-16 h-16 text-tiale-azul animate-spin" />
      </div>
    );
  }

  // Define o nível baseado no XP (exemplo: a cada 500 XP = 1 Nível)
  const nivelUsuario = Math.floor((usuario?.xp || 0) / 500) + 1;
  const xpParaProximoNivel = nivelUsuario * 500;
  const porcentagemXp = ((usuario?.xp || 0) % 500) / 500 * 100;

  return (
    <div className="min-h-screen bg-tiale-fundo flex flex-col md:flex-row font-sans pb-20 md:pb-0">
      
      {/* SIDEBAR TRADUZIDA (DESKTOP) */}
      <aside className="hidden md:flex flex-col w-64 fixed h-full border-r-2 border-gray-200 bg-white pt-32 px-4 z-40">
        <nav className="flex flex-col gap-2 w-full">
          <button onClick={() => router.push('/dashboard')} className="flex items-center gap-4 p-4 rounded-2xl text-gray-500 hover:bg-gray-100 font-bold transition-all hover:text-gray-700">
            <Home size={28} />
            <span className="text-xl">{t('aprender')}</span>
          </button>
          <button onClick={() => router.push('/ranking')} className="flex items-center gap-4 p-4 rounded-2xl text-gray-500 hover:bg-gray-100 font-bold transition-all hover:text-gray-700">
            <Trophy size={28} />
            <span className="text-xl">{t('ranking')}</span>
          </button>
          
          <button onClick={() => router.push('/loja')} className="flex items-center gap-4 p-4 rounded-2xl text-gray-500 hover:bg-gray-100 font-bold transition-all hover:text-gray-700">
            <Store size={28} />
            <span className="text-xl">{t('loja')}</span>
          </button>

          {/* Botão Ativo */}
          <button className="flex items-center gap-4 p-4 rounded-2xl bg-tiale-azul/10 text-tiale-azul border-2 border-tiale-azul/20 font-black transition-all mt-auto mb-4">
            <User size={28} />
            <span className="text-xl">{t('perfil')}</span>
          </button>
        </nav>
      </aside>

      {/* NAVBAR TRADUZIDA (MOBILE) */}
      <nav className="md:hidden fixed bottom-0 w-full bg-white border-t-2 border-gray-200 flex justify-around p-4 z-50 rounded-t-3xl shadow-[0_-10px_20px_rgba(0,0,0,0.05)]">
        <button onClick={() => router.push('/dashboard')} className="text-gray-400 hover:text-gray-600 flex flex-col items-center gap-1"><Home size={28} /></button>
        <button onClick={() => router.push('/ranking')} className="text-gray-400 hover:text-gray-600 flex flex-col items-center gap-1"><Trophy size={28} /></button>
        <button onClick={() => router.push('/loja')} className="text-gray-400 hover:text-gray-600 flex flex-col items-center gap-1"><Store size={28} /></button>
        <button className="text-tiale-azul flex flex-col items-center gap-1"><User size={28} /></button>
      </nav>

      {/* CONTEÚDO PRINCIPAL */}
      <main className="flex-1 md:ml-64 p-6 pt-28 md:pt-10">
        <div className="max-w-4xl mx-auto space-y-8 animate-fade-in">
          
          {/* CABEÇALHO DO PERFIL */}
          <header className="bg-white rounded-[2rem] p-8 border-2 border-gray-100 border-b-[6px] border-b-gray-200 flex flex-col md:flex-row items-center gap-8 relative overflow-hidden">
            
            <button onClick={handleLogout} title="Sair da Conta" className="absolute top-6 right-6 text-gray-400 hover:text-red-500 transition-colors bg-gray-100 hover:bg-red-50 p-2 rounded-full">
              <Settings size={28} />
            </button>

            {/* ÁREA DO AVATAR */}
            <div className="relative z-10">
              <div className="w-32 h-32 bg-gradient-to-tr from-tiale-azul to-blue-300 rounded-full border-4 border-white shadow-lg flex items-center justify-center overflow-hidden relative text-white font-black text-5xl">
                {getIniciais(usuario?.nome)}
              </div>

              {/* Badge de Nível Flutuante */}
              <div className="absolute -bottom-2 -right-2 bg-tiale-amarelo text-tiale-amareloescuro font-black text-sm px-3 py-1 rounded-full border-2 border-white pointer-events-none shadow-sm">
                Nvl {nivelUsuario}
              </div>
            </div>

            {/* Informações do Usuário */}
            <div className="text-center md:text-left z-10 flex-1 w-full">
              <div className="flex flex-col md:flex-row md:items-center gap-3">
                <h1 className="text-4xl font-black text-gray-800">{usuario?.nome}</h1>
                {/* Botão Narrador */}
                <button 
                  onClick={() => narrar(`${usuario?.nome}. ${usuario?.papel === 'ALUNO' ? t('estudante') : 'Professor'}`)}
                  className="bg-gray-100 text-gray-500 p-2 rounded-full hover:bg-gray-200 hover:text-tiale-azul transition-colors mx-auto md:mx-0"
                  title={t('narrarTexto')}
                >
                  <Volume2 size={24} />
                </button>
              </div>
              
              <p className="text-gray-500 font-bold text-lg mb-4">
                {usuario?.papel === 'ALUNO' ? t('estudante') : 'Professor / Admin'} • {t('entrouEm')} {new Date(usuario?.criado_em).getFullYear()}
              </p>
              
              {/* Barra de Progresso do Nível */}
              <div className="w-full max-w-md mx-auto md:mx-0">
                <div className="flex justify-between text-xs font-bold text-gray-400 mb-1">
                  <span>XP Atual: {usuario?.xp}</span>
                  <span>Próx Nível: {xpParaProximoNivel}</span>
                </div>
                <div className="w-full bg-gray-100 rounded-full h-4 border-2 border-gray-200 overflow-hidden">
                  <div className="bg-tiale-azul h-full rounded-full transition-all duration-1000" style={{ width: `${porcentagemXp}%` }}></div>
                </div>
              </div>
            </div>
          </header>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            
            {/* ESTATÍSTICAS REAIS DO BANCO */}
            <section>
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-2xl font-black text-gray-800 flex items-center gap-2">
                  <Star className="text-tiale-amarelo" size={28} /> {t('estatisticas')}
                </h2>
              </div>

              <div className="grid grid-cols-2 gap-4">
                {/* Card Ofensiva */}
                <div className="bg-white p-6 rounded-3xl border-2 border-gray-100 border-b-[6px] border-b-gray-200 flex flex-col items-center text-center">
                  <Flame size={36} className="text-orange-500 fill-orange-500 mb-2 drop-shadow-sm" />
                  <p className="text-3xl font-black text-gray-800">{usuario?.ofensiva || 0}</p>
                  <p className="text-gray-500 font-bold text-sm uppercase tracking-wider mt-1">{t('diasSeguidos')}</p>
                </div>

                {/* Card XP Total */}
                <div className="bg-white p-6 rounded-3xl border-2 border-gray-100 border-b-[6px] border-b-gray-200 flex flex-col items-center text-center">
                  <Zap size={36} className="text-tiale-amarelo fill-tiale-amarelo mb-2 drop-shadow-sm" />
                  <p className="text-3xl font-black text-gray-800">{usuario?.xp || 0}</p>
                  <p className="text-gray-500 font-bold text-sm uppercase tracking-wider mt-1">{t('xpTotal')}</p>
                </div>

                {/* Card Gemas */}
                <div className="bg-white p-6 rounded-3xl border-2 border-gray-100 border-b-[6px] border-b-gray-200 flex flex-col items-center text-center">
                  <BookOpen size={36} className="text-indigo-400 fill-indigo-200 mb-2 drop-shadow-sm" />
                  <p className="text-3xl font-black text-gray-800">{usuario?.cristais || 0}</p>
                  <p className="text-gray-500 font-bold text-sm uppercase tracking-wider mt-1">Cristais</p>
                </div>

                {/* Card Pódios (Estético por enquanto) */}
                <div className="bg-white p-6 rounded-3xl border-2 border-gray-100 border-b-[6px] border-b-gray-200 flex flex-col items-center text-center">
                  <Medal size={36} className="text-tiale-rosa mb-2 drop-shadow-sm" />
                  <p className="text-3xl font-black text-gray-800">1</p>
                  <p className="text-gray-500 font-bold text-sm uppercase tracking-wider mt-1">{t('vezesTop3')}</p>
                </div>
              </div>
            </section>

            {/* CONQUISTAS (MEDALHAS) */}
            <section>
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-2xl font-black text-gray-800 flex items-center gap-2">
                  <Trophy className="text-tiale-amarelo" size={28} /> {t('conquistas')}
                </h2>
              </div>

              <div className="bg-white p-6 rounded-[2rem] border-2 border-gray-100 shadow-sm space-y-6">
                
                {/* Conquista 1 */}
                <div 
                  onClick={() => narrar(`${t('fogoAmigo')}. ${t('descFogo')}`)}
                  className={`flex items-center gap-4 cursor-pointer p-2 rounded-xl transition-colors ${usuario?.ofensiva > 0 ? 'hover:bg-gray-50' : 'opacity-50 grayscale'}`}
                >
                  <div className="w-20 h-20 bg-tiale-amarelo rounded-full border-b-[6px] border-tiale-amareloescuro flex items-center justify-center flex-shrink-0">
                    <Flame size={36} className="text-white fill-white" />
                  </div>
                  <div className="flex-1">
                    <h3 className="font-black text-lg text-gray-800">{t('fogoAmigo')}</h3>
                    <p className="text-gray-500 text-sm font-bold mb-2">{t('descFogo')}</p>
                    {usuario?.ofensiva > 0 && (
                      <div className="w-full bg-gray-100 rounded-full h-3">
                        <div className="bg-tiale-amarelo h-full rounded-full w-full"></div>
                      </div>
                    )}
                  </div>
                </div>

                {/* Conquista 2 */}
                <div 
                  onClick={() => narrar(`${t('cacadorXp')}. ${t('descCacador')}`)}
                  className="flex items-center gap-4 cursor-pointer hover:bg-gray-50 p-2 rounded-xl transition-colors"
                >
                  <div className="w-20 h-20 bg-tiale-azul rounded-full border-b-[6px] border-tiale-azulescuro flex items-center justify-center flex-shrink-0">
                    <Zap size={36} className="text-white fill-white" />
                  </div>
                  <div className="flex-1">
                    <h3 className="font-black text-lg text-gray-800">{t('cacadorXp')}</h3>
                    <p className="text-gray-500 text-sm font-bold mb-2">{t('descCacador')}</p>
                    <div className="w-full bg-gray-100 rounded-full h-3">
                      <div className="bg-tiale-azul h-full rounded-full transition-all" style={{ width: `${Math.min(((usuario?.xp || 0) / 5000) * 100, 100)}%` }}></div>
                    </div>
                    <p className="text-right text-xs font-bold text-gray-400 mt-1">{usuario?.xp || 0} / 5000</p>
                  </div>
                </div>

                {/* Conquista 3 */}
                <div className="flex items-center gap-4 opacity-50 grayscale p-2">
                  <div className="w-20 h-20 bg-gray-200 rounded-full border-b-[6px] border-gray-300 flex items-center justify-center flex-shrink-0">
                    <Shield size={36} className="text-gray-400" />
                  </div>
                  <div className="flex-1">
                    <h3 className="font-black text-lg text-gray-800">{t('lendaViva')}</h3>
                    <p className="text-gray-500 text-sm font-bold mb-2">{t('descLenda')}</p>
                    <div className="w-full bg-gray-200 rounded-full h-3"></div>
                  </div>
                </div>

              </div>
            </section>
          </div>

          {/* 🔥 ZONA DE PERIGO (LGPD - Exclusão de Conta) */}
          <section className="mt-12 mb-8">
            <div className="bg-red-50 border-2 border-red-200 rounded-[2rem] p-6 flex flex-col sm:flex-row items-center justify-between gap-6">
              <div className="flex items-center gap-4 text-center sm:text-left">
                <div className="bg-red-100 p-3 rounded-full flex-shrink-0 mx-auto sm:mx-0">
                  <AlertTriangle className="text-red-500" size={32} />
                </div>
                <div>
                  <h3 className="font-black text-xl text-red-700">Zona de Perigo</h3>
                  <p className="text-red-600 font-bold text-sm">Ao excluir sua conta, você perderá todo o seu progresso permanentemente.</p>
                </div>
              </div>
              <button 
                onClick={handleExcluirConta}
                className="w-full sm:w-auto px-6 py-3 bg-white text-red-600 font-black border-2 border-red-200 border-b-4 active:border-b-2 active:translate-y-[2px] hover:bg-red-50 rounded-xl transition-all whitespace-nowrap"
              >
                Excluir Minha Conta
              </button>
            </div>
          </section>

        </div>
      </main>

    </div>
  );
}