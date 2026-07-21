'use client';

import { useLanguage } from '../contexts/LanguageContext';

export default function SeletorIdioma() {
  const { idioma, setIdioma } = useLanguage();
  
  // Função auxiliar para aplicar o efeito visual na bandeira selecionada
  const estiloAtivo = (lingua) => 
    `w-10 h-10 rounded-full overflow-hidden transition-all hover:scale-110 shadow-sm flex-shrink-0 ${
      idioma === lingua ? 'ring-4 ring-tiale-azul scale-110 opacity-100' : 'opacity-40 hover:opacity-100 grayscale hover:grayscale-0'
    }`;

  return (
    <div className="flex gap-3 items-center">
      {/* BANDEIRA DO BRASIL (SVG Customizado) */}
      <button onClick={() => setIdioma('pt')} className={estiloAtivo('pt')} title="Português">
        <svg viewBox="0 0 36 36" className="w-full h-full">
          <rect fill="#009B3A" width="36" height="36"/>
          <polygon fill="#FEDF00" points="18,4 32,18 18,32 4,18"/>
          <circle fill="#002776" cx="18" cy="18" r="7"/>
          <path fill="#fff" d="M12 19 Q18 14 24 19" stroke="#fff" strokeWidth="1" fillOpacity="0"/>
        </svg>
      </button>

      {/* BANDEIRA DOS EUA (SVG Customizado) */}
      <button onClick={() => setIdioma('en')} className={estiloAtivo('en')} title="English">
        <svg viewBox="0 0 36 36" className="w-full h-full">
          <rect fill="#BD3D44" width="36" height="36"/>
          <rect fill="#fff" y="6" width="36" height="6"/>
          <rect fill="#fff" y="18" width="36" height="6"/>
          <rect fill="#fff" y="30" width="36" height="6"/>
          <rect fill="#192F5D" width="18" height="18"/>
          {/* Estrelas simplificadas */}
          <circle fill="#fff" cx="5" cy="5" r="1.5"/><circle fill="#fff" cx="13" cy="5" r="1.5"/>
          <circle fill="#fff" cx="9" cy="9" r="1.5"/>
          <circle fill="#fff" cx="5" cy="13" r="1.5"/><circle fill="#fff" cx="13" cy="13" r="1.5"/>
        </svg>
      </button>

      {/* BANDEIRA DA ESPANHA (SVG Customizado) */}
      <button onClick={() => setIdioma('es')} className={estiloAtivo('es')} title="Español">
        <svg viewBox="0 0 36 36" className="w-full h-full">
          <rect fill="#AA151B" width="36" height="36"/>
          <rect fill="#F1BF00" y="9" width="36" height="18"/>
          <circle fill="#AA151B" cx="12" cy="18" r="3.5"/>
        </svg>
      </button>
    </div>
  );
}