'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import api from '../../services/api';
import { ArrowLeft, FileEdit, Loader2, Calendar } from 'lucide-react';

export default function MenuRedacoes() {
  const router = useRouter();
  const [temas, setTemas] = useState([]);
  const [carregando, setCarregando] = useState(true);

  useEffect(() => {
    const buscarTemas = async () => {
      try {
        const resp = await api.get('/redacoes/temas');
        setTemas(resp.data);
      } catch (error) {
        console.error("Erro ao buscar temas", error);
      } finally {
        setCarregando(false);
      }
    };
    buscarTemas();
  }, []);

  if (carregando) return <div className="min-h-screen flex items-center justify-center bg-tiale-fundo"><Loader2 className="animate-spin text-purple-500 w-16 h-16"/></div>;

  return (
    <div className="min-h-screen bg-tiale-fundo font-sans pb-24">
      <header className="bg-white border-b-2 border-gray-200 sticky top-0 z-40 shadow-sm">
        <div className="max-w-4xl mx-auto px-4 h-20 flex items-center gap-4">
          <button onClick={() => router.push('/dashboard')} className="w-12 h-12 bg-gray-100 hover:bg-gray-200 rounded-full flex items-center justify-center transition-colors">
            <ArrowLeft size={24} />
          </button>
          <h1 className="text-2xl font-black text-gray-800 flex items-center gap-2">
            <FileEdit className="text-purple-600" /> Laboratório de Redação
          </h1>
        </div>
      </header>

      <main className="max-w-4xl mx-auto p-4 md:p-8 mt-4">
        {temas.length === 0 ? (
          <div className="text-center p-10 bg-white rounded-3xl border-2 border-purple-100 shadow-sm">
            <FileEdit size={60} className="text-purple-200 mx-auto mb-4" />
            <h2 className="text-xl font-black text-gray-700">Nenhuma redação disponível</h2>
            <p className="text-gray-500 font-bold mt-2">Os professores ainda não postaram nenhum tema.</p>
          </div>
        ) : (
          <div className="grid gap-4">
            <h2 className="text-gray-500 font-black uppercase tracking-widest text-sm mb-2">Escolha seu tema</h2>
            {temas.map(tema => (
              <div 
                key={tema.id} 
                onClick={() => router.push(`/redacao/${tema.id}`)} 
                className="bg-white p-6 rounded-[2rem] border-2 border-purple-100 border-b-[6px] border-b-purple-200 hover:border-purple-400 hover:border-b-purple-500 cursor-pointer active:translate-y-1 active:border-b-2 transition-all flex flex-col md:flex-row justify-between md:items-center gap-4 group"
              >
                <div>
                  <h2 className="text-xl font-black text-gray-800 group-hover:text-purple-600 transition-colors line-clamp-1">{tema.titulo}</h2>
                  <div className="flex items-center gap-2 text-gray-500 text-sm mt-2 font-bold">
                    <Calendar size={16} /> Publicado em {new Date(tema.criado_em).toLocaleDateString('pt-BR')} • Limite: {tema.limite_linhas} Linhas
                  </div>
                </div>
                <button className="bg-purple-50 text-purple-600 font-black px-6 py-3 rounded-xl border-2 border-purple-100 group-hover:bg-purple-600 group-hover:text-white transition-colors flex-shrink-0 text-center">
                  Escrever Agora
                </button>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}