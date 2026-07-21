'use client';
import { useLanguage } from '../contexts/LanguageContext';
import { Volume2 } from 'lucide-react';

export default function Home() {
  // Puxamos a tradução (t) e a função de voz (narrar) do nosso Cérebro!
  const { t, narrar, idioma } = useLanguage();

  const textoApresentacao = idioma === 'en' 
    ? "Welcome! Click the button below to start." 
    : idioma === 'es' 
    ? "¡Bienvenido! Haz clic en el botón de abajo para empezar."
    : "Bem-vindo! Clique no botão abaixo para começar.";

  return (
    <main className="min-h-screen flex flex-col items-center justify-center p-6 text-center">
      <h1 className="text-4xl md:text-6xl font-black text-tiale-azul mb-6">
        {t('bemVindo')}
      </h1>
      
      <div className="flex items-center gap-4 mb-8 bg-white p-4 rounded-2xl shadow-sm border-2 border-gray-100">
        <p className="text-lg text-gray-600 font-medium">
          {textoApresentacao}
        </p>
        {/* BOTÃO DO NARRADOR MAGNÉTICO 🔊 */}
        <button 
          onClick={() => narrar(textoApresentacao)}
          className="bg-tiale-amarelo/20 text-tiale-amareloescuro p-3 rounded-full hover:bg-tiale-amarelo transition-colors"
        >
          <Volume2 size={24} />
        </button>
      </div>

      <button className="bg-tiale-rosa hover:bg-tiale-rosaescuro text-white font-bold py-4 px-10 rounded-2xl text-xl border-b-4 border-tiale-rosaescuro active:border-b-0 active:translate-y-1 transition-all">
        {t('iniciar')}
      </button>
    </main>
  );
}