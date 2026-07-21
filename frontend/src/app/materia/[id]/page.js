'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import api from '../../../services/api';
import { ArrowLeft, PlayCircle, Lock, BookOpen, Layers } from 'lucide-react';

export default function PaginaMateria() {
  const { id } = useParams();
  const router = useRouter();
  const [materia, setMateria] = useState(null);
  const [carregando, setCarregando] = useState(true);

  useEffect(() => {
    const buscarMateria = async () => {
      try {
        // Busca todas e filtra a certa (no futuro podemos fazer uma rota só pra 1 matéria)
        const resp = await api.get('/conteudo/materias');
        const materiaEncontrada = resp.data.find(m => m.id === id);
        setMateria(materiaEncontrada);
      } catch (error) {
        console.error('Erro ao buscar matéria:', error);
      } finally {
        setCarregando(false);
      }
    };
    buscarMateria();
  }, [id]);

  if (carregando) return <div className="min-h-screen bg-tiale-fundo flex items-center justify-center font-black text-tiale-azul">Carregando trilha...</div>;
  if (!materia) return <div className="min-h-screen bg-tiale-fundo flex items-center justify-center font-black text-gray-500">Matéria não encontrada.</div>;

  return (
    <div className="min-h-screen bg-tiale-fundo p-6 md:p-12 font-sans pb-24">
      <div className="max-w-4xl mx-auto">
        
        {/* Cabeçalho */}
        <button onClick={() => router.push('/dashboard')} className="flex items-center gap-2 text-gray-500 font-bold hover:text-tiale-azul mb-6 transition-colors">
          <ArrowLeft size={20} /> Voltar ao Início
        </button>

        <div className="bg-white rounded-[2rem] p-8 border-2 border-gray-100 border-b-[8px] border-b-gray-200 mb-8 flex items-center gap-6">
          <div className="w-20 h-20 bg-tiale-azul/10 text-tiale-azul rounded-full flex items-center justify-center"><BookOpen size={40} /></div>
          <div>
            <h1 className="text-4xl font-black text-gray-800 tracking-tight">{materia.nome}</h1>
            <p className="text-gray-500 font-bold text-lg mt-1">{materia.modulos?.length || 0} Módulos disponíveis nesta trilha</p>
          </div>
        </div>

        {/* Lista de Módulos e Aulas */}
        <div className="space-y-6">
          {materia.modulos?.length === 0 ? (
             <div className="bg-white p-8 rounded-3xl text-center text-gray-500 font-bold border-2 border-dashed border-gray-300">
                Ainda não há módulos cadastrados para esta matéria.
             </div>
          ) : (
            materia.modulos.map((modulo, index) => (
              <div key={modulo.id} className="bg-white rounded-[2rem] p-6 border-2 border-gray-100 shadow-sm">
                <div className="flex items-center gap-3 mb-6">
                  <div className="bg-indigo-100 text-indigo-600 p-2 rounded-xl"><Layers size={24} /></div>
                  <h2 className="text-2xl font-black text-gray-800">Módulo {index + 1}: {modulo.titulo}</h2>
                </div>

                <div className="space-y-3">
                  {modulo.aulas?.length === 0 ? (
                    <p className="text-gray-400 font-bold text-sm italic pl-4">Nenhuma aula publicada ainda.</p>
                  ) : (
                    modulo.aulas.map((aula, i) => (
                      <div 
                        key={aula.id} 
                        onClick={() => router.push(`/aula/${aula.id}`)}
                        className="group flex items-center justify-between p-4 bg-gray-50 hover:bg-tiale-azul/5 rounded-2xl border-2 border-gray-100 hover:border-tiale-azul cursor-pointer transition-all active:scale-[0.98]"
                      >
                        <div className="flex items-center gap-4">
                          <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center shadow-sm text-gray-400 group-hover:text-tiale-azul transition-colors">
                            <PlayCircle size={24} />
                          </div>
                          <div>
                            <p className="text-gray-500 font-bold text-sm">Aula {i + 1}</p>
                            <h3 className="text-lg font-black text-gray-800 group-hover:text-tiale-azul">{aula.titulo}</h3>
                          </div>
                        </div>
                        <button className="bg-white text-tiale-azul font-black px-4 py-2 rounded-xl border-2 border-gray-200 group-hover:border-tiale-azul shadow-sm">
                          Assistir
                        </button>
                      </div>
                    ))
                  )}
                </div>
              </div>
            ))
          )}
        </div>

      </div>
    </div>
  );
}