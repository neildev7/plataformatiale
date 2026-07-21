'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter, useParams } from 'next/navigation';
import api from '../../../services/api'; 
import { ArrowLeft, Loader2, CheckCircle, X, ChevronRight, Trophy, AlertOctagon } from 'lucide-react';

export default function ExecutarSimulado() {
  const router = useRouter();
  const params = useParams();
  
  const [simulado, setSimulado] = useState(null);
  const [carregando, setCarregando] = useState(true);
  
  // Controle do Quiz
  const [indiceQuestao, setIndiceQuestao] = useState(0);
  const [respostas, setRespostas] = useState({}); 
  const [finalizado, setFinalizado] = useState(false);
  const [enviando, setEnviando] = useState(false);
  const [resultado, setResultado] = useState(null);

  // 🔥 CONTROLE ANTI-COLA (Fiscal de Prova)
  const [alertaFoco, setAlertaFoco] = useState(false);
  const [numInfracoes, setNumInfracoes] = useState(0);
  const infracoesRef = useRef(0); // Usamos useRef para não perder a contagem ao trocar de aba

  useEffect(() => {
    if (!params || !params.id) return;

    const carregarSimulado = async () => {
      try {
        const resp = await api.get(`/simulados/${params.id}`);
        setSimulado(resp.data);
      } catch (error) {
        console.error("Erro ao carregar simulado", error);
      } finally {
        setCarregando(false);
      }
    };
    carregarSimulado();
  }, [params]);

  // 🔥 EFFECT DO FISCAL DE PROVA (Verifica se saiu da aba)
  useEffect(() => {
    // Se já acabou o simulado, o aluno está livre para trocar de aba
    if (finalizado) return;

    // Bloqueia o F5 ou botão de voltar do navegador acidentalmente
    const bloquearF5 = (e) => {
      e.preventDefault();
      e.returnValue = '';
    };

    // Detecta quando a aba perde o foco (trocou de aba ou minimizou)
    const verificarFoco = () => {
      if (document.hidden) {
        infracoesRef.current += 1;
        setNumInfracoes(infracoesRef.current);

        if (infracoesRef.current >= 3) {
          // Tomou 3 strikes: Expulso do sistema
          alert('🚨 SIMULADO ANULADO! Você violou as regras 3 vezes saindo da página da prova.');
          localStorage.removeItem('token'); // Arranca o token
          router.push('/login'); // Manda pro login
        } else {
          // Dá o aviso
          setAlertaFoco(true);
        }
      }
    };

    window.addEventListener('beforeunload', bloquearF5);
    document.addEventListener('visibilitychange', verificarFoco);

    return () => {
      window.removeEventListener('beforeunload', bloquearF5);
      document.removeEventListener('visibilitychange', verificarFoco);
    };
  }, [finalizado, router]);

  if (carregando) return <div className="min-h-screen flex items-center justify-center bg-tiale-fundo"><Loader2 className="animate-spin text-tiale-rosa w-16 h-16"/></div>;

  if (!simulado || !simulado.questoes || simulado.questoes.length === 0) return (
    <div className="min-h-screen bg-tiale-fundo flex flex-col items-center justify-center">
      <h1 className="text-2xl font-black text-gray-500 mb-4">Simulado indisponível ou sem questões.</h1>
      <button onClick={() => router.push('/dashboard')} className="bg-tiale-rosa text-white font-black px-6 py-3 rounded-xl border-b-4 border-tiale-rosaescuro">Voltar</button>
    </div>
  );

  const totalQuestoes = simulado.questoes.length;
  const questaoAtual = simulado.questoes[indiceQuestao].exercicio;
  const progresso = ((indiceQuestao) / totalQuestoes) * 100;

  const selecionarOpcao = (letra) => {
    setRespostas({ ...respostas, [questaoAtual.id]: letra });
  };

  const proximaQuestao = () => {
    if (indiceQuestao < totalQuestoes - 1) {
      setIndiceQuestao(indiceQuestao + 1);
    } else {
      finalizarSimulado();
    }
  };

  const finalizarSimulado = async () => {
    setEnviando(true);
    try {
      // Simulação do envio (Até você conectar a rota de notas no Backend)
      setTimeout(() => {
        setResultado({ acertos: Object.keys(respostas).length, total: totalQuestoes, xpGanho: 150 });
        setFinalizado(true);
        setEnviando(false);
      }, 1500);
    } catch (error) {
      alert("Erro ao enviar o simulado.");
      setEnviando(false);
    }
  };

  if (finalizado && resultado) {
    return (
      <div className="min-h-screen bg-tiale-fundo flex flex-col items-center justify-center p-6 text-center animate-fade-in">
        <Trophy size={100} className="text-tiale-amarelo mb-6 drop-shadow-xl" />
        <h1 className="text-4xl font-black text-gray-800 mb-2">Simulado Concluído!</h1>
        <p className="text-gray-500 font-bold text-lg mb-8">Você arrasou no {simulado.titulo}</p>
        
        <div className="bg-white p-6 rounded-[2rem] border-2 border-gray-100 shadow-sm w-full max-w-sm mb-8 flex justify-around">
          <div>
            <p className="text-xs font-black text-gray-400 uppercase">Acertos</p>
            <p className="text-3xl font-black text-tiale-azul">{resultado.acertos}/{resultado.total}</p>
          </div>
          <div className="w-[2px] bg-gray-100"></div>
          <div>
            <p className="text-xs font-black text-gray-400 uppercase">XP Ganho</p>
            <p className="text-3xl font-black text-tiale-amareloescuro">+{resultado.xpGanho}</p>
          </div>
        </div>

        <button onClick={() => router.push('/dashboard')} className="w-full max-w-sm bg-tiale-rosa text-white font-black py-4 rounded-2xl text-xl border-b-[6px] border-tiale-rosaescuro active:border-b-0 active:translate-y-[6px] transition-all">
          Voltar pro Início
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white font-sans flex flex-col">
      
      {/* 🔥 MODAL ANTI-COLA (FISCAL) */}
      {alertaFoco && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-md z-50 flex items-center justify-center p-4 transition-all">
          <div className="bg-white rounded-[2rem] p-8 max-w-md w-full text-center shadow-2xl border-4 border-red-500 animate-bounce">
            <div className="w-20 h-20 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <AlertOctagon size={40} className="text-red-500" />
            </div>
            <h3 className="text-3xl font-black text-red-600 mb-2">Aviso {numInfracoes}/3</h3>
            <p className="text-gray-600 font-bold mb-6 text-lg">
              Detectamos que você saiu da página da prova. É proibido consultar outras abas ou aplicativos durante o simulado.
            </p>
            <div className="bg-red-50 p-4 rounded-xl border border-red-100 mb-8">
              <p className="text-red-500 font-bold text-sm">
                Se você quebrar a regra 3 vezes, seu simulado será ANULADO e sua conta será desconectada do sistema.
              </p>
            </div>
            <button 
              onClick={() => setAlertaFoco(false)} 
              className="w-full bg-red-500 text-white font-black py-4 rounded-xl border-b-4 border-red-700 active:border-b-0 active:translate-y-1 transition-all text-lg"
            >
              Eu entendi
            </button>
          </div>
        </div>
      )}

      {/* BARRA DE PROGRESSO SUPERIOR */}
      <header className="p-4 md:p-6 flex items-center gap-4 max-w-3xl mx-auto w-full">
        <button onClick={() => { if(window.confirm('Deseja abandonar o simulado? Sua prova será anulada.')) router.back() }} className="text-gray-400 hover:text-red-500 transition-colors">
          <X size={32} strokeWidth={3} />
        </button>
        <div className="flex-1 bg-gray-100 rounded-full h-4 border-2 border-gray-200 overflow-hidden">
          <div className="bg-tiale-rosa h-full rounded-full transition-all duration-500 relative" style={{ width: `${progresso}%` }}>
            <div className="absolute top-1 left-2 right-2 h-1 bg-white/30 rounded-full"></div>
          </div>
        </div>
      </header>

      {/* ÁREA DA QUESTÃO */}
      <main className="flex-1 flex flex-col max-w-3xl mx-auto w-full p-4 md:p-8">
        <h2 className="text-2xl md:text-3xl font-black text-gray-800 mb-8 whitespace-pre-wrap leading-relaxed">
          {questaoAtual.enunciado}
        </h2>

        {/* LISTA DE OPÇÕES */}
        <div className="space-y-3 mt-auto mb-8">
          {questaoAtual.opcoes && questaoAtual.opcoes.map((opcao) => {
            const selecionada = respostas[questaoAtual.id] === opcao.id;
            return (
              <button 
                key={opcao.id}
                onClick={() => selecionarOpcao(opcao.id)}
                className={`w-full text-left p-4 md:p-5 rounded-2xl border-2 font-bold text-lg md:text-xl transition-all flex gap-4 ${
                  selecionada 
                    ? 'bg-blue-50 border-tiale-azul text-tiale-azulescuro' 
                    : 'bg-white border-gray-200 text-gray-600 hover:bg-gray-50 hover:border-gray-300'
                }`}
              >
                <span className={`font-black ${selecionada ? 'text-tiale-azul' : 'text-gray-400'}`}>{opcao.id})</span>
                <span className="flex-1">{opcao.texto}</span>
              </button>
            );
          })}
        </div>
      </main>

      {/* RODAPÉ E BOTÃO PRÓXIMO */}
      <footer className="border-t-2 border-gray-200 p-4 md:p-6 bg-white sticky bottom-0">
        <div className="max-w-3xl mx-auto w-full flex justify-end">
          <button 
            onClick={proximaQuestao}
            disabled={!respostas[questaoAtual.id] || enviando}
            className={`font-black py-3 px-8 md:py-4 md:px-12 rounded-2xl text-xl transition-all flex items-center gap-2 ${
              respostas[questaoAtual.id] 
                ? 'bg-tiale-rosa text-white border-b-[6px] border-tiale-rosaescuro active:border-b-0 active:translate-y-[6px]' 
                : 'bg-gray-200 text-gray-400 border-b-[6px] border-gray-300 cursor-not-allowed'
            }`}
          >
            {enviando ? <Loader2 className="animate-spin" /> : null}
            {indiceQuestao === totalQuestoes - 1 ? 'Finalizar' : 'Próxima'} 
            {indiceQuestao !== totalQuestoes - 1 && <ChevronRight strokeWidth={3} />}
          </button>
        </div>
      </footer>

    </div>
  );
}