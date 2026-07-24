'use client';

import { useState, useEffect } from 'react';
import { Type } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';

export default function BotaoAcessibilidade() {
  const [ativo, setAtivo] = useState(false);
  const { narrar } = useLanguage();

  // Quando o site carrega, ele lembra se a criança tinha ativado antes
  useEffect(() => {
    const salvo = localStorage.getItem('modo_dislexia') === 'true';
    if (salvo) {
      setAtivo(true);
      document.documentElement.classList.add('modo-dislexia');
    }
  }, []);

  // O motor que liga e desliga o modo dislexia
  const alternarModo = () => {
    const novoEstado = !ativo;
    setAtivo(novoEstado);
    localStorage.setItem('modo_dislexia', novoEstado);

    if (novoEstado) {
      document.documentElement.classList.add('modo-dislexia');
      narrar('Modo de leitura fácil ativado.');
    } else {
      document.documentElement.classList.remove('modo-dislexia');
      narrar('Modo de leitura fácil desativado.');
    }
  };

  return (
    <button
      onClick={alternarModo}
      title="Modo de Leitura Fácil"
      className={`
        fixed bottom-6 left-6 z-[100] p-4 rounded-full shadow-2xl transition-all duration-300 border-b-4 active:border-b-0 active:translate-y-1
        ${ativo 
          ? 'bg-tiale-amarelo text-yellow-900 border-yellow-600 scale-110' 
          : 'bg-white text-gray-400 border-gray-200 hover:text-tiale-azul hover:bg-gray-50'
        }
      `}
    >
      <Type size={28} strokeWidth={ativo ? 3 : 2} />
    </button>
  );
}