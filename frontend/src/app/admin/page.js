'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import api from '../../services/api';
import { 
  ArrowLeft, Video, PenTool, BookOpen, 
  CheckCircle, Plus, Save, PlayCircle, 
  Layers, BarChart3, Loader2, FileText,
  Trash2, Link, Users, FileEdit, Edit2, 
  UserPlus, UserMinus, AlertOctagon, Check, ClipboardCheck
} from 'lucide-react';

export default function PainelProfessor() {
  const router = useRouter();
  const [usuario, setUsuario] = useState(null);
  const [materias, setMaterias] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [abaAtiva, setAbaAtiva] = useState('modulos');
  const [salvando, setSalvando] = useState(false);

  // 🔥 1. SISTEMA DE AVISOS BONITOS (TOAST)
  const [notificacao, setNotificacao] = useState(null);

  const mostrarAviso = (mensagem, tipo = 'sucesso') => {
    setNotificacao({ mensagem, tipo });
    setTimeout(() => setNotificacao(null), 4000); 
  };

  // Filtros em Cascata
  const [materiaId, setMateriaId] = useState('');
  const [moduloId, setModuloId] = useState('');
  const [aulaId, setAulaId] = useState('');

  // 1. Módulos
  const [modTitulo, setModTitulo] = useState('');
  const [modAno, setModAno] = useState('');

  // 2. Aulas
  const [aulaTitulo, setAulaTitulo] = useState('');
  const [aulaVideo, setAulaVideo] = useState('');
  const [aulaConteudo, setAulaConteudo] = useState('');
  const [aulaMaterialUrl, setAulaMaterialUrl] = useState(''); 
  const [aulaOrdem, setAulaOrdem] = useState(1); 

  // 3. Exercícios
  const [exEnunciado, setExEnunciado] = useState('');
  const [exPontos, setExPontos] = useState(10);
  const [exDificuldade, setExDificuldade] = useState(1);
  const [opcaoA, setOpcaoA] = useState('');
  const [opcaoB, setOpcaoB] = useState('');
  const [opcaoC, setOpcaoC] = useState('');
  const [opcaoD, setOpcaoD] = useState('');
  const [correta, setCorreta] = useState('A');

  // 4. Simulados
  const [simTitulo, setSimTitulo] = useState('');
  const [simAno, setSimAno] = useState('');
  const [simNivel, setSimNivel] = useState('MEDIO');
  const [simMateriaId, setSimMateriaId] = useState('');
  const [simModuloId, setSimModuloId] = useState('');
  const [simAulaId, setSimAulaId] = useState('');
  const [exerciciosDaAula, setExerciciosDaAula] = useState([]);
  const [exerciciosSelecionados, setExerciciosSelecionados] = useState([]);

  // 5. Redações (CRIAR PROPOSTA)
  const [redTitulo, setRedTitulo] = useState('');
  const [redDescricao, setRedDescricao] = useState('');
  const [redCriterios, setRedCriterios] = useState('');
  const [redLinhas, setRedLinhas] = useState(30);

  // 🔥 6. NOVO: CORREÇÃO DE REDAÇÕES
  const [entregasRedacao, setEntregasRedacao] = useState([]);
  const [redacaoParaCorrigir, setRedacaoParaCorrigir] = useState(null);
  const [notaRedacao, setNotaRedacao] = useState('');
  const [comentarioRedacao, setComentarioRedacao] = useState('');

  // 7. Turmas e Matrículas
  const [turmas, setTurmas] = useState([]);
  const [turmaNome, setTurmaNome] = useState('');
  const [turmaAno, setTurmaAno] = useState('');
  const [editandoTurma, setEditandoTurma] = useState(null);
  const [turmaSelecionada, setTurmaSelecionada] = useState(null); 
  const [alunosTurma, setAlunosTurma] = useState([]); 
  const [alunoParaAdicionar, setAlunoParaAdicionar] = useState('');

  const [alunos, setAlunos] = useState([]);

  const carregarDados = async () => {
    try {
      const respUser = await api.get('/usuarios/me');
      
      if (respUser.data.papel !== 'PROFESSOR' && respUser.data.papel !== 'ADMIN') {
        router.push('/dashboard');
        return;
      }
      setUsuario(respUser.data);

      const [respMaterias, respAlunos, respTurmas] = await Promise.all([
        api.get('/conteudo/materias'),
        api.get('/usuarios/alunos').catch(() => ({ data: [] })),
        api.get('/turmas').catch(() => ({ data: [] }))
      ]);

      setMaterias(respMaterias.data);
      setAlunos(respAlunos.data);
      setTurmas(respTurmas.data);

    } catch (error) {
      console.error('Erro ao carregar dados do painel:', error);
      router.push('/login');
    } finally {
      setCarregando(false);
    }
  };

  useEffect(() => { carregarDados(); }, []);

  const carregarTurmas = async () => {
    try {
      const resp = await api.get('/turmas');
      setTurmas(resp.data);
    } catch (e) { console.error('Erro ao recarregar turmas'); }
  };

  useEffect(() => {
    if (simAulaId) {
      api.get(`/exercicios/aula/${simAulaId}`)
         .then(res => setExerciciosDaAula(res.data))
         .catch(() => setExerciciosDaAula([]));
    } else {
      setExerciciosDaAula([]);
    }
  }, [simAulaId]);

  const toggleExercicio = (id) => {
    setExerciciosSelecionados(prev => 
      prev.includes(id) ? prev.filter(eId => eId !== id) : [...prev, id]
    );
  };

  // --- REQUISIÇÕES PARA O BACKEND ---

  const criarModulo = async (e) => {
    e.preventDefault(); setSalvando(true);
    try {
      await api.post('/conteudo/modulos', { materia_id: materiaId, titulo: modTitulo, ano: Number(modAno), ordem: 1 });
      mostrarAviso('Módulo criado com sucesso!');
      setModTitulo(''); setModAno(''); carregarDados();
    } catch (error) { mostrarAviso('Erro ao criar módulo.', 'erro'); } finally { setSalvando(false); }
  };

  const deletarModulo = async (id) => {
    if(!window.confirm("Deseja apagar este módulo e todas as aulas dentro dele?")) return;
    try {
      await api.delete(`/conteudo/modulos/${id}`);
      mostrarAviso('Módulo apagado.'); carregarDados();
    } catch (error) { mostrarAviso('Erro ao apagar módulo.', 'erro'); }
  };

  const criarAula = async (e) => {
    e.preventDefault(); setSalvando(true);
    try {
      await api.post('/aulas', { modulo_id: moduloId, titulo: aulaTitulo, video_url: aulaVideo, descricao: aulaConteudo, material_url: aulaMaterialUrl, ordem: Number(aulaOrdem) });
      mostrarAviso('Aula publicada com sucesso!');
      setAulaTitulo(''); setAulaVideo(''); setAulaConteudo(''); setAulaMaterialUrl(''); setAulaOrdem(1);
      carregarDados();
    } catch (error) { mostrarAviso('Erro ao publicar aula.', 'erro'); } finally { setSalvando(false); }
  };

  const deletarAula = async (id) => {
    if(!window.confirm("Deseja apagar esta aula?")) return;
    try {
      await api.delete(`/aulas/${id}`);
      mostrarAviso('Aula apagada.'); carregarDados();
    } catch (error) { mostrarAviso('Erro ao apagar aula.', 'erro'); }
  };

  const criarExercicio = async (e) => {
    e.preventDefault(); setSalvando(true);
    try {
      const opcoesArray = [
        { id: 'A', texto: opcaoA, correta: correta === 'A' },
        { id: 'B', texto: opcaoB, correta: correta === 'B' },
        { id: 'C', texto: opcaoC, correta: correta === 'C' },
        { id: 'D', texto: opcaoD, correta: correta === 'D' }
      ];
      await api.post('/exercicios', { aula_id: aulaId, tipo: 'MULTIPLA_ESCOLHA', enunciado: exEnunciado, dificuldade: Number(exDificuldade), pontos_xp: Number(exPontos), opcoes: opcoesArray });
      mostrarAviso('Exercício adicionado!');
      setExEnunciado(''); setOpcaoA(''); setOpcaoB(''); setOpcaoC(''); setOpcaoD(''); setCorreta('A');
      carregarDados();
    } catch (error) { mostrarAviso('Erro ao criar exercício.', 'erro'); } finally { setSalvando(false); }
  };

  const criarSimulado = async (e) => {
    e.preventDefault();
    if (exerciciosSelecionados.length === 0) {
      mostrarAviso('Selecione pelo menos um exercício no Banco de Questões!', 'erro'); return;
    }
    setSalvando(true);
    try {
      await api.post('/simulados', { titulo: simTitulo, ano: Number(simAno), materia_id: simMateriaId, nivel: simNivel, exercicios_ids: exerciciosSelecionados });
      mostrarAviso('Simulado publicado com sucesso!');
      setSimTitulo(''); setSimAno(''); setSimMateriaId(''); setSimModuloId(''); setSimAulaId(''); 
      setExerciciosSelecionados([]); setExerciciosDaAula([]);
    } catch (error) { 
      if (error.response && error.response.data && error.response.data.error) {
        mostrarAviso(`Erro: ${error.response.data.error}`, 'erro');
      } else { mostrarAviso('Erro interno ao criar simulado.', 'erro'); }
    } finally { setSalvando(false); }
  };

  const criarRedacao = async (e) => {
    e.preventDefault(); setSalvando(true);
    try {
      await api.post('/redacoes/tema', { titulo: redTitulo, descricao: redDescricao, criterios: redCriterios, limite_linhas: Number(redLinhas) });
      mostrarAviso('Proposta de redação publicada para os alunos!');
      setRedTitulo(''); setRedDescricao(''); setRedCriterios(''); setRedLinhas(30);
    } catch (error) { mostrarAviso('Erro ao publicar redação.', 'erro'); } finally { setSalvando(false); }
  };

  // 🔥 NOVO: REQUISIÇÕES DE CORREÇÃO DE REDAÇÃO
  const buscarEntregasRedacao = async () => {
    try {
      const resp = await api.get('/redacoes/entregas');
      setEntregasRedacao(resp.data);
    } catch (error) {
      console.error("Erro ao buscar redações entregues", error);
    }
  };

  const salvarCorrecaoRedacao = async (e) => {
    e.preventDefault(); setSalvando(true);
    try {
      await api.put(`/redacoes/entregas/${redacaoParaCorrigir.id}/corrigir`, {
        nota: Number(notaRedacao),
        feedback: comentarioRedacao
      });
      mostrarAviso('Nota e Comentário salvos com sucesso!');
      setRedacaoParaCorrigir(null);
      setNotaRedacao('');
      setComentarioRedacao('');
      buscarEntregasRedacao(); // Recarrega a lista
    } catch (error) {
      mostrarAviso('Erro ao salvar a nota.', 'erro');
    } finally {
      setSalvando(false);
    }
  };

  // Chama a busca de entregas sempre que a aba de correção for ativada
  useEffect(() => {
    if (abaAtiva === 'correcao_redacoes') {
      buscarEntregasRedacao();
    }
  }, [abaAtiva]);


  const salvarTurma = async (e) => {
    e.preventDefault(); setSalvando(true);
    try {
      if (editandoTurma) {
        await api.put(`/turmas/${editandoTurma.id}`, { nome: turmaNome, ano_letivo: Number(turmaAno) });
        mostrarAviso('Turma atualizada!'); setEditandoTurma(null);
      } else {
        await api.post('/turmas', { nome: turmaNome, ano_letivo: Number(turmaAno) });
        mostrarAviso('Turma criada com sucesso!');
      }
      setTurmaNome(''); setTurmaAno(''); carregarTurmas(); 
    } catch (error) { mostrarAviso('Erro ao salvar turma.', 'erro'); } finally { setSalvando(false); }
  };

  const deletarTurma = async (id) => {
    if(!window.confirm("ATENÇÃO: Deseja apagar esta turma e remover todos os alunos dela?")) return;
    try {
      await api.delete(`/turmas/${id}`);
      mostrarAviso('Turma apagada!'); carregarTurmas();
    } catch (error) { mostrarAviso('Erro ao apagar turma.', 'erro'); }
  };

  const abrirTurma = async (turma) => { setTurmaSelecionada(turma); buscarAlunosDaTurma(turma.id); };
  const buscarAlunosDaTurma = async (id) => { try { const resp = await api.get(`/turmas/${id}/alunos`); setAlunosTurma(resp.data); } catch (error) {} };

  const adicionarAlunoNaTurma = async () => {
    if(!alunoParaAdicionar) return;
    try {
      await api.post(`/turmas/${turmaSelecionada.id}/matricular`, { aluno_id: alunoParaAdicionar });
      setAlunoParaAdicionar(''); buscarAlunosDaTurma(turmaSelecionada.id); mostrarAviso('Aluno matriculado com sucesso!');
    } catch (error) { mostrarAviso('Erro ao adicionar aluno.', 'erro'); }
  };

  const removerAlunoDaTurma = async (alunoId) => {
    if(!window.confirm("Remover este aluno da turma?")) return;
    try {
      await api.delete(`/turmas/${turmaSelecionada.id}/alunos/${alunoId}`);
      buscarAlunosDaTurma(turmaSelecionada.id); mostrarAviso('Aluno removido da turma.');
    } catch (error) { mostrarAviso('Erro ao remover aluno.', 'erro'); }
  };

  const alunosDisponiveis = alunos.filter(a => !alunosTurma.some(at => at.id === a.id));
  const modulosDaMateriaSelecionada = materias.find(m => m.id === materiaId)?.modulos || [];
  const aulasDoModuloSelecionado = modulosDaMateriaSelecionada.find(m => m.id === moduloId)?.aulas || [];

  const modulosSimulado = materias.find(m => m.id === simMateriaId)?.modulos || [];
  const aulasSimulado = modulosSimulado.find(m => m.id === simModuloId)?.aulas || [];

  if (carregando) return <div className="min-h-screen bg-tiale-fundo flex items-center justify-center"><Loader2 className="animate-spin w-16 h-16 text-tiale-azul" /></div>;

  return (
    <div className="min-h-screen bg-tiale-fundo font-sans pb-24 relative">
      
      {/* A TELINHA BONITINHA (TOAST) PARA NOTIFICAÇÕES GLOBAIS */}
      {notificacao && (
        <div className="fixed top-8 left-1/2 transform -translate-x-1/2 z-[100] animate-fade-in">
          <div className={`flex items-center gap-3 px-6 py-4 rounded-2xl shadow-2xl border-b-4 ${notificacao.tipo === 'sucesso' ? 'bg-emerald-50 text-emerald-700 border-emerald-500' : 'bg-red-50 text-red-700 border-red-500'}`}>
            {notificacao.tipo === 'sucesso' ? <CheckCircle size={28} className="text-emerald-500" /> : <AlertOctagon size={28} className="text-red-500" />}
            <span className="font-black text-lg">{notificacao.mensagem}</span>
          </div>
        </div>
      )}

      <header className="bg-slate-900 text-white border-b-4 border-slate-800 sticky top-0 z-40 shadow-lg">
        <div className="max-w-7xl mx-auto px-4 h-24 flex items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <button onClick={() => router.push('/dashboard')} className="w-12 h-12 bg-slate-800 hover:bg-slate-700 rounded-full flex items-center justify-center transition-colors">
              <ArrowLeft size={24} strokeWidth={3} />
            </button>
            <div>
              <p className="text-sm font-bold text-tiale-amarelo uppercase tracking-wide">Centro de Comando</p>
              <h1 className="text-2xl font-black">Painel do Professor</h1>
            </div>
          </div>
          <div className="hidden md:flex items-center gap-3 bg-slate-800 px-4 py-2 rounded-2xl border-2 border-slate-700">
            <div className="w-8 h-8 bg-tiale-azul rounded-full flex items-center justify-center font-black">{usuario?.nome.charAt(0)}</div>
            <span className="font-bold">Prof. {usuario?.nome.split(' ')[0]}</span>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto p-4 md:p-6 mt-6 flex flex-col lg:flex-row gap-8">
        
        {/* MENU LATERAL */}
        <aside className="w-full lg:w-72 flex-shrink-0 space-y-3">
          <p className="text-xs font-black text-gray-400 uppercase tracking-widest pl-2 mb-2">Conteúdo</p>
          <button onClick={() => setAbaAtiva('modulos')} className={`w-full flex items-center gap-3 p-4 rounded-2xl font-black text-lg transition-all border-2 border-b-[6px] ${abaAtiva === 'modulos' ? 'bg-indigo-500 text-white border-indigo-700' : 'bg-white text-gray-500 border-gray-200 hover:border-indigo-500 hover:text-indigo-500 active:translate-y-[4px] active:border-b-2'}`}><Layers size={24} /> Módulos</button>
          <button onClick={() => setAbaAtiva('aulas')} className={`w-full flex items-center gap-3 p-4 rounded-2xl font-black text-lg transition-all border-2 border-b-[6px] ${abaAtiva === 'aulas' ? 'bg-tiale-azul text-white border-tiale-azulescuro' : 'bg-white text-gray-500 border-gray-200 hover:border-tiale-azul hover:text-tiale-azul active:translate-y-[4px] active:border-b-2'}`}><Video size={24} /> Aulas & Anexos</button>
          <button onClick={() => setAbaAtiva('exercicios')} className={`w-full flex items-center gap-3 p-4 rounded-2xl font-black text-lg transition-all border-2 border-b-[6px] ${abaAtiva === 'exercicios' ? 'bg-tiale-rosa text-white border-tiale-rosaescuro' : 'bg-white text-gray-500 border-gray-200 hover:border-tiale-rosa hover:text-tiale-rosa active:translate-y-[4px] active:border-b-2'}`}><PenTool size={24} /> Exercícios</button>
          <button onClick={() => setAbaAtiva('simulados')} className={`w-full flex items-center gap-3 p-4 rounded-2xl font-black text-lg transition-all border-2 border-b-[6px] ${abaAtiva === 'simulados' ? 'bg-tiale-amarelo text-tiale-amareloescuro border-tiale-amareloescuro' : 'bg-white text-gray-500 border-gray-200 hover:border-tiale-amarelo hover:text-tiale-amareloescuro active:translate-y-[4px] active:border-b-2'}`}><BookOpen size={24} /> Simulados</button>
          
          <p className="text-xs font-black text-gray-400 uppercase tracking-widest pl-2 mt-6 mb-2">Gestão</p>
          <button onClick={() => { setAbaAtiva('turmas'); setTurmaSelecionada(null); }} className={`w-full flex items-center gap-3 p-4 rounded-2xl font-black text-lg transition-all border-2 border-b-[6px] ${abaAtiva === 'turmas' ? 'bg-orange-500 text-white border-orange-700' : 'bg-white text-gray-500 border-gray-200 hover:border-orange-500 hover:text-orange-500 active:translate-y-[4px] active:border-b-2'}`}><Users size={24} /> Turmas</button>
          <button onClick={() => setAbaAtiva('progresso')} className={`w-full flex items-center gap-3 p-4 rounded-2xl font-black text-lg transition-all border-2 border-b-[6px] ${abaAtiva === 'progresso' ? 'bg-emerald-500 text-white border-emerald-700' : 'bg-white text-gray-500 border-gray-200 hover:border-emerald-500 hover:text-emerald-500 active:translate-y-[4px] active:border-b-2'}`}><BarChart3 size={24} /> Progresso Real</button>
          
          <p className="text-xs font-black text-gray-400 uppercase tracking-widest pl-2 mt-6 mb-2">Produção Textual</p>
          <button onClick={() => setAbaAtiva('redacoes')} className={`w-full flex items-center gap-3 p-4 rounded-2xl font-black text-lg transition-all border-2 border-b-[6px] ${abaAtiva === 'redacoes' ? 'bg-purple-500 text-white border-purple-700' : 'bg-white text-gray-500 border-gray-200 hover:border-purple-500 hover:text-purple-500 active:translate-y-[4px] active:border-b-2'}`}><FileEdit size={24} /> Criar Proposta</button>
          <button onClick={() => setAbaAtiva('correcao_redacoes')} className={`w-full flex items-center gap-3 p-4 rounded-2xl font-black text-lg transition-all border-2 border-b-[6px] ${abaAtiva === 'correcao_redacoes' ? 'bg-[#ff6b6b] text-white border-[#d84b4b]' : 'bg-white text-gray-500 border-gray-200 hover:border-[#ff6b6b] hover:text-[#ff6b6b] active:translate-y-[4px] active:border-b-2'}`}><ClipboardCheck size={24} /> Corrigir Entregas</button>
        </aside>

        <div className="flex-1">
          
          {/* ABA MÓDULOS */}
          {abaAtiva === 'modulos' && (
             <div className="bg-white rounded-[2rem] p-6 md:p-8 border-2 border-gray-100 shadow-sm animate-fade-in">
               <div className="flex items-center gap-3 mb-8 border-b-2 border-gray-100 pb-6">
                 <div className="bg-indigo-100 p-3 rounded-2xl"><Layers className="text-indigo-600" size={32} /></div>
                 <div><h2 className="text-2xl font-black text-gray-800">Módulos de Estudo</h2><p className="text-gray-500 font-bold">Crie "caixas" para organizar as aulas.</p></div>
               </div>
               
               <form onSubmit={criarModulo} className="space-y-6 bg-gray-50 p-6 rounded-2xl border-2 border-gray-100">
                 <div>
                   <label className="block text-gray-700 font-black mb-2">Matéria Base</label>
                   <select required value={materiaId} onChange={(e) => setMateriaId(e.target.value)} className="w-full bg-white text-gray-800 font-bold p-4 rounded-xl border-2 border-gray-200 outline-none">
                     <option value="">-- Escolha --</option>
                     {materias.map(m => <option key={m.id} value={m.id}>{m.nome}</option>)}
                   </select>
                 </div>
                 <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                   <div><label className="block text-gray-700 font-black mb-2">Nome do Módulo</label><input type="text" required value={modTitulo} onChange={(e) => setModTitulo(e.target.value)} className="w-full bg-white text-gray-800 font-bold p-4 rounded-xl border-2 border-gray-200 outline-none" /></div>
                   <div><label className="block text-gray-700 font-black mb-2">Ano Letivo (Série)</label><input type="number" required value={modAno} onChange={(e) => setModAno(e.target.value)} className="w-full bg-white text-gray-800 font-bold p-4 rounded-xl border-2 border-gray-200 outline-none" /></div>
                 </div>
                 <div className="pt-2 flex justify-end"><button type="submit" disabled={salvando} className="bg-indigo-500 text-white font-black py-3 px-8 rounded-xl text-lg border-b-4 border-indigo-700 active:border-b-0 active:translate-y-1">{salvando ? 'Salvando...' : 'Criar Módulo'}</button></div>
               </form>

               {materiaId && (
                 <div className="mt-8">
                   <h3 className="text-lg font-black text-gray-800 mb-4">Módulos Existentes:</h3>
                   <div className="space-y-3">
                     {modulosDaMateriaSelecionada.map(modulo => (
                       <div key={modulo.id} className="flex justify-between items-center p-4 border-2 border-gray-100 rounded-xl bg-white hover:border-indigo-100 transition-colors">
                         <span className="font-bold text-gray-700">{modulo.titulo} ({modulo.ano}º Ano)</span>
                         <button onClick={() => deletarModulo(modulo.id)} className="text-red-400 hover:text-red-600 p-2"><Trash2 size={20}/></button>
                       </div>
                     ))}
                   </div>
                 </div>
               )}
             </div>
          )}

          {/* ABA AULAS */}
          {abaAtiva === 'aulas' && (
             <div className="bg-white rounded-[2rem] p-6 md:p-8 border-2 border-gray-100 shadow-sm animate-fade-in">
               <div className="flex items-center gap-3 mb-8 border-b-2 border-gray-100 pb-6">
                 <div className="bg-tiale-azul/10 p-3 rounded-2xl"><Video className="text-tiale-azul" size={32} /></div>
                 <div><h2 className="text-2xl font-black text-gray-800">Publicar Nova Aula</h2><p className="text-gray-500 font-bold">Adicione o vídeo e materiais em PDF.</p></div>
               </div>

               <form onSubmit={criarAula} className="space-y-6 bg-gray-50 p-6 rounded-2xl border-2 border-gray-100">
                 <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                   <div>
                     <label className="block text-gray-700 font-black mb-2 text-sm">Matéria</label>
                     <select required value={materiaId} onChange={(e) => { setMateriaId(e.target.value); setModuloId(''); }} className="w-full bg-white text-gray-800 font-bold p-3 rounded-xl border-2 border-gray-200 outline-none">
                       <option value="">-- Escolha --</option>{materias.map(m => <option key={m.id} value={m.id}>{m.nome}</option>)}
                     </select>
                   </div>
                   <div>
                     <label className="block text-gray-700 font-black mb-2 text-sm">Módulo</label>
                     <select required disabled={!materiaId} value={moduloId} onChange={(e) => setModuloId(e.target.value)} className="w-full bg-white text-gray-800 font-bold p-3 rounded-xl border-2 border-gray-200 outline-none disabled:opacity-50">
                       <option value="">-- Escolha --</option>{modulosDaMateriaSelecionada.map(m => <option key={m.id} value={m.id}>{m.titulo}</option>)}
                     </select>
                   </div>
                 </div>
                 
                 <div><label className="block text-gray-700 font-black mb-2">Título da Aula</label><input type="text" required value={aulaTitulo} onChange={(e) => setAulaTitulo(e.target.value)} className="w-full bg-white text-gray-800 font-bold p-4 rounded-xl border-2 border-gray-200 outline-none" /></div>
                 
                 <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div><label className="block text-gray-700 font-black mb-2">Link do Vídeo (YouTube)</label><input type="url" value={aulaVideo} onChange={(e) => setAulaVideo(e.target.value)} className="w-full bg-white text-gray-800 font-bold p-4 rounded-xl border-2 border-gray-200 outline-none" /></div>
                  <div><label className="block text-gray-700 font-black mb-2">Ordem da Aula</label><input type="number" min="1" required value={aulaOrdem} onChange={(e) => setAulaOrdem(e.target.value)} className="w-full bg-white text-gray-800 font-bold p-4 rounded-xl border-2 border-gray-200 outline-none" /></div>
                 </div>

                 <div>
                   <label className="block text-gray-700 font-black mb-2">Link de Material de Apoio (PDF, Drive) <Link size={16} className="inline text-gray-400"/></label>
                   <input type="url" placeholder="https://..." value={aulaMaterialUrl} onChange={(e) => setAulaMaterialUrl(e.target.value)} className="w-full bg-white text-gray-800 font-bold p-4 rounded-xl border-2 border-gray-200 outline-none" />
                 </div>

                 <div><label className="block text-gray-700 font-black mb-2">Resumo / Conteúdo</label><textarea rows="3" value={aulaConteudo} onChange={(e) => setAulaConteudo(e.target.value)} className="w-full bg-white text-gray-800 font-bold p-4 rounded-xl border-2 border-gray-200 outline-none resize-none"></textarea></div>
                 <div className="pt-2 flex justify-end"><button type="submit" disabled={salvando || !moduloId} className="bg-tiale-azul text-white font-black py-3 px-8 rounded-xl text-lg border-b-4 border-tiale-azulescuro active:border-b-0 active:translate-y-1">{salvando ? 'Salvando...' : 'Publicar Aula'}</button></div>
               </form>
             </div>
          )}

          {/* ABA EXERCÍCIOS */}
          {abaAtiva === 'exercicios' && (
            <div className="bg-white rounded-[2rem] p-6 md:p-8 border-2 border-gray-100 shadow-sm animate-fade-in">
              <div className="flex items-center gap-3 mb-8 border-b-2 border-gray-100 pb-6">
                <div className="bg-tiale-rosa/10 p-3 rounded-2xl"><PenTool className="text-tiale-rosa" size={32} /></div>
                <div><h2 className="text-2xl font-black text-gray-800">Criar Exercício para Aula</h2><p className="text-gray-500 font-bold">Vincule perguntas com alternativas.</p></div>
              </div>
              <form onSubmit={criarExercicio} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 bg-gray-50 p-4 rounded-2xl border-2 border-gray-100">
                  <div>
                    <label className="block text-gray-700 font-black mb-2 text-xs uppercase">1. Matéria</label>
                    <select required value={materiaId} onChange={(e) => { setMateriaId(e.target.value); setModuloId(''); setAulaId(''); }} className="w-full text-gray-800 font-bold p-3 rounded-xl border-2 border-gray-200 outline-none text-sm"><option value="">Escolha...</option>{materias.map(m => <option key={m.id} value={m.id}>{m.nome}</option>)}</select>
                  </div>
                  <div>
                    <label className="block text-gray-700 font-black mb-2 text-xs uppercase">2. Módulo</label>
                    <select required disabled={!materiaId} value={moduloId} onChange={(e) => { setModuloId(e.target.value); setAulaId(''); }} className="w-full text-gray-800 font-bold p-3 rounded-xl border-2 border-gray-200 outline-none disabled:opacity-50 text-sm"><option value="">Escolha...</option>{modulosDaMateriaSelecionada.map(m => <option key={m.id} value={m.id}>{m.titulo}</option>)}</select>
                  </div>
                  <div>
                    <label className="block text-gray-700 font-black mb-2 text-xs uppercase">3. Aula Alvo</label>
                    <select required disabled={!moduloId} value={aulaId} onChange={(e) => setAulaId(e.target.value)} className="w-full text-gray-800 font-bold p-3 rounded-xl border-2 border-gray-200 outline-none disabled:opacity-50 text-sm"><option value="">Escolha a Aula...</option>{aulasDoModuloSelecionado.map(a => <option key={a.id} value={a.id}>{a.titulo}</option>)}</select>
                  </div>
                </div>

                <div>
                  <label className="block text-gray-700 font-black mb-2">Enunciado da Questão</label>
                  <textarea rows="3" required value={exEnunciado} onChange={(e) => setExEnunciado(e.target.value)} className="w-full bg-gray-50 text-gray-800 font-bold p-4 rounded-2xl border-2 border-gray-200 outline-none resize-none"></textarea>
                </div>

                <div className="bg-gray-50 p-6 rounded-2xl border-2 border-gray-100 space-y-4">
                  <label className="block text-gray-800 font-black mb-4">Alternativas e Resposta Correta</label>
                  {['A', 'B', 'C', 'D'].map((letra) => (
                    <div key={letra} className="flex items-center gap-4">
                      <div className="flex items-center justify-center">
                        <input type="radio" name="correta" value={letra} checked={correta === letra} onChange={() => setCorreta(letra)} className="w-6 h-6 text-tiale-rosa cursor-pointer"/>
                      </div>
                      <div className="flex-1 flex items-center relative">
                        <span className="absolute left-4 font-black text-gray-400">{letra})</span>
                        <input type="text" placeholder={`Alternativa ${letra}`} required value={letra === 'A' ? opcaoA : letra === 'B' ? opcaoB : letra === 'C' ? opcaoC : opcaoD} onChange={(e) => letra === 'A' ? setOpcaoA(e.target.value) : letra === 'B' ? setOpcaoB(e.target.value) : letra === 'C' ? setOpcaoC(e.target.value) : setOpcaoD(e.target.value)} className={`w-full font-bold p-3 pl-10 rounded-xl border-2 outline-none ${correta === letra ? 'bg-green-50 border-green-400 text-green-900' : 'bg-white border-gray-200 text-gray-800 focus:border-tiale-rosa'}`}/>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div><label className="block text-gray-700 font-black mb-2">Nível (1 a 5)</label><input type="number" min="1" max="5" required value={exDificuldade} onChange={(e) => setExDificuldade(e.target.value)} className="w-full bg-gray-50 text-gray-800 font-bold p-4 rounded-2xl border-2 border-gray-200 outline-none" /></div>
                  <div><label className="block text-gray-700 font-black mb-2">Recompensa em XP ⚡</label><input type="number" min="10" step="10" required value={exPontos} onChange={(e) => setExPontos(e.target.value)} className="w-full bg-tiale-amarelo/10 text-tiale-amareloescuro font-black p-4 rounded-2xl border-2 border-tiale-amarelo/30 outline-none" /></div>
                </div>

                <div className="pt-4 flex justify-end">
                  <button type="submit" disabled={salvando || !aulaId} className="bg-tiale-rosa text-white font-black py-4 px-8 rounded-2xl text-xl border-b-4 border-tiale-rosaescuro disabled:opacity-50">
                    {salvando ? 'Salvando...' : 'Adicionar Exercício'}
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* ABA SIMULADOS ATUALIZADA (CARRINHO DE COMPRAS) */}
          {abaAtiva === 'simulados' && (
            <div className="bg-white rounded-[2rem] p-6 md:p-8 border-2 border-gray-100 shadow-sm animate-fade-in">
              <div className="flex items-center gap-3 mb-8 border-b-2 border-gray-100 pb-6">
                <div className="bg-tiale-amarelo/20 p-3 rounded-2xl"><BookOpen className="text-tiale-amareloescuro" size={32} /></div>
                <div><h2 className="text-2xl font-black text-gray-800">Montador de Simulados</h2><p className="text-gray-500 font-bold">Agrupe questões reais em um super teste.</p></div>
              </div>
              <form onSubmit={criarSimulado} className="space-y-6">
                
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="col-span-2"><label className="block text-gray-700 font-black mb-2">Título do Simulado</label><input type="text" required value={simTitulo} onChange={(e) => setSimTitulo(e.target.value)} className="w-full bg-gray-50 text-gray-800 font-bold p-4 rounded-2xl border-2 border-gray-200 outline-none" /></div>
                  <div><label className="block text-gray-700 font-black mb-2">Ano Letivo</label><input type="number" required value={simAno} onChange={(e) => setSimAno(e.target.value)} className="w-full bg-gray-50 text-gray-800 font-bold p-4 rounded-2xl border-2 border-gray-200 outline-none" /></div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-4 gap-4 bg-gray-50 p-4 rounded-2xl border-2 border-gray-100">
                  <div>
                    <label className="block text-gray-700 font-black mb-2 text-xs uppercase">Matéria</label>
                    <select required value={simMateriaId} onChange={(e) => { setSimMateriaId(e.target.value); setSimModuloId(''); setSimAulaId(''); }} className="w-full bg-white text-gray-800 font-bold p-3 rounded-xl border-2 border-gray-200 outline-none text-sm">
                      <option value="">Escolha...</option>
                      {materias.map(m => <option key={m.id} value={m.id}>{m.nome}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-gray-700 font-black mb-2 text-xs uppercase">Módulo</label>
                    <select disabled={!simMateriaId} value={simModuloId} onChange={(e) => { setSimModuloId(e.target.value); setSimAulaId(''); }} className="w-full bg-white text-gray-800 font-bold p-3 rounded-xl border-2 border-gray-200 outline-none disabled:opacity-50 text-sm">
                      <option value="">Todos / Escolha...</option>
                      {modulosSimulado.map(m => <option key={m.id} value={m.id}>{m.titulo}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-gray-700 font-black mb-2 text-xs uppercase">Aula (Busca de Questões)</label>
                    <select disabled={!simModuloId} value={simAulaId} onChange={(e) => setSimAulaId(e.target.value)} className="w-full bg-white text-gray-800 font-bold p-3 rounded-xl border-2 border-gray-200 outline-none disabled:opacity-50 text-sm">
                      <option value="">Escolha a Aula...</option>
                      {aulasSimulado.map(a => <option key={a.id} value={a.id}>{a.titulo}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-gray-700 font-black mb-2 text-xs uppercase">Nível do Simulado</label>
                    <select value={simNivel} onChange={(e) => setSimNivel(e.target.value)} className="w-full bg-white text-gray-800 font-bold p-3 rounded-xl border-2 border-gray-200 outline-none text-sm">
                      <option value="FACIL">Fácil</option><option value="MEDIO">Médio</option><option value="DIFICIL">Difícil</option>
                    </select>
                  </div>
                </div>

                {/* BANCO DE QUESTÕES (CARRINHO) */}
                <div className="bg-gray-50 p-6 rounded-2xl border-2 border-gray-100 mt-6">
                  <div className="flex justify-between items-center mb-4">
                    <h3 className="font-black text-gray-800 flex items-center gap-2"><PenTool size={20} className="text-tiale-amareloescuro"/> Banco de Questões da Aula</h3>
                    <div className="bg-tiale-amarelo/20 text-tiale-amareloescuro font-black px-4 py-2 rounded-xl border-2 border-tiale-amarelo/30">
                      {exerciciosSelecionados.length} Selecionadas
                    </div>
                  </div>

                  {!simAulaId ? (
                    <p className="text-gray-400 font-bold text-center py-6">Selecione uma aula acima para buscar as questões.</p>
                  ) : exerciciosDaAula.length === 0 ? (
                    <p className="text-gray-400 font-bold text-center py-6">Nenhum exercício cadastrado nesta aula.</p>
                  ) : (
                    <div className="space-y-3 max-h-80 overflow-y-auto pr-2 custom-scrollbar">
                      {exerciciosDaAula.map((ex, index) => {
                        const selecionado = exerciciosSelecionados.includes(ex.id);
                        return (
                          <div 
                            key={ex.id} 
                            onClick={() => toggleExercicio(ex.id)}
                            className={`flex items-start gap-4 p-4 rounded-xl border-2 cursor-pointer transition-all ${selecionado ? 'bg-tiale-amarelo/10 border-tiale-amarelo/50' : 'bg-white border-gray-200 hover:border-tiale-amarelo/50'}`}
                          >
                            <div className={`w-6 h-6 rounded flex items-center justify-center border-2 mt-1 flex-shrink-0 transition-colors ${selecionado ? 'bg-tiale-amareloescuro border-tiale-amareloescuro text-white' : 'border-gray-300 bg-white'}`}>
                              {selecionado && <Check size={16} strokeWidth={4} />}
                            </div>
                            <div>
                              <span className="text-xs font-black text-gray-400 uppercase">Questão {index + 1}</span>
                              <p className="font-bold text-gray-700 line-clamp-2">{ex.enunciado}</p>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

                <div className="pt-4 flex justify-end">
                  <button type="submit" disabled={salvando || exerciciosSelecionados.length === 0} className="bg-tiale-amarelo text-tiale-amareloescuro font-black py-4 px-8 rounded-2xl text-xl border-2 border-b-[6px] border-tiale-amareloescuro disabled:opacity-50">
                    {salvando ? 'Salvando...' : 'Publicar Simulado'}
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* ABA TURMAS (CRIAR, EDITAR, MATRICULAR) */}
          {abaAtiva === 'turmas' && (
             <div className="bg-white rounded-[2rem] p-6 md:p-8 border-2 border-gray-100 shadow-sm animate-fade-in">
               
               {/* MODO 1: Lista e Criação de Turmas */}
               {!turmaSelecionada ? (
                 <>
                   <div className="flex items-center gap-3 mb-8 border-b-2 border-gray-100 pb-6">
                     <div className="bg-orange-100 p-3 rounded-2xl"><Users className="text-orange-500" size={32} /></div>
                     <div>
                       <h2 className="text-2xl font-black text-gray-800">Gestão de Turmas</h2>
                       <p className="text-gray-500 font-bold">Crie salas e gerencie seus alunos.</p>
                     </div>
                   </div>
                   
                   {/* Formulário: Criar / Editar Turma */}
                   <form onSubmit={salvarTurma} className={`space-y-6 p-6 rounded-2xl border-2 transition-all ${editandoTurma ? 'bg-orange-50 border-orange-200' : 'bg-gray-50 border-gray-100'}`}>
                     <div className="flex justify-between items-center mb-2">
                       <h3 className={`font-black ${editandoTurma ? 'text-orange-600' : 'text-gray-700'}`}>{editandoTurma ? 'Editando Turma' : 'Criar Nova Turma'}</h3>
                       {editandoTurma && <button type="button" onClick={() => {setEditandoTurma(null); setTurmaNome(''); setTurmaAno('');}} className="text-sm font-bold text-gray-400 hover:text-gray-600">Cancelar Edição</button>}
                     </div>
                     <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                       <div><label className="block text-gray-700 font-black mb-2 text-sm">Nome da Turma</label><input type="text" placeholder="Ex: 5º Ano A" required value={turmaNome} onChange={(e) => setTurmaNome(e.target.value)} className="w-full bg-white text-gray-800 font-bold p-4 rounded-xl border-2 border-gray-200 outline-none" /></div>
                       <div><label className="block text-gray-700 font-black mb-2 text-sm">Ano Letivo (Série)</label><input type="number" required value={turmaAno} onChange={(e) => setTurmaAno(e.target.value)} className="w-full bg-white text-gray-800 font-bold p-4 rounded-xl border-2 border-gray-200 outline-none" /></div>
                     </div>
                     <div className="pt-2 flex justify-end">
                       <button type="submit" disabled={salvando} className="bg-orange-500 text-white font-black py-3 px-8 rounded-xl text-lg border-b-4 border-orange-700 active:border-b-0 active:translate-y-1">
                         {salvando ? 'Salvando...' : editandoTurma ? 'Atualizar Turma' : 'Criar Turma'}
                       </button>
                     </div>
                   </form>

                   {/* Lista de Turmas Criadas */}
                   <div className="mt-10">
                     <h3 className="text-xl font-black text-gray-800 mb-4">Suas Turmas</h3>
                     {turmas.length === 0 ? (
                       <p className="text-gray-400 font-bold italic text-center py-6">Você ainda não criou nenhuma turma.</p>
                     ) : (
                       <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                         {turmas.map(turma => (
                           <div key={turma.id} className="border-2 border-gray-100 rounded-2xl p-5 bg-white hover:border-orange-200 transition-colors shadow-sm flex flex-col justify-between">
                             <div className="mb-4">
                               <div className="flex justify-between items-start">
                                 <h4 className="text-xl font-black text-gray-800">{turma.nome}</h4>
                                 <div className="flex gap-2">
                                   <button onClick={() => { setEditandoTurma(turma); setTurmaNome(turma.nome); setTurmaAno(turma.ano_letivo); }} className="text-gray-400 hover:text-orange-500 transition-colors"><Edit2 size={18}/></button>
                                   <button onClick={() => deletarTurma(turma.id)} className="text-gray-400 hover:text-red-500 transition-colors"><Trash2 size={18}/></button>
                                 </div>
                               </div>
                               <p className="text-gray-500 font-bold text-sm">{turma.ano_letivo}º Ano</p>
                             </div>
                             <button onClick={() => abrirTurma(turma)} className="w-full bg-orange-50 hover:bg-orange-100 text-orange-600 font-black py-3 rounded-xl transition-colors border-2 border-orange-100 flex justify-center items-center gap-2">
                               <Users size={18} /> Gerenciar Alunos
                             </button>
                           </div>
                         ))}
                       </div>
                     )}
                   </div>
                 </>
               ) : (
                 
                 /* MODO 2: Detalhes da Turma e Matrícula de Alunos */
                 <div className="animate-fade-in">
                   <button onClick={() => setTurmaSelecionada(null)} className="flex items-center gap-2 text-gray-500 font-bold hover:text-orange-500 mb-6 transition-colors">
                     <ArrowLeft size={20} /> Voltar para as Turmas
                   </button>
                   
                   <div className="bg-orange-50 rounded-2xl p-6 border-2 border-orange-100 mb-8 flex justify-between items-center">
                     <div>
                       <h2 className="text-2xl font-black text-orange-800">Turma: {turmaSelecionada.nome}</h2>
                       <p className="text-orange-600 font-bold">{turmaSelecionada.ano_letivo}º Ano</p>
                     </div>
                     <div className="bg-white px-4 py-2 rounded-xl font-black text-orange-500 shadow-sm border-2 border-orange-100">
                       {alunosTurma.length} Alunos
                     </div>
                   </div>

                   {/* Form de Adicionar Aluno */}
                   <div className="bg-gray-50 p-6 rounded-2xl border-2 border-gray-100 mb-8">
                     <h3 className="font-black text-gray-700 mb-4 flex items-center gap-2"><UserPlus size={20}/> Adicionar Aluno à Turma</h3>
                     <div className="flex flex-col md:flex-row gap-4">
                       <select value={alunoParaAdicionar} onChange={(e) => setAlunoParaAdicionar(e.target.value)} className="flex-1 bg-white text-gray-800 font-bold p-3 rounded-xl border-2 border-gray-200 outline-none">
                         <option value="">-- Selecione um aluno disponível --</option>
                         {alunosDisponiveis.map(a => <option key={a.id} value={a.id}>{a.nome} ({a.email})</option>)}
                       </select>
                       <button onClick={adicionarAlunoNaTurma} disabled={!alunoParaAdicionar} className="bg-orange-500 text-white font-black py-3 px-6 rounded-xl border-b-4 border-orange-700 active:border-b-0 active:translate-y-1 disabled:opacity-50 whitespace-nowrap">
                         Matricular Aluno
                       </button>
                     </div>
                   </div>

                   {/* Lista de Alunos Matriculados */}
                   <h3 className="text-xl font-black text-gray-800 mb-4">Lista de Chamada</h3>
                   {alunosTurma.length === 0 ? (
                     <div className="text-center py-10 bg-gray-50 rounded-2xl border-2 border-dashed border-gray-200">
                       <p className="text-gray-500 font-bold">Esta turma ainda não tem nenhum aluno.</p>
                     </div>
                   ) : (
                     <div className="space-y-3">
                       {alunosTurma.map((aluno, idx) => (
                         <div key={aluno.id} className="flex justify-between items-center p-4 border-2 border-gray-100 rounded-xl bg-white hover:border-orange-200 transition-all">
                           <div className="flex items-center gap-4">
                             <div className="text-gray-400 font-black w-6 text-center">{idx + 1}</div>
                             <div>
                               <p className="font-black text-gray-800">{aluno.nome}</p>
                               <p className="text-sm font-bold text-gray-400">{aluno.email}</p>
                             </div>
                           </div>
                           <button onClick={() => removerAlunoDaTurma(aluno.id)} className="text-red-400 hover:text-red-600 hover:bg-red-50 p-2 rounded-lg transition-colors flex items-center gap-2" title="Remover da turma">
                             <UserMinus size={20} />
                           </button>
                         </div>
                       ))}
                     </div>
                   )}
                 </div>
               )}
             </div>
          )}

          {/* ABA: PROGRESSO REAL */}
          {abaAtiva === 'progresso' && (
             <div className="bg-white rounded-[2rem] p-6 md:p-8 border-2 border-gray-100 shadow-sm animate-fade-in">
               <div className="flex items-center gap-3 mb-8 border-b-2 border-gray-100 pb-6">
                 <div className="bg-emerald-100 p-3 rounded-2xl"><BarChart3 className="text-emerald-500" size={32} /></div>
                 <div><h2 className="text-2xl font-black text-gray-800">Monitor de Desempenho</h2><p className="text-gray-500 font-bold">Acompanhe seus alunos em tempo real.</p></div>
               </div>
               
               {alunos.length === 0 ? (
                 <div className="text-center p-8 bg-gray-50 rounded-2xl border-2 border-dashed border-gray-200">
                   <p className="text-gray-500 font-bold">Nenhum aluno cadastrado ainda na plataforma.</p>
                 </div>
               ) : (
                 <div className="space-y-4">
                   {alunos.map((aluno, index) => (
                     <div key={aluno.id} className="flex flex-col md:flex-row justify-between items-center p-5 border-2 border-gray-100 rounded-2xl bg-gray-50 hover:border-emerald-200 hover:bg-emerald-50/30 transition-all gap-4">
                       
                       <div className="flex items-center gap-4 w-full md:w-auto">
                         <div className="w-12 h-12 bg-white rounded-full font-black text-xl flex items-center justify-center text-gray-400 border-2 border-gray-200 shadow-sm">
                           {index + 1}º
                         </div>
                         <div>
                           <p className="font-black text-gray-800 text-lg">{aluno.nome}</p>
                           <p className="text-gray-500 text-sm font-bold">{aluno.email}</p>
                         </div>
                       </div>

                       <div className="flex gap-6 w-full md:w-auto justify-between md:justify-end">
                         <div className="flex flex-col items-center bg-white px-4 py-2 rounded-xl border-2 border-gray-100 shadow-sm min-w-[80px]">
                           <span className="text-xs font-black text-gray-400 uppercase">Fogo</span>
                           <span className="font-black text-orange-500">{aluno.ofensiva}</span>
                         </div>
                         <div className="flex flex-col items-center bg-white px-4 py-2 rounded-xl border-2 border-gray-100 shadow-sm min-w-[80px]">
                           <span className="text-xs font-black text-gray-400 uppercase">XP</span>
                           <span className="font-black text-tiale-amareloescuro">{aluno.xp}</span>
                         </div>
                         <div className="flex flex-col items-center bg-white px-4 py-2 rounded-xl border-2 border-gray-100 shadow-sm min-w-[80px]">
                           <span className="text-xs font-black text-gray-400 uppercase">Gemas</span>
                           <span className="font-black text-indigo-500">{aluno.cristais}</span>
                         </div>
                       </div>

                     </div>
                   ))}
                 </div>
               )}
             </div>
          )}

          {/* ABA PRODUÇÃO TEXTUAL (REDAÇÕES) - CRIAR TEMA */}
          {abaAtiva === 'redacoes' && (
             <div className="bg-white rounded-[2rem] p-6 md:p-8 border-2 border-gray-100 shadow-sm animate-fade-in">
               <div className="flex items-center gap-3 mb-8 border-b-2 border-gray-100 pb-6">
                 <div className="bg-purple-100 p-3 rounded-2xl"><FileEdit className="text-purple-600" size={32} /></div>
                 <div><h2 className="text-2xl font-black text-gray-800">Criar Proposta de Redação</h2><p className="text-gray-500 font-bold">Defina o tema e as regras para os alunos escreverem.</p></div>
               </div>
               
               <form onSubmit={criarRedacao} className="space-y-6 bg-purple-50/30 p-6 rounded-2xl border-2 border-purple-100">
                 <div>
                   <label className="block text-gray-700 font-black mb-2">Título da Proposta</label>
                   <input type="text" value={redTitulo} onChange={(e) => setRedTitulo(e.target.value)} placeholder="Ex: Os impactos da Inteligência Artificial no mercado de trabalho" required className="w-full bg-white text-gray-800 font-bold p-4 rounded-xl border-2 border-gray-200 outline-none focus:border-purple-400" />
                 </div>

                 <div>
                   <label className="block text-gray-700 font-black mb-2">Descrição e Textos Motivadores</label>
                   <textarea rows="4" value={redDescricao} onChange={(e) => setRedDescricao(e.target.value)} placeholder="Escreva aqui o contexto para inspirar o aluno..." required className="w-full bg-white text-gray-800 font-bold p-4 rounded-xl border-2 border-gray-200 outline-none resize-none focus:border-purple-400"></textarea>
                 </div>

                 <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                   <div>
                     <label className="block text-gray-700 font-black mb-2">Critérios de Avaliação</label>
                     <textarea rows="3" value={redCriterios} onChange={(e) => setRedCriterios(e.target.value)} placeholder="Ex: 1. Coerência 2. Gramática 3. Conclusão" required className="w-full bg-white text-gray-800 font-bold p-4 rounded-xl border-2 border-gray-200 outline-none resize-none focus:border-purple-400"></textarea>
                   </div>
                   <div>
                     <label className="block text-gray-700 font-black mb-2">Limite Máximo de Linhas</label>
                     <input type="number" min="10" max="100" value={redLinhas} onChange={(e) => setRedLinhas(e.target.value)} required className="w-full bg-white text-gray-800 font-bold p-4 rounded-xl border-2 border-gray-200 outline-none focus:border-purple-400" />
                   </div>
                 </div>

                 <div className="pt-2 flex justify-end">
                   <button type="submit" disabled={salvando} className="bg-purple-500 text-white font-black py-3 px-8 rounded-xl text-lg border-b-4 border-purple-700 active:border-b-0 active:translate-y-1 hover:bg-purple-600 transition-all flex items-center gap-2">
                     {salvando ? 'Publicando...' : <><FileEdit size={20} /> Publicar Proposta</>}
                   </button>
                 </div>
               </form>
             </div>
          )}

          {/* 🔥 NOVO: ABA CORREÇÃO DE REDAÇÕES */}
          {abaAtiva === 'correcao_redacoes' && (
             <div className="bg-white rounded-[2rem] p-6 md:p-8 border-2 border-gray-100 shadow-sm animate-fade-in">
               
               {!redacaoParaCorrigir ? (
                 <>
                   <div className="flex items-center gap-3 mb-8 border-b-2 border-gray-100 pb-6">
                     <div className="bg-[#ff6b6b]/10 p-3 rounded-2xl"><ClipboardCheck className="text-[#ff6b6b]" size={32} /></div>
                     <div><h2 className="text-2xl font-black text-gray-800">Entregas de Redação</h2><p className="text-gray-500 font-bold">Avalie os textos e dê o seu feedback (0 a 1000).</p></div>
                   </div>

                   {entregasRedacao.length === 0 ? (
                     <div className="text-center p-8 bg-gray-50 rounded-2xl border-2 border-dashed border-gray-200">
                       <p className="text-gray-500 font-bold">Nenhum aluno entregou redações ainda.</p>
                     </div>
                   ) : (
                     <div className="space-y-4">
                       {entregasRedacao.map((entrega) => (
                         <div key={entrega.id} className="flex flex-col md:flex-row justify-between items-center p-5 border-2 border-gray-100 rounded-2xl bg-gray-50 hover:border-[#ff6b6b]/30 transition-all gap-4">
                           <div className="flex-1 w-full">
                             <div className="flex items-center gap-2 mb-1">
                               <p className="font-black text-gray-800 text-lg">{entrega.aluno?.nome || 'Aluno Desconhecido'}</p>
                               {entrega.nota !== null ? (
                                 <span className="bg-green-100 text-green-700 text-xs font-black px-2 py-1 rounded-lg">Corrigida: {entrega.nota} pts</span>
                               ) : (
                                 <span className="bg-yellow-100 text-yellow-700 text-xs font-black px-2 py-1 rounded-lg">Pendente</span>
                               )}
                             </div>
                             <p className="text-gray-500 font-bold text-sm line-clamp-1">Tema: {entrega.tema?.titulo || 'Tema Desconhecido'}</p>
                             <p className="text-gray-400 text-xs mt-1">Enviada em: {new Date(entrega.criado_em).toLocaleDateString('pt-BR')} às {new Date(entrega.criado_em).toLocaleTimeString('pt-BR')}</p>
                           </div>
                           <button 
                             onClick={() => { setRedacaoParaCorrigir(entrega); setNotaRedacao(entrega.nota || ''); setComentarioRedacao(entrega.feedback || ''); }}
                             className="w-full md:w-auto bg-white text-[#ff6b6b] border-2 border-gray-200 hover:border-[#ff6b6b] hover:bg-[#ff6b6b]/5 font-black py-3 px-6 rounded-xl transition-all"
                           >
                             {entrega.nota !== null ? 'Revisar Nota' : 'Corrigir Agora'}
                           </button>
                         </div>
                       ))}
                     </div>
                   )}
                 </>
               ) : (
                 <div className="animate-fade-in">
                   <button onClick={() => setRedacaoParaCorrigir(null)} className="flex items-center gap-2 text-gray-500 font-bold hover:text-[#ff6b6b] mb-6 transition-colors">
                     <ArrowLeft size={20} /> Voltar para as entregas
                   </button>

                   <div className="bg-[#ff6b6b]/5 rounded-2xl p-6 border-2 border-[#ff6b6b]/20 mb-8">
                     <h2 className="text-2xl font-black text-gray-800 mb-1">Aluno: {redacaoParaCorrigir.aluno?.nome}</h2>
                     <p className="text-[#ff6b6b] font-bold">Tema: {redacaoParaCorrigir.tema?.titulo}</p>
                   </div>

                   {/* Folha de Caderno do Aluno */}
                   <div className="bg-white rounded-md shadow-lg border border-gray-300 relative overflow-hidden mb-8">
                     <div className="absolute top-0 bottom-0 left-12 w-[2px] bg-red-300/60 z-0"></div>
                     <div className="relative z-10 px-16 py-8">
                       <div className="w-full text-gray-800 font-medium whitespace-pre-wrap leading-[32px] min-h-[400px]" style={{ backgroundImage: 'repeating-linear-gradient(transparent, transparent 31px, #93c5fd 31px, #93c5fd 32px)', backgroundAttachment: 'local' }}>
                         {redacaoParaCorrigir.texto}
                       </div>
                     </div>
                   </div>

                   {/* Painel de Correção */}
                   <form onSubmit={salvarCorrecaoRedacao} className="bg-gray-50 p-6 rounded-2xl border-2 border-gray-200">
                     <h3 className="font-black text-gray-800 mb-6 text-xl">Lançamento de Notas</h3>
                     
                     <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
                       <div className="md:col-span-1">
                         <label className="block text-gray-700 font-black mb-2">Nota (0 a 1000)</label>
                         <input type="number" min="0" max="1000" required value={notaRedacao} onChange={(e) => setNotaRedacao(e.target.value)} className="w-full bg-white text-gray-800 font-black text-2xl p-4 rounded-xl border-2 border-gray-200 outline-none focus:border-[#ff6b6b]" placeholder="Ex: 850" />
                       </div>
                       <div className="md:col-span-2">
                         <label className="block text-gray-700 font-black mb-2">Feedback / Comentários (Para o aluno)</label>
                         <textarea rows="3" required value={comentarioRedacao} onChange={(e) => setComentarioRedacao(e.target.value)} className="w-full bg-white text-gray-800 font-bold p-4 rounded-xl border-2 border-gray-200 outline-none resize-none focus:border-[#ff6b6b]" placeholder="Escreva os pontos fortes e o que o aluno precisa melhorar..."></textarea>
                       </div>
                     </div>

                     <div className="flex justify-end">
                       <button type="submit" disabled={salvando} className="bg-[#ff6b6b] text-white font-black py-4 px-8 rounded-xl text-lg border-b-4 border-[#d84b4b] active:border-b-0 active:translate-y-1 hover:brightness-110 transition-all">
                         {salvando ? 'Salvando...' : 'Finalizar Correção'}
                       </button>
                     </div>
                   </form>
                 </div>
               )}
             </div>
          )}

        </div>
      </main>
    </div>
  );
}