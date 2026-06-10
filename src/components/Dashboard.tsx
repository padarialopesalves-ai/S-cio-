import React, { useState } from 'react';
import { Socio, PagamentoMensalidade, ContaLuzBomba, Usuario } from '../types';
import { LogoAssociacao } from './Carteirinha';
import { MOCK_USUARIOS } from '../data/mockData';
import { 
  Users, AlertTriangle, DollarSign, Zap, Shield, Key, 
  ArrowRight, ShieldCheck, ChevronRight, Activity, Calendar, FileText 
} from 'lucide-react';

interface DashboardProps {
  socios: Socio[];
  pagamentos: PagamentoMensalidade[];
  contasLuz: ContaLuzBomba[];
  usuarioAtivo: Usuario;
  onChangeUsuario: (usuario: Usuario) => void;
  onNavigateTab: (tab: 'socios' | 'mensalidades' | 'energia' | 'recibos' | 'relatorios') => void;
}

export default function Dashboard({
  socios,
  pagamentos,
  contasLuz,
  usuarioAtivo,
  onChangeUsuario,
  onNavigateTab
}: DashboardProps) {
  const [cpfInput, setCpfInput] = useState('');
  const [showOperatorPanel, setShowOperatorPanel] = useState(false);
  const [loginError, setLoginError] = useState<string | null>(null);

  // Core metrics required in "9. Painel Inicial"
  const totalAtivos = socios.filter(s => s.status === 'Ativo').length;
  const totalInadimplentes = socios.filter(s => s.status === 'Inadimplente').length;

  const totalMensalidadesR = pagamentos
    .filter(p => p.pago)
    .reduce((sum, p) => sum + p.valorPago, 0);

  const contasLuzCount = contasLuz.length;
  const lastContaLuz = contasLuz.length > 0 ? contasLuz[contasLuz.length - 1] : null;

  const totalLuzArrecadado = contasLuz.reduce((total, c) => {
    return total + Object.values(c.pagamentos)
      .filter(p => p.pago)
      .reduce((sum, p) => sum + (p.valorPago || c.rateioIndividual), 0);
  }, 0);

  const rateioValorUnitario = lastContaLuz ? lastContaLuz.rateioIndividual : 15.68; // fallback to user illustrative mockup value

  // Handle CPF log-in simulation
  const handleCpfSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const formattedCpf = cpfInput.trim();
    const userToFind = MOCK_USUARIOS.find(u => u.cpf === formattedCpf);

    if (userToFind) {
      onChangeUsuario(userToFind);
      setCpfInput('');
      setLoginError(null);
      setShowOperatorPanel(false);
    } else {
      setLoginError('CPF do operador não cadastrado! Teste "111", "222", "333" ou "444".');
    }
  };

  const handleQuickOperatorLogin = (op: Usuario) => {
    onChangeUsuario(op);
    setLoginError(null);
    setShowOperatorPanel(false);
  };

  const getRoleBadgeColor = (role: Usuario['perfil']) => {
    switch (role) {
      case 'Administrador':
        return 'bg-pink-100 text-pink-850 border-pink-300';
      case 'Tesoureiro':
        return 'bg-emerald-100 text-emerald-850 border-emerald-300';
      case 'Secretário':
        return 'bg-sky-100 text-sky-850 border-sky-300';
      case 'Consulta':
        return 'bg-zinc-100 text-zinc-700 border-zinc-300';
    }
  };

  return (
    <div className="w-full max-w-5xl mx-auto py-6 px-4 space-y-8 no-print">
      
      {/* Association Header Hero bar */}
      <div className="bg-gradient-to-br from-slate-900 via-slate-900 to-emerald-950 rounded-3xl p-6 md:p-8 text-white relative overflow-hidden border border-slate-800 shadow-md flex flex-col md:flex-row justify-between items-center gap-6">
        <div className="absolute right-[-40px] top-[-40px] w-48 h-48 bg-emerald-600/10 rounded-full blur-2xl pointer-events-none" />
        <div className="absolute left-[-20px] bottom-[-20px] w-32 h-32 bg-emerald-500/10 rounded-full blur-xl pointer-events-none" />
        
        <div className="flex items-center gap-5 relative z-10 text-center md:text-left flex-col md:flex-row">
          <LogoAssociacao className="w-16 h-16 border-2 border-emerald-500/20 rounded-full bg-slate-800/40 p-1" />
          <div className="space-y-1">
            <span className="text-xs uppercase font-extrabold text-[#10b981] tracking-widest block">Portal do Sócio Rural</span>
            <h2 className="text-xl md:text-2xl font-black uppercase font-display leading-tight tracking-tight">Associação de Trabalhadores do Assentamento Nossas Conquistas</h2>
            <p className="text-xs text-slate-300">Sistema integrado de gestão, mensalidades ordinárias e controle de cotas da bomba.</p>
          </div>
        </div>

        {/* User profile / simulation login box */}
        <div className="relative z-10 bg-slate-800/60 p-4 rounded-2xl border border-slate-700/50 shrink-0 w-full md:w-auto text-center md:text-left">
          <div className="flex items-center justify-center md:justify-start gap-2">
            <ShieldCheck className="w-4.5 h-4.5 text-emerald-400" />
            <span className="text-xs font-bold text-slate-400 font-mono">Operador Ativo:</span>
          </div>
          <div className="font-extrabold mt-1 text-sm text-white">{usuarioAtivo.nome}</div>
          <div className="mt-1.5 flex items-center justify-center md:justify-start gap-2">
            <span className={`inline-flex px-2 py-0.5 rounded-md text-[9.5px] font-bold uppercase border ${getRoleBadgeColor(usuarioAtivo.perfil)}`}>
              {usuarioAtivo.perfil}
            </span>
            <button
              onClick={() => setShowOperatorPanel(!showOperatorPanel)}
              className="text-[10px] text-emerald-400 hover:text-emerald-300 hover:underline font-bold bg-transparent shrink-0 focus:outline-hidden cursor-pointer"
            >
              Trocar Operador
            </button>
          </div>
        </div>
      </div>

      {/* Operator role changer overlay box */}
      {showOperatorPanel && (
        <div className="bg-white border border-slate-200 p-6 rounded-2xl shadow-sm animate-in slide-in-from-top-2 duration-150 space-y-4">
          <div className="flex justify-between items-start">
            <div className="space-y-0.5">
              <h4 className="font-extrabold text-sm text-slate-900 flex items-center gap-1.5">
                <Key className="w-4 h-4 text-emerald-600" /> Alterar Operador Conectado (Níveis de Acesso)
              </h4>
              <p className="text-xs text-slate-500">Digite o CPF cadastrado ou selecione um operador rápido para testar as permissões de acesso.</p>
            </div>
            <button 
              onClick={() => setShowOperatorPanel(false)} 
              className="text-xs font-bold text-slate-400 hover:text-slate-600"
            >
              Fechar
            </button>
          </div>

          <form onSubmit={handleCpfSubmit} className="flex gap-2 max-w-md">
            <input
              type="text"
              placeholder="Digite o CPF (Ex: 111, 222, 333, 444)"
              value={cpfInput}
              onChange={(e) => setCpfInput(e.target.value)}
              className="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-mono font-bold focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
            />
            <button
              type="submit"
              className="bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs px-4 py-2 rounded-xl flex items-center gap-1 cursor-pointer transition-colors"
            >
              Acessar Perfil <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </form>

          {loginError && <p className="text-red-650 font-semibold text-xs">{loginError}</p>}

          <div className="border-t border-slate-100 pt-3">
            <span className="text-[10px] text-slate-400 uppercase font-bold block mb-2">Simular operadores rápidos cadastrados:</span>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {MOCK_USUARIOS.map(op => (
                <button
                  type="button"
                  key={op.cpf}
                  onClick={() => handleQuickOperatorLogin(op)}
                  className="bg-slate-50 border hover:bg-slate-100 border-slate-200 p-3 rounded-xl text-left cursor-pointer transition-all hover:border-slate-350"
                >
                  <span className="text-[11px] font-bold text-slate-800 block">{op.nome.split(' (')[0]}</span>
                  <span className="text-[9.5px] text-slate-500 font-mono">CPF:{op.cpf} • {op.perfil}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Primary KPI Metrics (Rule 9 representation / Bento Style) */}
      <div className="space-y-3">
        <h3 className="text-xs font-bold text-slate-500 uppercase tracking-widest pl-1">Informações Administrativas e Resumos</h3>
        
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6">
          
          <div 
            onClick={() => onNavigateTab('socios')}
            className="bento-card cursor-pointer"
          >
            <div className="flex justify-between items-start">
              <span className="stat-label">Sócios Ativos</span>
              <Users className="w-5 h-5 text-emerald-600" />
            </div>
            <strong className="stat-value text-emerald-600 block mt-2">{totalAtivos}</strong>
            <span className="text-[10px] text-slate-400 mt-2 block font-medium">Cadastrados em dia</span>
          </div>

          <div 
            onClick={() => onNavigateTab('socios')}
            className="bento-card cursor-pointer"
          >
            <div className="flex justify-between items-start">
              <span className="stat-label text-rose-550">Inadimplentes</span>
              <AlertTriangle className="w-5 h-5 text-rose-500" />
            </div>
            <strong className="stat-value text-rose-600 block mt-2">{totalInadimplentes}</strong>
            <span className="text-[10px] text-slate-400 mt-2 block font-medium">Mensalidades pendentes</span>
          </div>

          <div 
            onClick={() => onNavigateTab('mensalidades')}
            className="bento-card cursor-pointer"
          >
            <div className="flex justify-between items-start">
              <span className="stat-label">ARRECADADO</span>
              <DollarSign className="w-5 h-5 text-slate-400" />
            </div>
            <strong className="stat-value text-slate-900 block mt-2">R$ {totalMensalidadesR.toFixed(0)}</strong>
            <span className="text-[10px] text-slate-400 mt-2 block font-medium">Contas regularizadas</span>
          </div>

          <div 
            onClick={() => onNavigateTab('energia')}
            className="bento-card cursor-pointer bg-emerald-50/20 border-emerald-100"
          >
            <div className="flex justify-between items-start">
              <span className="stat-label text-emerald-800">ENERGIA BOMBA</span>
              <Zap className="w-5 h-5 text-emerald-650" />
            </div>
            <strong className="stat-value text-emerald-700 block mt-2">R$ {totalLuzArrecadado.toFixed(0)}</strong>
            <span className="text-[10px] text-emerald-600 mt-2 block font-medium">Custos do poço rateados</span>
          </div>

          <div 
            onClick={() => onNavigateTab('energia')}
            className="bento-card cursor-pointer sm:col-span-2 lg:col-span-1"
          >
            <div className="flex justify-between items-start">
              <span className="stat-label">Cota Individual</span>
              <Zap className="w-5 h-5 text-amber-500" />
            </div>
            <strong className="stat-value text-amber-600 block mt-2">R$ {rateioValorUnitario.toFixed(2)}</strong>
            <span className="text-[10px] text-slate-400 mt-2 block font-medium">Último rateio de água</span>
          </div>

        </div>
      </div>

      {/* Middle dashboard quick actions */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Module access list */}
        <div className="bg-white border border-slate-200 rounded-[1.25rem] p-6 shadow-xs space-y-4">
          <h4 className="text-sm font-extrabold text-slate-805 uppercase flex items-center gap-2 border-b border-slate-100 pb-2">
            <Activity className="w-4.5 h-4.5 text-emerald-650" /> Atalhos e Ações Rápidas
          </h4>
          
          <div className="space-y-3">
            <button
              onClick={() => onNavigateTab('socios')}
              className="w-full text-left bg-slate-50 border hover:bg-slate-100/50 hover:border-slate-350 border-slate-200 p-4 rounded-xl flex items-center justify-between group transition-all cursor-pointer"
            >
              <div>
                <strong className="font-bold text-xs text-slate-800 block">Gerenciar Cadastro de Sócios</strong>
                <span className="text-[10.5px] text-slate-500 mt-0.5 block">Adicione agricultores, gerencie endereços rurais e fotos.</span>
              </div>
              <ChevronRight className="w-4 h-4 text-slate-400 group-hover:translate-x-1 transition-transform animate-none" />
            </button>

            <button
              onClick={() => onNavigateTab('mensalidades')}
              className="w-full text-left bg-slate-50 border hover:bg-slate-100/50 hover:border-slate-350 border-slate-200 p-4 rounded-xl flex items-center justify-between group transition-all cursor-pointer"
            >
              <div>
                <strong className="font-bold text-xs text-slate-800 block">Controle Financeiro Mensal</strong>
                <span className="text-[10.5px] text-slate-500 mt-0.5 block">Registre arrecadações mensais e filtre quem está inadimplente.</span>
              </div>
              <ChevronRight className="w-4 h-4 text-slate-400 group-hover:translate-x-1 transition-transform animate-none" />
            </button>

            <button
              onClick={() => onNavigateTab('energia')}
              className="w-full text-left bg-slate-50 border hover:bg-slate-100/50 hover:border-slate-350 border-slate-200 p-4 rounded-xl flex items-center justify-between group transition-all cursor-pointer"
            >
              <div>
                <strong className="font-bold text-xs text-slate-800 block">Rateio da Bomba d'Água</strong>
                <span className="text-[10.5px] text-slate-500 mt-0.5 block">Lance faturas de energia, exclua isentos e controle pagamentos.</span>
              </div>
              <ChevronRight className="w-4 h-4 text-slate-400 group-hover:translate-x-1 transition-transform animate-none" />
            </button>
          </div>
        </div>

        {/* Association notifications / informational summary */}
        <div className="bg-white border border-slate-200 rounded-[1.25rem] p-6 shadow-xs space-y-4">
          <h4 className="text-sm font-extrabold text-slate-805 uppercase flex items-center gap-2 border-b border-slate-100 pb-2">
            <Calendar className="w-4.5 h-4.5 text-emerald-650" /> Agenda Comunitária e Avisos
          </h4>
          
          <div className="space-y-4 text-xs text-slate-600 font-medium">
            <div className="flex gap-3 items-start">
              <div className="bg-amber-100 text-amber-800 border border-amber-200 p-1 rounded-lg shrink-0 block font-bold text-[10px] w-12 text-center leading-tight">
                12<span className="block font-normal text-[8.5px]">JUN</span>
              </div>
              <div>
                <span className="font-bold text-slate-900 block">Assembleia Ordinária de Prestação de Contas</span>
                <span className="text-slate-500 text-[10.5px]">Pauta: Divulgação do balanço das mensalidades acumuladas em 2026 e discussões do poço artesiano.</span>
              </div>
            </div>

            <div className="flex gap-3 items-start">
              <div className="bg-emerald-100 text-emerald-800 border border-emerald-250 p-1 rounded-lg shrink-0 block font-bold text-[10px] w-12 text-center leading-tight">
                20<span className="block font-normal text-[8.5px]">JUN</span>
              </div>
              <div>
                <span className="font-bold text-slate-900 block">Vencimento do Rateio de Energia</span>
                <span className="text-slate-500 text-[10.5px]">Fatura referente ao consumo da bomba elétrica lançada sob o valor de R$ {lastContaLuz ? lastContaLuz.valorTotal.toFixed(2) : '1.200,00'}.</span>
              </div>
            </div>

            <div className="flex gap-3 items-start">
              <div className="bg-slate-100 text-slate-700 border border-slate-200 p-1 rounded-lg shrink-0 block font-bold text-[10px] w-12 text-center leading-tight">
                05<span className="block font-normal text-[8.5px]">AGO</span>
              </div>
              <div>
                <span className="font-bold text-slate-900 block">Recadastramento Geral do Titular</span>
                <span className="text-slate-500 text-[10.5px]">Prazo limite de atualização de CPFs e certidões rurais de uso de solo.</span>
              </div>
            </div>
          </div>
        </div>

      </div>

      {/* System info bar / Local Storage Backup / Restore (Windows/Offline compliant) */}
      <div className="bg-slate-100 border border-slate-200 p-5 rounded-[1.25rem] flex flex-col md:flex-row justify-between items-center gap-4 text-xs text-slate-500">
        <div className="flex items-center gap-3">
          <Shield className="w-5 h-5 text-emerald-700 shrink-0" />
          <div className="text-left">
            <strong className="block text-slate-800 font-bold">Banco de Dados Local Encriptado (Offline-Ready)</strong>
            <span>Todas as alterações cadastrais são armazenadas no navegador de forma durável e segura.</span>
          </div>
        </div>
        
        <div className="text-[10px] bg-white border border-slate-200 p-2.5 rounded-xl text-center md:text-right shrink-0">
          <span>CPF Autorizado: <strong>{usuarioAtivo.cpf}</strong> • Nível: <strong className="text-emerald-750 uppercase font-extrabold">{usuarioAtivo.perfil}</strong></span>
        </div>
      </div>

    </div>
  );
}
