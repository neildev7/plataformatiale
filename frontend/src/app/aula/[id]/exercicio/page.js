'use client';

import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import api from '../../../../services/api'; 
import { useLanguage } from '../../../../contexts/LanguageContext';
import { X, Heart, Check, Volume2, Loader2, Trophy } from 'lucide-react';

export default function AulaInterativa() {
  const router = useRouter();
  const params = useParams(); 
  const { t, narrar } = useLanguage();
  
  const [exercicios, setExercicios] = useState([]);
  const [indiceAtual, setIndiceAtual] = useState(0);
  const [carregando, setCarregando] = useState(true);
  const [verificando, setVerificando] = useState(false); // 🔥 Novo estado para travar botão duplo
  
  const [opcaoSelecionada, setOpcaoSelecionada] = useState(null);
  const [status, setStatus] = useState('pendente'); 
  const [vidas, setVidas] = useState(5);
  const [finalizado, setFinalizado] = useState(false);
  
  // 🔥 Guarda o ID da resposta certa caso o aluno erre (recebido do backend)
  const [idCorretaRevelada, setIdCorretaRevelada] = useState(null);

  useEffect(() => {
    if (!params || !params.id) return;

    const buscarExercicios = async () => {
      try {
        const resp = await api.get(`/exercicios/aula/${params.id}`);
        setExercicios(resp.data);
      } catch (error) {
        console.error("Erro ao carregar os exercícios", error);
      } finally {
        setCarregando(false);
      }
    };
    
    buscarExercicios();
  }, [params]);

  if (carregando) {
    return <div className="min-h-screen flex items-center justify-center bg-white"><Loader2 className="animate-spin text-tiale-azul w-16 h-16"/></div>;
  }

  if (exercicios.length === 0) {
    return (
      <div className="min-h-screen bg-white flex flex-col items-center justify-center text-center p-6">
        <h1 className="text-2xl font-black text-gray-400 mb-4">Nenhum exercício cadastrado para esta aula.</h1>
        <button onClick={() => router.back()} className="bg-tiale-azul text-white font-black px-6 py-3 rounded-xl border-b-4 border-tiale-azulescuro">Voltar</button>
      </div>
    );
  }

  if (finalizado) {
    return (
      <div className="min-h-screen bg-white flex flex-col items-center justify-center text-center p-6 animate-fade-in">
        <Trophy size={100} className="text-tiale-amarelo mb-6 drop-shadow-xl" />
        <h1 className="text-4xl font-black text-gray-800 mb-2">Aula Concluída!</h1>
        <p className="text-gray-500 font-bold text-lg mb-8">Você terminou todos os exercícios!</p>
        <button onClick={() => router.push('/dashboard')} className="w-full max-w-sm bg-tiale-azul text-white font-black py-4 rounded-2xl text-xl border-b-[6px] border-tiale-azulescuro active:border-b-0 active:translate-y-[6px]">
          Voltar pro Início
        </button>
      </div>
    );
  }

  const exercicioAtual = exercicios[indiceAtual];
  const traducao = exercicioAtual.traducoes.find(t => t.idioma === 'pt-BR') || exercicioAtual.traducoes[0];
  const opcoes = traducao?.opcoes || []; 
  const progresso = (indiceAtual / exercicios.length) * 100;

  // 🔥 O SERVIDOR É QUEM JULGA AGORA!
  const verificarResposta = async () => {
    if (!opcaoSelecionada) return;
    setVerificando(true);
    
    try {
      const resp = await api.post(`/exercicios/${exercicioAtual.id}/responder`, {
        resposta_dada: opcaoSelecionada,
        tempo_gasto: 10 // Depois podemos calcular isso em tempo real se quiser
      });

      const { correta, opcao_correta_id } = resp.data;

      if (correta) {
        setStatus('correto');
        narrar('Muito bem! Resposta correta.');
      } else {
        setStatus('erro');
        setVidas(vidas - 1);
        setIdCorretaRevelada(opcao_correta_id); // Salva a certa revelada pelo backend
        narrar(`Ops! Essa não era a correta.`);
      }
    } catch (error) {
      console.error("Erro ao registrar a resposta", error);
      alert("Erro de conexão. Tente novamente!");
    } finally {
      setVerificando(false);
    }
  };

  const continuar = () => {
    if (vidas <= 0) {
      alert("Game Over! Você ficou sem vidas.");
      router.push('/dashboard');
      return;
    }

    if (indiceAtual < exercicios.length - 1) {
      setIndiceAtual(indiceAtual + 1);
      setStatus('pendente');
      setOpcaoSelecionada(null);
      setIdCorretaRevelada(null);
    } else {
      setFinalizado(true);
    }
  };

  // Pega o texto da certa APENAS se o backend tiver revelado
  const textoCorreta = opcoes.find(o => o.id === idCorretaRevelada)?.texto || 'a outra alternativa';

  return (
    <div className="min-h-screen bg-white flex flex-col font-sans fixed inset-0 z-50">
      
      {/* 1. CABEÇALHO */}
      <header className="w-full max-w-4xl mx-auto p-4 md:p-6 flex items-center gap-4 md:gap-8">
        <button onClick={() => router.push(`/aula/${params.id}`)} className="text-gray-400 hover:text-gray-600 transition-colors">
          <X size={32} strokeWidth={2.5} />
        </button>
        
        <div className="flex-1 bg-gray-200 rounded-full h-4 border-2 border-gray-100 overflow-hidden">
          <div className="bg-tiale-azul h-full rounded-full relative transition-all duration-500" style={{ width: `${progresso}%` }}>
            <div className="absolute top-1 left-2 right-2 h-1 bg-white/30 rounded-full"></div>
          </div>
        </div>

        <div className="flex items-center gap-2 text-tiale-rosa font-black text-xl">
          <Heart size={28} className="fill-tiale-rosa text-tiale-rosa animate-pulse" />
          <span>{vidas}</span>
        </div>
      </header>

      {/* 2. ÁREA DA QUESTÃO */}
      <main className="flex-1 w-full max-w-3xl mx-auto p-4 md:p-8 flex flex-col justify-center mb-24 md:mb-32">
        <div className="flex items-start gap-4 mb-8">
          <h1 className="text-3xl md:text-4xl font-black text-gray-800 leading-tight flex-1">
            {traducao?.enunciado || exercicioAtual.enunciado}
          </h1>
          <button 
            onClick={() => narrar(traducao?.enunciado || exercicioAtual.enunciado)}
            className="bg-gray-100 text-gray-500 p-3 rounded-full hover:bg-gray-200 hover:text-tiale-azul transition-colors flex-shrink-0 mt-1"
          >
            <Volume2 size={28} />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {opcoes.map((opcao) => {
            const isSelecionada = opcaoSelecionada === opcao.id;
            
            return (
              <button
                key={opcao.id}
                onClick={() => {
                  if(status === 'pendente') {
                    setOpcaoSelecionada(opcao.id);
                    narrar(opcao.texto);
                  }
                }}
                disabled={status !== 'pendente'}
                className={`
                  relative p-6 rounded-2xl border-2 text-left transition-all flex flex-col items-center justify-center gap-4 min-h-[160px]
                  ${isSelecionada && status === 'pendente' 
                    ? 'border-tiale-azul bg-tiale-azul/5 border-b-[6px] translate-y-[-2px]' 
                    : 'border-gray-200 border-b-[6px] hover:bg-gray-50 active:border-b-2 active:translate-y-[4px]'}
                  ${status !== 'pendente' && !isSelecionada ? 'opacity-50 cursor-not-allowed' : ''}
                `}
              >
                {opcao.imagem && <span className="text-5xl">{opcao.imagem}</span>}
                <span className={`font-black text-xl text-center ${isSelecionada ? 'text-tiale-azul' : 'text-gray-600'}`}>
                  {opcao.texto}
                </span>
                
                {isSelecionada && status === 'pendente' && (
                  <div className="absolute top-4 right-4 text-tiale-azul">
                    <Check size={24} strokeWidth={3} />
                  </div>
                )}
              </button>
            )
          })}
        </div>
      </main>

      {/* 3. RODAPÉ DE FEEDBACK */}
      <footer className={`
        fixed bottom-0 w-full border-t-2 transition-colors duration-300
        ${status === 'pendente' ? 'bg-white border-gray-200' : ''}
        ${status === 'correto' ? 'bg-[#D7FFB8] border-[#B7E58D]' : ''}
        ${status === 'erro' ? 'bg-[#FFDFDF] border-[#F4B6B6]' : ''}
      `}>
        <div className="max-w-4xl mx-auto p-4 md:p-8 flex flex-col md:flex-row justify-between items-center gap-4">
          
          <div className="w-full md:w-auto">
            {status === 'pendente' && (
              <button onClick={() => { setVidas(vidas - 1); continuar(); }} className="hidden md:block text-gray-400 hover:text-gray-600 font-bold uppercase tracking-widest text-sm transition-colors">
                PULAR
              </button>
            )}
            
            {status === 'correto' && (
              <div className="flex items-center gap-4 text-[#58A700]">
                <div className="bg-white rounded-full p-2"><Check size={32} strokeWidth={4} /></div>
                <h2 className="text-2xl font-black">Você acertou em cheio!</h2>
              </div>
            )}
            
            {status === 'erro' && (
              <div className="flex items-center gap-4 text-[#EA2B2B]">
                <div className="bg-white rounded-full p-2"><X size={32} strokeWidth={4} /></div>
                <div>
                  <h2 className="text-2xl font-black">Aí não!</h2>
                  <p className="font-bold">A correta era: {textoCorreta}</p>
                </div>
              </div>
            )}
          </div>

          <button 
            onClick={status === 'pendente' ? verificarResposta : continuar}
            disabled={(!opcaoSelecionada && status === 'pendente') || verificando}
            className={`
              w-full md:w-48 py-4 rounded-2xl text-xl font-black uppercase tracking-wide transition-all flex items-center justify-center gap-2
              border-b-4 active:border-b-0 active:translate-y-[4px]
              ${!opcaoSelecionada && status === 'pendente' ? 'bg-gray-200 text-gray-400 border-gray-300 cursor-not-allowed' : ''}
              ${opcaoSelecionada && status === 'pendente' ? 'bg-tiale-azul text-white border-tiale-azulescuro hover:brightness-110' : ''}
              ${status === 'correto' ? 'bg-[#58A700] text-white border-[#468500] hover:brightness-110' : ''}
              ${status === 'erro' ? 'bg-[#EA2B2B] text-white border-[#C92222] hover:brightness-110' : ''}
            `}
          >
            {verificando ? <Loader2 className="animate-spin" size={24}/> : (status === 'pendente' ? 'Verificar' : 'Continuar')}
          </button>
        </div>
      </footer>

    </div>
  );
}