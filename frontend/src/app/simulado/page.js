'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import api from '../../services/api';
import { ArrowLeft, Gamepad2, Loader2, Target, Award } from 'lucide-react';

export default function MenuSimulados() {
  const router = useRouter();
  const [simulados, setSimulados] = useState([]);
  const [carregando, setCarregando] = useState(true);

  useEffect(() => {
    const buscarSimulados = async () => {
      try {
        // 🔥 Requer rota no backend: GET /simulados
        const resp = await api.get('/simulados');
        setSimulados(resp.data);
      } catch (error) {
        console.error("Erro ao buscar simulados", error);
      } finally {
        setCarregando(false);
      }
    };
    buscarSimulados();
  }, []);

  if (carregando) return <div className="min-h-screen flex items-center justify-center bg-tiale-fundo"><Loader2 className="animate-spin text-tiale-rosa w-16 h-16"/></div>;

  return (
    <div className="min-h-screen bg-tiale-fundo font-sans pb-24">
      <header className="bg-white border-b-2 border-gray-200 sticky top-0 z-40 shadow-sm">
        <div className="max-w-4xl mx-auto px-4 h-20 flex items-center gap-4">
          <button onClick={() => router.push('/dashboard')} className="w-12 h-12 bg-gray-100 hover:bg-gray-200 rounded-full flex items-center justify-center transition-colors">
            <ArrowLeft size={24} />
          </button>
          <h1 className="text-2xl font-black text-gray-800 flex items-center gap-2">
            <Gamepad2 className="text-tiale-rosa" /> Arena de Simulados
          </h1>
        </div>
      </header>

      <main className="max-w-4xl mx-auto p-4 md:p-8 mt-4">
        {simulados.length === 0 ? (
          <div className="text-center p-10 bg-white rounded-3xl border-2 border-pink-100 shadow-sm">
            <Gamepad2 size={60} className="text-pink-200 mx-auto mb-4" />
            <h2 className="text-xl font-black text-gray-700">Nenhum simulado disponível</h2>
            <p className="text-gray-500 font-bold mt-2">Os professores ainda estão preparando os desafios.</p>
          </div>
        ) : (
          <div className="grid gap-4">
            <h2 className="text-gray-500 font-black uppercase tracking-widest text-sm mb-2">Escolha seu desafio</h2>
            {simulados.map(simulado => (
              <div 
                key={simulado.id} 
                onClick={() => router.push(`/simulado/${simulado.id}`)} 
                className="bg-white p-6 rounded-[2rem] border-2 border-pink-100 border-b-[6px] border-b-pink-200 hover:border-tiale-rosa hover:border-b-tiale-rosaescuro cursor-pointer active:translate-y-1 active:border-b-2 transition-all flex flex-col md:flex-row justify-between md:items-center gap-4 group"
              >
                <div>
                  <h2 className="text-xl font-black text-gray-800 group-hover:text-tiale-rosa transition-colors">{simulado.titulo}</h2>
                  <div className="flex items-center gap-4 text-gray-500 text-sm mt-2 font-bold">
                    <span className="flex items-center gap-1"><Target size={16} /> Nível: {simulado.nivel}</span>
                    <span className="flex items-center gap-1"><Award size={16} /> Ano: {simulado.ano}</span>
                  </div>
                </div>
                <button className="bg-pink-50 text-tiale-rosa font-black px-6 py-3 rounded-xl border-2 border-pink-100 group-hover:bg-tiale-rosa group-hover:text-white transition-colors flex-shrink-0 text-center">
                  Iniciar Teste
                </button>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}