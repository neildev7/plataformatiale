'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import api from '../../services/api';
import { useLanguage } from '../../contexts/LanguageContext';
import { 
  Home, Trophy, Store, User, Crown, Flame, 
  Medal, Volume2, Loader2, Sparkles
} from 'lucide-react';

export default function Ranking() {
  const router = useRouter();
  const { t, narrar } = useLanguage();

  const [usuarioAtual, setUsuarioAtual] = useState(null);
  const [rankingDados, setRankingDados] = useState([]);
  const [turmaNome, setTurmaNome] = useState('');
  const [carregando, setCarregando] = useState(true);

  useEffect(() => {
    const carregarRanking = async () => {
      try {
        // Pega quem é o usuário logado para poder destacá-lo na lista
        const respUser = await api.get('/usuarios/me');
        setUsuarioAtual(respUser.data);

        // Puxa o ranking real do backend da turma desse aluno
        const respRanking = await api.get('/ranking/minha-turma');
        setRankingDados(respRanking.data.ranking || []);
        setTurmaNome(respRanking.data.turmaNome || 'Turma não atribuída');
      } catch (error) {
        console.error("Erro ao carregar o ranking", error);
      } finally {
        setCarregando(false);
      }
    };

    carregarRanking();
  }, []);

  // Função para pegar a inicial do nome pro Avatar
  const getIniciais = (nome) => {
    if (!nome) return '??';
    const partes = nome.trim().split(' ');
    if (partes.length > 1) return (partes[0][0] + partes[1][0]).toUpperCase();
    return partes[0].substring(0, 2).toUpperCase();
  };

  if (carregando) {
    return (
      <div className="min-h-screen bg-tiale-fundo flex items-center justify-center">
        <Loader2 className="w-16 h-16 text-tiale-amarelo animate-spin" />
      </div>
    );
  }

  // Separa o pódio do resto da galera
  const primeiro = rankingDados[0];
  const segundo = rankingDados[1];
  const terceiro = rankingDados[2];
  const demais = rankingDados.slice(3);

  return (
    <div className="min-h-screen bg-tiale-fundo flex flex-col md:flex-row font-sans pb-20 md:pb-0">
      
      {/* SIDEBAR TRADUZIDA (DESKTOP) */}
      <aside className="hidden md:flex flex-col w-64 fixed h-full border-r-2 border-gray-200 bg-white pt-32 px-4 z-40">
        <nav className="flex flex-col gap-2 w-full">
          <button onClick={() => router.push('/dashboard')} className="flex items-center gap-4 p-4 rounded-2xl text-gray-500 hover:bg-gray-100 font-bold transition-all hover:text-gray-700">
            <Home size={28} />
            <span className="text-xl">{t('aprender')}</span>
          </button>
          
          {/* Botão Ativo - Amarelo */}
          <button className="flex items-center gap-4 p-4 rounded-2xl bg-tiale-amarelo/10 text-tiale-amareloescuro border-2 border-tiale-amarelo/20 font-black transition-all">
            <Trophy size={28} />
            <span className="text-xl">{t('ranking')}</span>
          </button>
          <button onClick={() => router.push('/perfil')} className="flex items-center gap-4 p-4 rounded-2xl text-gray-500 hover:bg-gray-100 font-bold transition-all hover:text-gray-700">
            <User size={28} />
            <span className="text-xl">{t('perfil')}</span>
          </button>
        </nav>
      </aside>

      {/* NAVBAR TRADUZIDA (MOBILE) */}
      <nav className="md:hidden fixed bottom-0 w-full bg-white border-t-2 border-gray-200 flex justify-around p-4 z-50 rounded-t-3xl shadow-[0_-10px_20px_rgba(0,0,0,0.05)]">
        <button onClick={() => router.push('/dashboard')} className="text-gray-400 hover:text-gray-600 flex flex-col items-center gap-1"><Home size={28} /></button>
        <button className="text-tiale-amareloescuro flex flex-col items-center gap-1"><Trophy size={28} /></button>
        <button onClick={() => router.push('/loja')} className="text-gray-400 hover:text-gray-600 flex flex-col items-center gap-1"><Store size={28} /></button>
        <button onClick={() => router.push('/perfil')} className="text-gray-400 hover:text-gray-600 flex flex-col items-center gap-1"><User size={28} /></button>
      </nav>

      {/* CONTEÚDO PRINCIPAL */}
      <main className="flex-1 md:ml-64 p-6 pt-28 md:pt-10">
        <div className="max-w-3xl mx-auto animate-fade-in">
          
          {/* TÍTULO COM NARRADOR */}
          <div className="text-center mb-12 relative flex flex-col items-center justify-center">
            <div className="flex items-center gap-4">
              <h1 className="text-4xl font-black text-gray-800 uppercase tracking-wide drop-shadow-sm">
                Liga: {turmaNome}
              </h1>
              <button 
                onClick={() => narrar(`${t('ligaOuro')}. ${t('descRanking')}`)}
                className="bg-gray-100 text-gray-500 p-3 rounded-full hover:bg-gray-200 hover:text-tiale-amareloescuro transition-colors shadow-sm"
                title={t('narrarTexto')}
              >
                <Volume2 size={24} />
              </button>
            </div>
            <p className="text-gray-500 font-bold text-lg mt-2">
              {t('descRanking')}
            </p>
          </div>

          {rankingDados.length === 0 ? (
            <div className="bg-white rounded-[2rem] border-2 border-gray-100 p-12 text-center shadow-sm">
              <Sparkles size={64} className="mx-auto text-gray-300 mb-4" />
              <h2 className="text-2xl font-black text-gray-500">Nenhum aluno classificado ainda!</h2>
              <p className="text-gray-400 font-bold mt-2">Seja o primeiro a fazer exercícios e dominar o pódio da sua turma.</p>
            </div>
          ) : (
            <>
              {/* PÓDIO 3D DOS TOP 3 */}
              <div className="flex justify-center items-end h-64 mb-12 gap-2 md:gap-4 px-2">
                
                {/* 2º LUGAR (Prata) */}
                {segundo && (
                  <div className={`flex flex-col items-center w-1/3 max-w-[120px] transition-transform ${usuarioAtual?.id === segundo.id ? 'scale-105 drop-shadow-xl z-20' : ''}`}>
                    <div className={`mb-2 relative p-1 rounded-full border-[3px] shadow-sm ${usuarioAtual?.id === segundo.id ? 'border-tiale-azul bg-tiale-azul/10' : 'border-gray-300 bg-gray-100'}`}>
                      <div className="w-14 h-14 rounded-full flex items-center justify-center font-black text-xl bg-white text-gray-600">
                        {getIniciais(segundo.nome)}
                      </div>
                      <div className="absolute -top-4 -right-3 bg-gray-300 text-gray-700 text-xs font-black px-2 py-1 rounded-full border-2 border-white shadow-sm">2º</div>
                    </div>
                    <p className="font-bold text-gray-700 text-sm truncate w-full text-center px-1">{segundo.nome.split(' ')[0]}</p>
                    <p className="font-black text-gray-500 text-sm mb-2">{segundo.xp} XP</p>
                    <div className="w-full h-32 bg-gradient-to-b from-gray-200 to-gray-300 rounded-t-2xl border-t-[6px] border-gray-400 shadow-inner flex justify-center pt-4 text-gray-500">
                      <Medal size={32} />
                    </div>
                  </div>
                )}

                {/* 1º LUGAR (Ouro) */}
                {primeiro && (
                  <div className={`flex flex-col items-center w-1/3 max-w-[140px] z-10 transition-transform ${usuarioAtual?.id === primeiro.id ? 'scale-110 drop-shadow-2xl z-30' : ''}`}>
                    <div className={`mb-2 relative animate-bounce p-1 rounded-full border-[4px] shadow-md ${usuarioAtual?.id === primeiro.id ? 'border-tiale-azul bg-tiale-azul/10' : 'border-tiale-amarelo bg-white'}`}>
                      <div className="w-16 h-16 rounded-full flex items-center justify-center font-black text-2xl bg-tiale-amarelo/10 text-tiale-amareloescuro">
                        {getIniciais(primeiro.nome)}
                      </div>
                      <div className="absolute -top-6 -right-3 text-tiale-amarelo drop-shadow-md">
                        <Crown size={40} className="fill-tiale-amarelo" />
                      </div>
                    </div>
                    <p className="font-black text-gray-800 text-base truncate w-full text-center px-1">{primeiro.nome.split(' ')[0]}</p>
                    <p className="font-black text-tiale-amareloescuro text-base mb-2">{primeiro.xp} XP</p>
                    <div className="w-full h-40 bg-gradient-to-b from-tiale-amarelo to-tiale-amareloescuro rounded-t-2xl border-t-[8px] border-yellow-500 shadow-xl flex justify-center pt-4 text-white">
                      <span className="text-4xl font-black drop-shadow-md">1</span>
                    </div>
                  </div>
                )}

                {/* 3º LUGAR (Bronze) */}
                {terceiro && (
                  <div className={`flex flex-col items-center w-1/3 max-w-[120px] transition-transform ${usuarioAtual?.id === terceiro.id ? 'scale-105 drop-shadow-xl z-20' : ''}`}>
                    <div className={`mb-2 relative p-1 rounded-full border-[3px] shadow-sm ${usuarioAtual?.id === terceiro.id ? 'border-tiale-azul bg-tiale-azul/10' : 'border-orange-300 bg-orange-50'}`}>
                      <div className="w-14 h-14 rounded-full flex items-center justify-center font-black text-xl bg-white text-orange-600">
                        {getIniciais(terceiro.nome)}
                      </div>
                      <div className="absolute -top-4 -right-3 bg-orange-300 text-orange-800 text-xs font-black px-2 py-1 rounded-full border-2 border-white shadow-sm">3º</div>
                    </div>
                    <p className="font-bold text-gray-700 text-sm truncate w-full text-center px-1">{terceiro.nome.split(' ')[0]}</p>
                    <p className="font-black text-orange-600 text-sm mb-2">{terceiro.xp} XP</p>
                    <div className="w-full h-24 bg-gradient-to-b from-orange-200 to-orange-300 rounded-t-2xl border-t-[6px] border-orange-400 shadow-inner flex justify-center pt-4 text-orange-600">
                      <Medal size={32} />
                    </div>
                  </div>
                )}
              </div>

              {/* LISTA DOS DEMAIS COLOCADOS (4º em diante) */}
              {demais.length > 0 && (
                <div className="bg-white rounded-[2rem] border-2 border-gray-100 shadow-sm overflow-hidden p-2">
                  {demais.map((aluno, index) => {
                    const isEu = usuarioAtual?.id === aluno.id;
                    
                    return (
                      <div 
                        key={aluno.id} 
                        className={`flex items-center justify-between p-4 rounded-2xl transition-all mb-1 ${isEu ? 'bg-tiale-azul/10 border-2 border-tiale-azul/20 scale-[1.02] shadow-sm' : 'hover:bg-gray-50 border-2 border-transparent'}`}
                      >
                        <div className="flex items-center gap-4">
                          <span className={`font-black w-6 text-right ${isEu ? 'text-tiale-azul' : 'text-gray-400'}`}>
                            {index + 4}
                          </span>
                          <div className={`rounded-full w-12 h-12 flex items-center justify-center font-black border-2 ${isEu ? 'bg-white text-tiale-azul border-tiale-azul' : 'bg-gray-100 text-gray-500 border-gray-200'}`}>
                            {getIniciais(aluno.nome)}
                          </div>
                          <div>
                            <p className={`font-bold text-lg flex items-center gap-2 ${isEu ? 'text-tiale-azul' : 'text-gray-800'}`}>
                              {aluno.nome} 
                              {isEu && <span className="bg-tiale-azul text-white text-[10px] uppercase px-2 py-0.5 rounded-full">Você</span>}
                            </p>
                            {aluno.ofensiva > 0 && (
                              <span className="flex items-center gap-1 text-orange-500 text-sm font-bold">
                                <Flame size={14} className="fill-orange-500" /> {aluno.ofensiva} {t('dias')}
                              </span>
                            )}
                          </div>
                        </div>
                        <div className={`font-black ${isEu ? 'text-tiale-azulescuro' : 'text-gray-500'}`}>
                          {aluno.xp} XP
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </>
          )}

        </div>
      </main>
    </div>
  );
}