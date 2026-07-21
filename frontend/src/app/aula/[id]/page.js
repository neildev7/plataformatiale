'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import api from '../../../services/api';
import { ArrowLeft, PlayCircle, Loader2, CheckCircle, FileText, Sparkles, BookOpen, Zap, Gem } from 'lucide-react';
import { useLanguage } from '../../../contexts/LanguageContext';

export default function PaginaAula() {
  const { id } = useParams();
  const router = useRouter();
  
  const [aula, setAula] = useState(null);
  const [carregando, setCarregando] = useState(true);
  
  // Estados para a gamificação
  const [marcandoConcluido, setMarcandoConcluido] = useState(false);
  const [telaCelebracao, setTelaCelebracao] = useState(false);
  const [recompensas, setRecompensas] = useState({ xp: 0, cristais: 0 });
  
  const { narrar } = useLanguage();

  useEffect(() => {
    const buscarAula = async () => {
      try {
        const resp = await api.get(`/aulas/${id}`);
        setAula(resp.data);
      } catch (error) {
        console.error('Erro ao buscar aula:', error);
      } finally {
        setCarregando(false);
      }
    };
    buscarAula();
  }, [id]);

  const obterLinkEmbed = (url) => {
    if (!url) return null;
    const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/;
    const match = url.match(regExp);
    return (match && match[2].length === 11) ? `https://www.youtube.com/embed/${match[2]}` : null;
  };

  const finalizarAula = async () => {
    setMarcandoConcluido(true);
    try {
      const resp = await api.post(`/aulas/${id}/concluir`);
      
      const userStorage = JSON.parse(localStorage.getItem('usuario'));
      if (userStorage) {
        userStorage.xp = resp.data.usuario.xp;
        userStorage.cristais = resp.data.usuario.cristais;
        localStorage.setItem('usuario', JSON.stringify(userStorage));
      }

      setRecompensas(resp.data.recompensas);
      setTelaCelebracao(true); 
      narrar('Parabéns! Aula concluída.');
      
    } catch (error) {
      console.error('Erro ao concluir aula:', error);
      alert('Não foi possível registrar a conclusão.');
    } finally {
      setMarcandoConcluido(false);
    }
  };

  if (carregando) return <div className="min-h-screen bg-tiale-fundo flex items-center justify-center"><Loader2 className="w-16 h-16 text-tiale-azul animate-spin" /></div>;
  if (!aula) return <div className="min-h-screen bg-tiale-fundo flex items-center justify-center"><h1 className="text-2xl font-black text-gray-500">Aula não encontrada.</h1></div>;

  const videoEmbedUrl = obterLinkEmbed(aula.video_url);

  return (
    <div className="min-h-screen bg-tiale-fundo font-sans pb-24 relative">
      
      {/* OVERLAY DE CELEBRAÇÃO */}
      {telaCelebracao && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-tiale-fundo/90 backdrop-blur-sm animate-fade-in px-4">
          <div className="bg-white p-10 md:p-16 rounded-[3rem] shadow-2xl border-b-[12px] border-b-gray-200 text-center max-w-lg w-full transform scale-100 animate-bounce-slight relative overflow-hidden">
            
            <div className="absolute top-[-20%] left-[-20%] w-64 h-64 bg-tiale-amarelo/20 rounded-full blur-3xl"></div>
            <div className="absolute bottom-[-20%] right-[-20%] w-64 h-64 bg-tiale-azul/20 rounded-full blur-3xl"></div>

            <div className="relative z-10">
              <div className="w-32 h-32 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-6 border-8 border-white shadow-lg">
                <CheckCircle size={64} className="text-emerald-500" />
              </div>
              
              <h2 className="text-4xl font-black text-gray-800 mb-2 tracking-tight">Aula Concluída!</h2>
              <p className="text-gray-500 font-bold text-lg mb-10">Você deu mais um passo na sua jornada.</p>

              <div className="flex justify-center gap-6 mb-10">
                <div className="bg-tiale-amarelo/10 border-2 border-tiale-amarelo/30 px-6 py-4 rounded-2xl flex flex-col items-center shadow-sm">
                  <Zap size={40} className="text-tiale-amareloescuro mb-2 fill-tiale-amarelo" />
                  <span className="text-3xl font-black text-tiale-amareloescuro">+{recompensas.xp}</span>
                  <span className="text-sm font-bold text-gray-500 uppercase">XP</span>
                </div>
                
                <div className="bg-indigo-50 border-2 border-indigo-100 px-6 py-4 rounded-2xl flex flex-col items-center shadow-sm">
                  <Gem size={40} className="text-indigo-500 mb-2 fill-indigo-300" />
                  <span className="text-3xl font-black text-indigo-600">+{recompensas.cristais}</span>
                  <span className="text-sm font-bold text-gray-500 uppercase">Cristais</span>
                </div>
              </div>

              <div className="space-y-4">
                {/* 🔥 CORRIGIDO: Rota no Singular para coincidir com sua pasta */}
                <button 
                  onClick={() => router.push(`/aula/${id}/exercicio`)}
                  className="w-full bg-tiale-rosa hover:bg-tiale-rosaescuro text-white font-black py-5 rounded-2xl text-xl border-b-4 border-tiale-rosaescuro active:border-b-0 active:translate-y-1 transition-all flex justify-center items-center gap-2 shadow-lg"
                >
                  <Sparkles size={24} /> Praticar Exercícios
                </button>
                <button 
                  onClick={() => router.back()}
                  className="w-full bg-gray-100 hover:bg-gray-200 text-gray-600 font-black py-4 rounded-2xl text-lg transition-all"
                >
                  Voltar para a Trilha
                </button>
              </div>
            </div>
          </div>
        </div>
      )}


      {/* TELA NORMAL DA AULA */}
      <header className="bg-white border-b-2 border-gray-200 sticky top-0 z-40 shadow-sm">
        <div className="max-w-6xl mx-auto px-4 md:px-8 h-20 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button onClick={() => router.back()} className="w-12 h-12 bg-gray-100 hover:bg-gray-200 text-gray-600 rounded-full flex items-center justify-center transition-colors">
              <ArrowLeft size={24} strokeWidth={2.5} />
            </button>
            <div>
              <p className="text-tiale-azul font-black text-xs uppercase tracking-widest bg-tiale-azul/10 px-3 py-1 rounded-full inline-block mb-1">Sala de Aula</p>
              <h1 className="text-xl md:text-2xl font-black text-gray-800 line-clamp-1">{aula.titulo}</h1>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto p-4 md:p-8 mt-4 grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        <div className="lg:col-span-2 space-y-8">
          <div className="w-full aspect-video bg-gray-900 rounded-[2rem] overflow-hidden border-4 border-white shadow-[0_10px_40px_-15px_rgba(0,0,0,0.15)] relative">
            {videoEmbedUrl ? (
              <iframe src={videoEmbedUrl} title="YouTube video" frameBorder="0" allowFullScreen className="w-full h-full"></iframe>
            ) : (
              <div className="flex flex-col items-center justify-center h-full text-gray-400 bg-gray-100">
                <PlayCircle size={80} className="mb-4 text-gray-300" />
                <p className="font-black text-xl text-gray-500">Vídeo indisponível</p>
              </div>
            )}
          </div>

          <div className="bg-white p-8 rounded-[2rem] border-2 border-gray-100 shadow-sm relative overflow-hidden group">
            <div className="absolute -right-6 -top-6 opacity-5 group-hover:opacity-10 transition-opacity"><BookOpen size={120} /></div>
            <div className="flex items-center gap-3 mb-6 relative z-10">
              <div className="bg-tiale-amarelo/20 p-3 rounded-2xl"><FileText className="text-tiale-amareloescuro" size={28} /></div>
              <h2 className="text-2xl font-black text-gray-800">Resumo da Aula</h2>
            </div>
            <p className="text-gray-600 whitespace-pre-wrap leading-relaxed font-medium text-lg relative z-10">
              {aula.descricao || 'Nenhum material de apoio adicionado.'}
            </p>
          </div>
        </div>

        <div className="space-y-6">
          <div className="bg-white p-8 rounded-[2rem] border-2 border-gray-100 shadow-sm text-center border-b-[8px] border-b-gray-200">
            <div className="w-24 h-24 bg-emerald-50 rounded-full flex items-center justify-center mx-auto mb-6 border-4 border-emerald-100">
              <CheckCircle size={48} className="text-emerald-500" />
            </div>
            <h3 className="text-2xl font-black text-gray-800 mb-2">Tudo Certo?</h3>
            <p className="text-gray-500 font-bold mb-8">Assista ao vídeo até o fim para garantir seu progresso.</p>
            <button 
              onClick={finalizarAula}
              disabled={marcandoConcluido}
              className="w-full bg-emerald-500 hover:bg-emerald-600 text-white font-black py-4 rounded-2xl text-xl border-b-4 border-emerald-700 active:border-b-0 active:translate-y-1 transition-all flex justify-center items-center gap-2 disabled:opacity-70"
            >
              {marcandoConcluido ? <Loader2 className="animate-spin" /> : <><CheckCircle size={24} /> Concluir Aula</>}
            </button>
          </div>

          <div className="bg-white p-8 rounded-[2rem] border-2 border-tiale-rosa/20 shadow-sm text-center border-b-[8px] border-b-tiale-rosa/30 relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-tiale-rosa via-purple-400 to-tiale-azul"></div>
            <div className="w-20 h-20 bg-tiale-rosa/10 rounded-full flex items-center justify-center mx-auto mb-4 mt-4">
              <Sparkles size={40} className="text-tiale-rosa" />
            </div>
            <h3 className="text-2xl font-black text-gray-800 mb-2">Hora de Praticar!</h3>
            <p className="text-gray-500 font-bold mb-8">Responda os exercícios e ganhe XP para subir no Ranking.</p>
            
            {/* 🔥 CORRIGIDO: Rota no Singular para coincidir com sua pasta */}
            <button 
              onClick={() => router.push(`/aula/${id}/exercicio`)}
              className="w-full bg-tiale-rosa hover:bg-tiale-rosaescuro text-white font-black py-4 rounded-2xl text-xl border-b-4 border-tiale-rosaescuro active:border-b-0 active:translate-y-1 transition-all shadow-[0_5px_15px_rgba(240,98,146,0.3)]"
            >
              Fazer Exercícios
            </button>
          </div>
        </div>

      </main>
    </div>
  );
}