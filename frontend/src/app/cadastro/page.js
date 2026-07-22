'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import api from '../../services/api';
import { useLanguage } from '../../contexts/LanguageContext';
import { 
  Mail, Lock, Eye, EyeOff, Loader2, Sparkles, Volume2, 
  User, Calendar, CreditCard, Users, ArrowLeft, 
  CheckCircle, AlertOctagon, ShieldCheck
} from 'lucide-react';

export default function Cadastro() {
  const router = useRouter();
  const { t, narrar } = useLanguage();

  const [form, setForm] = useState({
    nome: '',
    dataNascimento: '',
    cpfResponsavel: '',
    nomeResponsavel: '',
    email: '',
    senha: '',
    confirmarSenha: '',
    aceiteLGPD: false // 🔥 NOVO: LGPD e Segurança Infantil
  });

  const [mostrarSenha, setMostrarSenha] = useState(false);
  const [carregando, setCarregando] = useState(false);
  const [notificacao, setNotificacao] = useState(null);

  const mostrarAviso = (mensagem, tipo = 'sucesso') => {
    setNotificacao({ mensagem, tipo });
    if (tipo === 'erro') {
      setTimeout(() => setNotificacao(null), 4000); 
    }
  };

  const handleChange = (e) => {
    const value = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
    setForm({ ...form, [e.target.name]: value });
  };

  const fazerCadastro = async (e) => {
    e.preventDefault();
    setNotificacao(null);

    // Validação básica de senha
    if (form.senha !== form.confirmarSenha) {
      mostrarAviso(t('senhasNaoBatem') || 'As senhas não coincidem!', 'erro');
      return;
    }

    setCarregando(true);

    try {
      const dataFormatadaPrisma = new Date(form.dataNascimento).toISOString();

      await api.post('/auth/registrar', {
        nome: form.nome,
        data_nascimento: dataFormatadaPrisma, 
        cpf_responsavel: form.cpfResponsavel,
        nome_responsavel: form.nomeResponsavel,
        email: form.email,
        senha: form.senha
      });
      
      mostrarAviso('Conta criada com sucesso! Preparando seu login...', 'sucesso');
      
      setTimeout(() => {
        router.push('/login');
      }, 2000);

    } catch (error) {
      console.error("Erro no cadastro:", error);
      mostrarAviso(error.response?.data?.error || t('erroLoginDefault') || 'Erro ao realizar o cadastro. Tente novamente.', 'erro');
      setCarregando(false);
    }
  };

  return (
    <main className="min-h-screen bg-tiale-fundo flex items-center justify-center p-6 relative overflow-hidden">
      
      {/* A TELINHA BONITINHA (TOAST) PARA NOTIFICAÇÕES */}
      {notificacao && (
        <div className="fixed top-8 left-1/2 transform -translate-x-1/2 z-[100] animate-fade-in">
          <div className={`flex items-center gap-3 px-6 py-4 rounded-2xl shadow-2xl border-b-4 ${notificacao.tipo === 'sucesso' ? 'bg-emerald-50 text-emerald-700 border-emerald-500' : 'bg-red-50 text-red-700 border-red-500'}`}>
            {notificacao.tipo === 'sucesso' ? <CheckCircle size={28} className="text-emerald-500" /> : <AlertOctagon size={28} className="text-red-500" />}
            <span className="font-black text-lg">{notificacao.mensagem}</span>
          </div>
        </div>
      )}

      {/* Elementos decorativos no fundo */}
      <div className="absolute top-[-5%] left-[-5%] w-64 h-64 bg-tiale-azul/20 rounded-full blur-3xl"></div>
      <div className="absolute bottom-[-5%] right-[-5%] w-80 h-80 bg-tiale-rosa/20 rounded-full blur-3xl"></div>

      <div className="bg-white p-6 md:p-10 rounded-[2.5rem] shadow-xl w-full max-w-2xl border-2 border-gray-100 border-b-[8px] border-b-gray-200 z-10 relative my-8 animate-fade-in">
        
        {/* BOTÃO VOLTAR */}
        <button 
          onClick={() => router.push('/login')}
          className="absolute top-6 left-6 text-gray-400 hover:text-tiale-azul transition-colors bg-gray-50 p-2 rounded-full hover:bg-tiale-azul/10"
        >
          <ArrowLeft size={24} strokeWidth={3} />
        </button>

        {/* CABEÇALHO */}
        <div className="text-center mb-8 relative px-12 mt-4 md:mt-0">
          <button 
            type="button"
            onClick={() => narrar(`${t('tituloCadastro')} ${t('descCadastro')}`)}
            className="absolute top-0 right-0 bg-gray-100 text-gray-500 p-3 rounded-full hover:bg-gray-200 hover:text-tiale-azul transition-colors shadow-sm"
            title={t('narrarTexto')}
          >
            <Volume2 size={24} />
          </button>

          <div className="bg-tiale-rosa/10 w-16 h-16 mx-auto rounded-full flex items-center justify-center mb-4">
            <Sparkles className="text-tiale-rosa w-8 h-8 animate-bounce" />
          </div>
          <h1 className="text-3xl font-black text-gray-800 tracking-tight mb-2">
            {t('tituloCadastro') || 'Crie sua conta'}
          </h1>
          <p className="text-gray-500 font-bold">
            {t('descCadastro') || 'Preencha os dados abaixo para começar a jogar.'}
          </p>
        </div>

        <form onSubmit={fazerCadastro} className="space-y-4">
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Nome Completo */}
            <div className="relative group">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                <User className="text-gray-400 group-focus-within:text-tiale-azul transition-colors" size={20} />
              </div>
              <input 
                type="text" name="nome" required value={form.nome} onChange={handleChange}
                placeholder={t('nomeCompleto') || 'Nome Completo'}
                className="w-full bg-gray-50 text-gray-800 font-bold py-3 pr-4 pl-12 rounded-2xl border-2 border-gray-200 focus:border-tiale-azul focus:bg-tiale-azul/5 outline-none transition-all placeholder-gray-400"
              />
            </div>

            {/* Data de Nascimento */}
            <div className="relative group">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                <Calendar className="text-gray-400 group-focus-within:text-tiale-azul transition-colors" size={20} />
              </div>
              <input 
                type="date" name="dataNascimento" required value={form.dataNascimento} onChange={handleChange}
                className="w-full bg-gray-50 text-gray-800 font-bold py-3 pr-4 pl-12 rounded-2xl border-2 border-gray-200 focus:border-tiale-azul focus:bg-tiale-azul/5 outline-none transition-all text-gray-500"
              />
            </div>

            {/* Nome do Responsável */}
            <div className="relative group">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                <Users className="text-gray-400 group-focus-within:text-tiale-azul transition-colors" size={20} />
              </div>
              <input 
                type="text" name="nomeResponsavel" required value={form.nomeResponsavel} onChange={handleChange}
                placeholder={t('nomeResponsavel') || 'Nome do Responsável'}
                className="w-full bg-gray-50 text-gray-800 font-bold py-3 pr-4 pl-12 rounded-2xl border-2 border-gray-200 focus:border-tiale-azul focus:bg-tiale-azul/5 outline-none transition-all placeholder-gray-400"
              />
            </div>

            {/* CPF do Responsável */}
            <div className="relative group">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                <CreditCard className="text-gray-400 group-focus-within:text-tiale-azul transition-colors" size={20} />
              </div>
              <input 
                type="text" name="cpfResponsavel" required value={form.cpfResponsavel} onChange={handleChange}
                placeholder={t('cpf') || 'CPF do Responsável'}
                className="w-full bg-gray-50 text-gray-800 font-bold py-3 pr-4 pl-12 rounded-2xl border-2 border-gray-200 focus:border-tiale-azul focus:bg-tiale-azul/5 outline-none transition-all placeholder-gray-400"
              />
            </div>
          </div>

          <hr className="border-gray-100 my-4" />

          {/* E-mail */}
          <div className="relative group">
            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
              <Mail className="text-gray-400 group-focus-within:text-tiale-azul transition-colors" size={20} />
            </div>
            <input 
              type="email" name="email" required value={form.email} onChange={handleChange}
              placeholder={t('placeholderEmail') || 'Seu e-mail'}
              className="w-full bg-gray-50 text-gray-800 font-bold py-3 pr-4 pl-12 rounded-2xl border-2 border-gray-200 focus:border-tiale-azul focus:bg-tiale-azul/5 outline-none transition-all placeholder-gray-400"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
            {/* Senha */}
            <div className="relative group">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                <Lock className="text-gray-400 group-focus-within:text-tiale-azul transition-colors" size={20} />
              </div>
              <input 
                type={mostrarSenha ? "text" : "password"} name="senha" required value={form.senha} onChange={handleChange}
                placeholder={t('placeholderSenha') || 'Sua senha'}
                className="w-full bg-gray-50 text-gray-800 font-bold py-3 pr-12 pl-12 rounded-2xl border-2 border-gray-200 focus:border-tiale-azul focus:bg-tiale-azul/5 outline-none transition-all placeholder-gray-400"
              />
            </div>

            {/* Confirmar Senha */}
            <div className="relative group">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                <Lock className="text-gray-400 group-focus-within:text-tiale-azul transition-colors" size={20} />
              </div>
              <input 
                type={mostrarSenha ? "text" : "password"} name="confirmarSenha" required value={form.confirmarSenha} onChange={handleChange}
                placeholder={t('senhaConfirmar') || 'Confirme sua senha'}
                className="w-full bg-gray-50 text-gray-800 font-bold py-3 pr-12 pl-12 rounded-2xl border-2 border-gray-200 focus:border-tiale-azul focus:bg-tiale-azul/5 outline-none transition-all placeholder-gray-400"
              />
              <button
                type="button" onClick={() => setMostrarSenha(!mostrarSenha)}
                className="absolute inset-y-0 right-0 pr-4 flex items-center text-gray-400 hover:text-gray-600 transition-colors"
              >
                {mostrarSenha ? <EyeOff size={20} /> : <Eye size={20} />}
              </button>
            </div>
          </div>

          {/* 🔥 TERMO DE CONSENTIMENTO LGPD */}
          <div className="bg-blue-50/50 p-4 rounded-xl border border-blue-100 flex items-start gap-3 mt-4">
            <input 
              type="checkbox" 
              name="aceiteLGPD" 
              id="aceiteLGPD" 
              required 
              checked={form.aceiteLGPD} 
              onChange={handleChange}
              className="mt-1 w-5 h-5 accent-tiale-azul cursor-pointer"
            />
            <label htmlFor="aceiteLGPD" className="text-sm font-bold text-gray-600 cursor-pointer">
              <span className="flex items-center gap-1 text-tiale-azul mb-1"><ShieldCheck size={16}/> Proteção Infantil (LGPD)</span>
              Declaro ser o pai, mãe ou responsável legal do aluno e consinto com o tratamento dos dados pessoais acima fornecidos, exclusivamente para fins educacionais e de acesso à plataforma, conforme as diretrizes da Lei nº 13.709/2018 (Lei Geral de Proteção de Dados - LGPD).
            </label>
          </div>

          {/* Botão de Cadastrar */}
          <button 
            type="submit" disabled={carregando}
            className="w-full mt-6 bg-tiale-rosa hover:bg-tiale-rosaescuro hover:brightness-110 text-white font-black py-4 rounded-2xl text-xl border-b-4 border-tiale-rosaescuro active:border-b-0 active:translate-y-1 transition-all disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            {carregando ? (
              <>
                <Loader2 className="animate-spin" size={28} />
                <span>Cadastrando...</span>
              </>
            ) : (
              t('btnCadastrar') || 'Cadastrar'
            )}
          </button>

        </form>
        
        <div className="mt-6 pt-4 border-t-2 border-gray-100 text-center">
          <p className="text-gray-500 font-bold mb-3">{t('jaTemConta') || 'Já tem uma conta?'}</p>
          <button 
            onClick={() => router.push('/login')}
            type="button" 
            className="w-full bg-white text-tiale-azul border-2 border-gray-200 border-b-4 hover:bg-gray-50 font-black py-3 rounded-2xl text-lg active:border-b-2 active:translate-y-[2px] transition-all"
          >
            Fazer login
          </button>
        </div>

      </div>
    </main>
  );
}