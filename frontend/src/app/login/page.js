'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import api from '../../services/api';
import { useLanguage } from '../../contexts/LanguageContext';
import { Mail, Lock, Eye, EyeOff, Loader2, Sparkles, Volume2, GraduationCap } from 'lucide-react';

export default function Login() {
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [mostrarSenha, setMostrarSenha] = useState(false);
  const [erro, setErro] = useState('');
  const [carregando, setCarregando] = useState(false);
  
  // 🔥 NOVO: Estado para alternar entre Aluno e Professor
  const [modoProfessor, setModoProfessor] = useState(false);
  
  const router = useRouter();
  const { t, narrar } = useLanguage();

  const fazerLogin = async (e) => {
    e.preventDefault();
    setErro('');
    setCarregando(true);

    try {
      // Envia a flag isProfessor para o backend ativar a chave mestra (lendo do .env)
      const resposta = await api.post('/auth/login', { 
        email, 
        senha,
        isProfessor: modoProfessor 
      });
      
      localStorage.setItem('token', resposta.data.token);
      localStorage.setItem('usuario', JSON.stringify(resposta.data.usuario));
      
      // Roteamento inteligente dependendo de quem logou
      if (resposta.data.usuario.papel === 'PROFESSOR' || resposta.data.usuario.papel === 'ADMIN') {
        router.push('/admin');
      } else {
        router.push('/dashboard');
      }
      
    } catch (error) {
      setErro(error.response?.data?.error || t('erroLoginDefault'));
    } finally {
      setCarregando(false);
    }
  };

  return (
    <main className="min-h-screen bg-tiale-fundo flex items-center justify-center p-6 relative overflow-hidden">
      
      <div className="absolute top-[-10%] left-[-10%] w-64 h-64 bg-tiale-azul/20 rounded-full blur-3xl"></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-80 h-80 bg-tiale-amarelo/20 rounded-full blur-3xl"></div>

      <div className="bg-white p-8 md:p-12 rounded-[2.5rem] shadow-xl w-full max-w-md border-2 border-gray-100 border-b-[8px] border-b-gray-200 z-10 relative">
        
        {/* CABEÇALHO DO LOGIN COM NARRADOR */}
        <div className="text-center mb-8 relative">
          <button 
            type="button"
            onClick={() => narrar(modoProfessor ? 'Acesso Docente. Insira sua chave.' : `${t('boasVindasLogin')} ${t('jornadaComeca')}`)}
            className="absolute top-0 right-0 bg-gray-100 text-gray-500 p-3 rounded-full hover:bg-gray-200 hover:text-tiale-azul transition-colors shadow-sm"
            title={t('narrarTexto')}
          >
            <Volume2 size={24} />
          </button>

          <div className={`w-20 h-20 mx-auto rounded-full flex items-center justify-center mb-4 mt-4 transition-colors ${modoProfessor ? 'bg-slate-800' : 'bg-tiale-azul/10'}`}>
            {modoProfessor ? (
              <GraduationCap className="text-white w-10 h-10 animate-bounce" />
            ) : (
              <Sparkles className="text-tiale-azul w-10 h-10 animate-bounce" />
            )}
          </div>
          <h1 className="text-3xl font-black text-gray-800 tracking-tight mb-2">
            {modoProfessor ? 'Acesso Docente' : t('boasVindasLogin')}
          </h1>
          <p className="text-gray-500 font-bold">
            {modoProfessor ? 'Insira a chave mestra para entrar.' : t('jornadaComeca')}
          </p>
        </div>

        {/* 🌟 SELETOR: ALUNO OU PROFESSOR */}
        <div className="flex bg-gray-100 rounded-2xl p-1 mb-8 shadow-inner">
          <button
            type="button"
            onClick={() => setModoProfessor(false)}
            className={`flex-1 py-3 rounded-xl font-black transition-all ${!modoProfessor ? 'bg-white text-tiale-azul shadow-sm border-2 border-gray-200' : 'text-gray-400 hover:text-gray-600'}`}
          >
            Sou Aluno
          </button>
          <button
            type="button"
            onClick={() => setModoProfessor(true)}
            className={`flex-1 py-3 rounded-xl font-black transition-all ${modoProfessor ? 'bg-slate-800 text-white shadow-sm border-2 border-slate-900' : 'text-gray-400 hover:text-gray-600'}`}
          >
            Sou Professor
          </button>
        </div>

        {erro && (
          <div className="bg-tiale-rosa/10 border-2 border-tiale-rosa text-tiale-rosaescuro p-4 rounded-2xl mb-6 flex items-center gap-3 font-bold animate-pulse">
            <div className="bg-tiale-rosa text-white rounded-full w-6 h-6 flex items-center justify-center flex-shrink-0">
              !
            </div>
            {erro}
          </div>
        )}

        <form onSubmit={fazerLogin} className="space-y-5">
          
          <div className="relative group">
            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
              <Mail className="text-gray-400 group-focus-within:text-tiale-azul transition-colors" size={24} />
            </div>
            <input 
              type="email" 
              placeholder={modoProfessor ? "E-mail do Professor" : t('placeholderEmail')}
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full bg-gray-50 text-gray-800 font-bold text-lg py-4 pr-4 pl-12 rounded-2xl border-2 border-gray-200 focus:border-tiale-azul focus:bg-tiale-azul/5 outline-none transition-all placeholder-gray-400"
            />
          </div>

          <div className="relative group">
            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
              <Lock className="text-gray-400 group-focus-within:text-tiale-azul transition-colors" size={24} />
            </div>
            <input 
              type={mostrarSenha ? "text" : "password"} 
              placeholder={modoProfessor ? "Chave Mestra" : t('placeholderSenha')}
              required
              value={senha}
              onChange={(e) => setSenha(e.target.value)}
              className="w-full bg-gray-50 text-gray-800 font-bold text-lg py-4 pr-14 pl-12 rounded-2xl border-2 border-gray-200 focus:border-tiale-azul focus:bg-tiale-azul/5 outline-none transition-all placeholder-gray-400"
            />
            <button
              type="button"
              onClick={() => setMostrarSenha(!mostrarSenha)}
              className="absolute inset-y-0 right-0 pr-4 flex items-center text-gray-400 hover:text-gray-600 transition-colors"
            >
              {mostrarSenha ? <EyeOff size={24} /> : <Eye size={24} />}
            </button>
          </div>

          {!modoProfessor && (
            <div className="flex justify-end">
              <button type="button" className="text-tiale-azul font-bold hover:underline">
                {t('esqueciSenha')}
              </button>
            </div>
          )}

          <button 
            type="submit" 
            disabled={carregando}
            className={`w-full mt-2 text-white font-black py-4 rounded-2xl text-xl border-b-4 active:border-b-0 active:translate-y-1 transition-all flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed
              ${modoProfessor ? 'bg-slate-800 hover:bg-slate-700 border-slate-900' : 'bg-tiale-azul hover:bg-tiale-azulescuro border-tiale-azulescuro'}
            `}
          >
            {carregando ? (
              <>
                <Loader2 className="animate-spin" size={28} />
                <span>{t('entrando')}</span>
              </>
            ) : (
              t('iniciar')
            )}
          </button>

        </form>
        
        {/* BOTÃO DE CADASTRO FICA OCULTO NO MODO PROFESSOR */}
        {!modoProfessor && (
          <div className="mt-8 pt-6 border-t-2 border-gray-100 text-center animate-fade-in">
            <p className="text-gray-500 font-bold mb-4">{t('semPerfil')}</p>
            <button 
              type="button" 
              onClick={() => router.push('/cadastro')}
              className="w-full bg-white text-tiale-azul border-2 border-gray-200 border-b-4 hover:bg-gray-50 font-black py-4 rounded-2xl text-xl active:border-b-2 active:translate-y-[2px] transition-all"
            >
              {t('criarConta')}
            </button>
          </div>
        )}

      </div>
    </main>
  );
}