import "./globals.css";
import { Providers } from "./Providers"; 
import SeletorIdioma from "../components/SeletorIdioma"; 
import BotaoAcessibilidade from '../components/BotaoAcessibilidade';

export const metadata = {
  title: "Plataforma de Ensino",
  description: "Aprenda e ganhe XP!",
};

export default function RootLayout({ children }) {
  return (
    <html lang="pt-BR">
      <body className="antialiased">
        {/* O Providers já envelopa o LanguageProvider e outros contextos da sua aplicação */}
        <Providers>
          
          {/* LOGO GLOBAL FLUTUANTE */}
          <div className="fixed top-6 left-6 z-50">
            <img 
              src="/logo.png" 
              alt="Logo da Plataforma" 
              className="w-20 h-20 md:w-24 md:h-24 object-contain drop-shadow-md hover:scale-105 transition-transform cursor-pointer"
            />
          </div>

          {/* SELETOR DE IDIOMAS */}
          <div className="fixed top-6 right-6 z-50 flex gap-2 bg-white p-2 rounded-2xl shadow-md border-2 border-gray-100">
            <SeletorIdioma />
          </div>

          {/* CONTEÚDO PRINCIPAL (As telas do site) */}
          {children}
          
          {/* 🔥 O NOSSO EFEITO UAU AQUI! (Botão flutuante inferior esquerdo) */}
          <BotaoAcessibilidade />
          
        </Providers>
      </body>
    </html>
  );
}