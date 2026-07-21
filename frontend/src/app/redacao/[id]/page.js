'use client';

import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import api from '../../../services/api'; 
import { ArrowLeft, Save, ShieldAlert, Loader2, CheckCircle, AlertOctagon } from 'lucide-react';

export default function EscreverRedacao() {
  const router = useRouter();
  const params = useParams(); 
  
  const [tema, setTema] = useState(null);
  const [texto, setTexto] = useState('');
  
  const [carregando, setCarregando] = useState(true);
  const [enviando, setEnviando] = useState(false);
  const [sucesso, setSucesso] = useState(false);
  const [alertaCola, setAlertaCola] = useState(false); 

  useEffect(() => {
    if (!params || !params.id) return;

    const carregarTema = async () => {
      try {
        const response = await api.get(`/redacoes/temas/${params.id}`);
        setTema(response.data);
      } catch (error) {
        console.error("Erro ao carregar a redação", error);
      } finally {
        setCarregando(false);
      }
    };
    
    carregarTema();
  }, [params]);

  const limiteLinhas = tema?.limite_linhas || 30;
  const linhasDigitadas = texto.split('\n').length;

  const bloquearCola = (e) => {
    e.preventDefault();
    setAlertaCola(true); 
  };

  const entregarRedacao = async () => {
    if (texto.trim().length < 50) {
      alert("Escreva um pouco mais antes de entregar!");
      return;
    }
    
    setEnviando(true);
    try {
      await api.post('/redacoes/entregar', {
        tema_id: tema.id,
        texto: texto
      });
      setSucesso(true);
      setTimeout(() => router.push('/dashboard'), 3000); 
    } catch (error) {
      alert("Erro ao entregar redação. Tente novamente.");
      setEnviando(false);
    }
  };

  if (carregando) return <div className="min-h-screen bg-tiale-fundo flex items-center justify-center"><Loader2 className="animate-spin text-purple-600 w-16 h-16" /></div>;

  if (!tema) return (
    <div className="min-h-screen bg-tiale-fundo flex flex-col items-center justify-center">
      <h1 className="text-2xl font-black text-gray-500 mb-4">Proposta não encontrada.</h1>
      <button onClick={() => router.push('/dashboard')} className="bg-purple-500 text-white font-black px-6 py-3 rounded-xl border-b-4 border-purple-700">Voltar</button>
    </div>
  );

  if (sucesso) return (
    <div className="min-h-screen bg-tiale-fundo flex flex-col items-center justify-center text-center p-6 animate-fade-in">
      <CheckCircle size={80} className="text-green-500 mb-6" />
      <h1 className="text-3xl font-black text-gray-800 mb-2">Redação Entregue!</h1>
      <p className="text-gray-500 font-bold mb-8">Agora é só aguardar a correção.</p>
    </div>
  );

  return (
    <div className="min-h-screen bg-tiale-fundo font-sans pb-24 text-gray-800">
      
      {alertaCola && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-4 transition-all">
          <div className="bg-white rounded-[2rem] p-8 max-w-sm w-full text-center shadow-2xl border-4 border-red-500 animate-bounce">
            <div className="w-20 h-20 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <AlertOctagon size={40} className="text-red-500" />
            </div>
            <h3 className="text-2xl font-black text-gray-800 mb-2">Acesso Negado!</h3>
            <p className="text-gray-500 font-bold mb-8">
              Copiar e colar não é permitido nesta atividade. Queremos ver a sua própria linha de raciocínio!
            </p>
            <button 
              onClick={() => setAlertaCola(false)} 
              className="w-full bg-red-500 text-white font-black py-4 rounded-xl border-b-4 border-red-700 active:border-b-0 active:translate-y-1 transition-all"
            >
              Entendido
            </button>
          </div>
        </div>
      )}

      <header className="bg-white border-b-2 border-gray-200 sticky top-0 z-40 shadow-sm">
        <div className="max-w-4xl mx-auto px-4 h-20 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button onClick={() => router.back()} className="w-12 h-12 bg-gray-100 hover:bg-gray-200 rounded-full flex items-center justify-center transition-colors">
              <ArrowLeft size={24} />
            </button>
            <div>
              <p className="text-purple-600 font-black text-xs uppercase tracking-widest bg-purple-100 px-3 py-1 rounded-full inline-block mb-1">
                Produção Textual
              </p>
              <h1 className="text-xl md:text-2xl font-black line-clamp-1">{tema.titulo}</h1>
            </div>
          </div>
          <button 
            onClick={entregarRedacao} 
            disabled={enviando} 
            className="bg-purple-600 hover:bg-purple-700 text-white font-black py-2 px-6 rounded-xl border-b-4 border-purple-800 active:border-b-0 active:translate-y-1 transition-all flex items-center gap-2 disabled:opacity-50"
          >
            {enviando ? <Loader2 className="animate-spin" size={20}/> : <Save size={20} />}
            {enviando ? 'Enviando...' : 'Entregar'}
          </button>
        </div>
      </header>

      <main className="max-w-4xl mx-auto p-4 md:p-8 mt-4 space-y-6">
        <div className="bg-white p-6 md:p-8 rounded-[2rem] border-2 border-purple-100 shadow-sm">
          <h2 className="text-xl font-black mb-4">Instruções</h2>
          <p className="text-gray-600 font-medium leading-relaxed mb-4 whitespace-pre-wrap">
            {tema.descricao}
          </p>
          <div className="bg-gray-50 p-4 rounded-xl border-2 border-gray-100 mb-4 flex flex-col">
            <span className="font-black text-purple-600 mb-1">Critérios de Avaliação:</span>
            <span className="text-gray-600 text-sm font-bold">{tema.criterios}</span>
          </div>
          <div className="flex items-center gap-2 text-sm font-bold text-orange-500 bg-orange-50 p-3 rounded-xl border-2 border-orange-100">
            <ShieldAlert size={20} />
            Modo Foco Ativado: Bloqueio contra copiar e colar em vigor.
          </div>
        </div>

        <div className="bg-white rounded-md shadow-lg border border-gray-300 relative overflow-hidden">
          <div className="absolute top-0 bottom-0 left-12 w-[2px] bg-red-300/60 z-0"></div>
          <div className="relative z-10 px-16 py-8">
            <textarea
              className="w-full bg-transparent text-gray-800 font-medium resize-none outline-none overflow-hidden"
              style={{
                backgroundImage: 'repeating-linear-gradient(transparent, transparent 31px, #93c5fd 31px, #93c5fd 32px)',
                backgroundAttachment: 'local',
                lineHeight: '32px', 
                minHeight: '600px'
              }}
              rows={limiteLinhas}
              value={texto}
              onChange={(e) => setTexto(e.target.value)}
              placeholder="Comece a escrever seu texto aqui..."
              onPaste={bloquearCola}
              onCopy={bloquearCola}
              onCut={bloquearCola}
              onDrop={bloquearCola} 
              spellCheck="false" 
            ></textarea>
          </div>
        </div>

        <div className="text-right font-black text-gray-500">
          Linhas: <span className={linhasDigitadas > limiteLinhas ? 'text-red-500' : 'text-purple-600'}>{linhasDigitadas}</span> / {limiteLinhas}
        </div>
      </main>
    </div>
  );
}