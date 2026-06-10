import React, { useState, useEffect } from 'react';
import { Socio, MensalidadeConfig, PagamentoMensalidade, ContaLuzBomba, Recibo, Usuario, LISTA_MESES } from './types';
import { 
  MOCK_SOCIOS, MOCK_PAGAMENTOS, MOCK_CONTAS_LUZ, 
  INITIAL_MENSALIDADE_CONFIG, MOCK_USUARIOS 
} from './data/mockData';
import Dashboard from './components/Dashboard';
import SocioList from './components/SocioList';
import SocioFicha from './components/SocioFicha';
import SocioForm from './components/SocioForm';
import Mensalidades from './components/Mensalidades';
import EnergiaBomba from './components/EnergiaBomba';
import Recibos from './components/Recibos';
import Relatorios from './components/Relatorios';
import Carteirinha, { LogoAssociacao } from './components/Carteirinha';

import { 
  Home, Users, DollarSign, Zap, Receipt, FileText, 
  Database, Shield, LogOut, ChevronRight, Download, Upload, Trash2, ArrowLeft 
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function App() {
  // ----------------------------------------------------
  // GLOBAL STORAGE & STATE MANAGEMENT
  // ----------------------------------------------------
  const [socios, setSocios] = useState<Socio[]>([]);
  const [config, setConfig] = useState<MensalidadeConfig>(INITIAL_MENSALIDADE_CONFIG);
  const [pagamentos, setPagamentos] = useState<PagamentoMensalidade[]>([]);
  const [contasLuz, setContasLuz] = useState<ContaLuzBomba[]>([]);
  const [recibos, setRecibos] = useState<Recibo[]>([]);
  const [usuarioAtivo, setUsuarioAtivo] = useState<Usuario>(MOCK_USUARIOS[0]); // Default to Admin

  // Loading state
  const [loading, setLoading] = useState(true);

  // Tab control
  const [activeTab, setActiveTab] = useState<'painel' | 'socios' | 'mensalidades' | 'energia' | 'recibos' | 'relatorios' | 'backup'>('painel');

  // Sub-navigation view states
  const [selectedSocioForFicha, setSelectedSocioForFicha] = useState<Socio | null>(null);
  const [selectedSocioForCarteirinha, setSelectedSocioForCarteirinha] = useState<Socio | null>(null);
  const [editingSocio, setEditingSocio] = useState<Socio | null>(null);
  const [isAddingSocio, setIsAddingSocio] = useState(false);

  // Load from local storage
  useEffect(() => {
    try {
      const storedSocios = localStorage.getItem('conquistas_socios');
      const storedConfig = localStorage.getItem('conquistas_config');
      const storedPagamentos = localStorage.getItem('conquistas_pagamentos');
      const storedContasLuz = localStorage.getItem('conquistas_contasluz');
      const storedRecibos = localStorage.getItem('conquistas_recibos');
      const storedUser = localStorage.getItem('conquistas_active_user');

      if (storedSocios) setSocios(JSON.parse(storedSocios));
      else {
        setSocios(MOCK_SOCIOS);
        localStorage.setItem('conquistas_socios', JSON.stringify(MOCK_SOCIOS));
      }

      if (storedConfig) setConfig(JSON.parse(storedConfig));
      else {
        setConfig(INITIAL_MENSALIDADE_CONFIG);
        localStorage.setItem('conquistas_config', JSON.stringify(INITIAL_MENSALIDADE_CONFIG));
      }

      if (storedPagamentos) setPagamentos(JSON.parse(storedPagamentos));
      else {
        setPagamentos(MOCK_PAGAMENTOS);
        localStorage.setItem('conquistas_pagamentos', JSON.stringify(MOCK_PAGAMENTOS));
      }

      if (storedContasLuz) setContasLuz(JSON.parse(storedContasLuz));
      else {
        setContasLuz(MOCK_CONTAS_LUZ);
        localStorage.setItem('conquistas_contasluz', JSON.stringify(MOCK_CONTAS_LUZ));
      }

      if (storedRecibos) setRecibos(JSON.parse(storedRecibos));
      else {
        // Prepopulate a couple of demo receipts
        const initialRecibos: Recibo[] = [
          {
            id: "rec-1",
            socioId: "soc-1",
            socioNome: "José da Silva Oliveira",
            socioMatricula: "00025",
            valor: 30.00,
            referencia: "Mensalidade Junho/2026",
            tipo: "Mensalidade",
            dataEmissao: "2026-06-05",
            codigoAutenticacao: "SLV-660-X7A1"
          },
          {
            id: "rec-2",
            socioId: "soc-1",
            socioNome: "José da Silva Oliveira",
            socioMatricula: "00025",
            valor: 300.00,
            referencia: "Fatura Abril/2026",
            tipo: "Energia",
            dataEmissao: "2026-04-15",
            codigoAutenticacao: "SLV-E400-K0P1"
          }
        ];
        setRecibos(initialRecibos);
        localStorage.setItem('conquistas_recibos', JSON.stringify(initialRecibos));
      }

      if (storedUser) setUsuarioAtivo(JSON.parse(storedUser));
    } catch (e) {
      console.error("Corrupted local database reset:", e);
    } finally {
      setLoading(false);
    }
  }, []);

  // Sync state helpers to local storage
  const saveSociosToStorage = (updated: Socio[]) => {
    setSocios(updated);
    localStorage.setItem('conquistas_socios', JSON.stringify(updated));
  };

  const savePagamentosToStorage = (updated: PagamentoMensalidade[]) => {
    setPagamentos(updated);
    localStorage.setItem('conquistas_pagamentos', JSON.stringify(updated));
  };

  const saveContasLuzToStorage = (updated: ContaLuzBomba[]) => {
    setContasLuz(updated);
    localStorage.setItem('conquistas_contasluz', JSON.stringify(updated));
  };

  const saveRecibosToStorage = (updated: Recibo[]) => {
    setRecibos(updated);
    localStorage.setItem('conquistas_recibos', JSON.stringify(updated));
  };

  const saveConfigToStorage = (updated: MensalidadeConfig) => {
    setConfig(updated);
    localStorage.setItem('conquistas_config', JSON.stringify(updated));
  };

  const handleUserChange = (user: Usuario) => {
    setUsuarioAtivo(user);
    localStorage.setItem('conquistas_active_user', JSON.stringify(user));
  };

  // Helper: generates standard digital authentication keys
  const makeAuthCode = (prefix: string) => {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let code = prefix.slice(0, 3).toUpperCase() + '-';
    for (let i = 0; i < 4; i++) code += chars[Math.floor(Math.random() * chars.length)];
    code += '-';
    for (let i = 0; i < 4; i++) code += chars[Math.floor(Math.random() * chars.length)];
    return code;
  };

  // ----------------------------------------------------
  // MEMBER HANDLERS (Rule 1, 3)
  // ----------------------------------------------------
  const handleSaveSocio = (memberData: Omit<Socio, 'id'> & { id?: string }) => {
    if (usuarioAtivo.perfil === 'Consulta') return;

    let updatedSocios = [...socios];
    let memberId = memberData.id;

    if (memberId) {
      // Edit existing member
      updatedSocios = socios.map(s => s.id === memberId ? { ...s, ...memberData, id: memberId! } : s);
      saveSociosToStorage(updatedSocios);
      const updatedSocioData = updatedSocios.find(s => s.id === memberId);
      if (updatedSocioData && selectedSocioForFicha) {
        setSelectedSocioForFicha(updatedSocioData);
      }
    } else {
      // Add new member
      memberId = `soc-${Date.now()}`;
      const newSocio: Socio = {
        ...memberData,
        id: memberId,
        isentoRateio: memberData.isentoRateio || false
      };
      
      updatedSocios.push(newSocio);
      saveSociosToStorage(updatedSocios);

      // Pre-populate empty payments for the whole year of 2026 to keep billing clean
      const newPayments: PagamentoMensalidade[] = [];
      for (let mes = 1; mes <= 12; mes++) {
        newPayments.push({
          id: `p-${memberId}-${2026}-${mes}`,
          socioId: memberId,
          ano: 2026,
          mes,
          valorPago: 0,
          pago: false
        });
      }
      savePagamentosToStorage([...pagamentos, ...newPayments]);

      // Populating in active light bill divisions if not exempt
      if (!newSocio.isentoRateio && contasLuz.length > 0) {
        const updatedContasLuz = contasLuz.map(conta => {
          // If we append user to light bill we must recalculate rateioIndividual
          const activeParticipantsIds = socios
            .filter(s => s.status === 'Ativo' && s.id !== newSocio.id ? !s.isentoRateio : false)
            .map(s => s.id);
          
          activeParticipantsIds.push(newSocio.id);
          const newParticipantCount = activeParticipantsIds.length;
          const newRateio = conta.valorTotal / newParticipantCount;

          const updatedPags = { ...conta.pagamentos };
          updatedPags[newSocio.id] = { pago: false };

          return {
            ...conta,
            rateioIndividual: newRateio,
            participantesCount: newParticipantCount,
            pagamentos: updatedPags
          };
        });
        saveContasLuzToStorage(updatedContasLuz);
      }
    }

    setIsAddingSocio(false);
    setEditingSocio(null);
  };

  const handleDeleteSocio = (id: string) => {
    if (usuarioAtivo.perfil !== 'Administrador') return;

    const filtered = socios.filter(s => s.id !== id);
    saveSociosToStorage(filtered);

    // Filter associated payments
    const filteredPags = pagamentos.filter(p => p.socioId !== id);
    savePagamentosToStorage(filteredPags);

    // Also remove from water pump light bill allocations
    const updatedContasLuz = contasLuz.map(conta => {
      if (conta.pagamentos[id]) {
        const updatedPags = { ...conta.pagamentos };
        delete updatedPags[id];
        const newParticipantCount = Object.keys(updatedPags).length;
        const newRateio = newParticipantCount > 0 ? conta.valorTotal / newParticipantCount : 0;

        return {
          ...conta,
          participantesCount: newParticipantCount,
          rateioIndividual: newRateio,
          pagamentos: updatedPags
        };
      }
      return conta;
    });
    saveContasLuzToStorage(updatedContasLuz);

    // Clear detail selections
    if (selectedSocioForFicha?.id === id) setSelectedSocioForFicha(null);
    if (selectedSocioForCarteirinha?.id === id) setSelectedSocioForCarteirinha(null);
  };

  // ----------------------------------------------------
  // CONTRIBUTIONS & PAYMENTS SYSTEM (Rule 4, 5, 7)
  // ----------------------------------------------------
  const handleRecordPayment = (socioId: string, mes: number, ano: number, valor: number, pago: boolean) => {
    if (usuarioAtivo.perfil === 'Consulta') return;

    let updatedPags = [...pagamentos];
    const pagId = `p-${socioId}-${ano}-${mes}`;
    const targetIdx = pagamentos.findIndex(p => p.id === pagId);

    const matchSocio = socios.find(s => s.id === socioId);
    if (!matchSocio) return;

    if (targetIdx !== -1) {
      updatedPags[targetIdx] = {
        ...updatedPags[targetIdx],
        pago,
        valorPago: pago ? valor : 0,
        dataPagamento: pago ? new Date().toISOString().split('T')[0] : undefined
      };
    } else {
      updatedPags.push({
        id: pagId,
        socioId,
        ano,
        mes,
        valorPago: pago ? valor : 0,
        dataPagamento: pago ? new Date().toISOString().split('T')[0] : undefined,
        pago
      });
    }

    savePagamentosToStorage(updatedPags);

    // Rule 7 automatic beautiful Signed Receipt Generation!
    if (pago) {
      const mesNome = LISTA_MESES.find(m => m.valor === mes)?.nome || 'Mensal';
      const novoRecibo: Recibo = {
        id: `rec-${Date.now()}`,
        socioId,
        socioNome: matchSocio.nomeCompleto,
        socioMatricula: matchSocio.matricula,
        valor,
        referencia: `Mensalidade ${mesNome}/${ano}`,
        tipo: 'Mensalidade',
        dataEmissao: new Date().toISOString().split('T')[0],
        codigoAutenticacao: makeAuthCode(matchSocio.nomeCompleto)
      };
      saveRecibosToStorage([...recibos, novoRecibo]);
    } else {
      // Optional: retract receipts if unpaid
      const mesNome = LISTA_MESES.find(m => m.valor === mes)?.nome || 'Mensal';
      const filteredRecibos = recibos.filter(
        r => !(r.socioId === socioId && r.referencia === `Mensalidade ${mesNome}/${ano}` && r.tipo === 'Mensalidade')
      );
      saveRecibosToStorage(filteredRecibos);
    }
  };

  // ----------------------------------------------------
  // WATER PUMP SYSTEM & BILL SHARING (Rule 6)
  // ----------------------------------------------------
  const handleAddNewContaLuz = (valorTotal: number, mesReferencia: string, vencimento: string) => {
    if (usuarioAtivo.perfil === 'Consulta' || usuarioAtivo.perfil === 'Secretário') return;

    const id = `luz-${Date.now()}`;
    // Select all ACTIVE members who are NOT exempt
    const participantes = socios.filter(s => s.status === 'Ativo' && !s.isentoRateio);
    const count = participantes.length;

    // Calculate R$ 1.200,00 ÷ count = rateioIndividual
    const rateioIndividual = count > 0 ? valorTotal / count : 0;

    const initialPagamentos: {[socioId: string]: { pago: boolean }} = {};
    participantes.forEach(p => {
      initialPagamentos[p.id] = { pago: false };
    });

    const newBill: ContaLuzBomba = {
      id,
      mesReferencia,
      valorTotal,
      dataVencimento: vencimento,
      pagoAssociacao: false,
      rateioIndividual,
      participantesCount: count,
      pagamentos: initialPagamentos
    };

    saveContasLuzToStorage([...contasLuz, newBill]);
  };

  const handleUpdateContaLuzPagamento = (contaId: string, socioId: string, pago: boolean, valorPago: number) => {
    if (usuarioAtivo.perfil === 'Consulta') return;

    const updated = contasLuz.map(conta => {
      if (conta.id === contaId) {
        const pagCopy = { ...conta.pagamentos };
        pagCopy[socioId] = {
          pago,
          valorPago: pago ? valorPago : 0,
          dataPagamento: pago ? new Date().toISOString().split('T')[0] : undefined
        };

        // Automatic Receipt launch (Rule 7)
        if (pago) {
          const matchSocio = socios.find(s => s.id === socioId);
          if (matchSocio) {
            const novoRecibo: Recibo = {
              id: `rec-${Date.now()}`,
              socioId,
              socioNome: matchSocio.nomeCompleto,
              socioMatricula: matchSocio.matricula,
              valor: valorPago,
              referencia: `Rateio Luz ${conta.mesReferencia}`,
              tipo: 'Energia',
              dataEmissao: new Date().toISOString().split('T')[0],
              codigoAutenticacao: makeAuthCode(matchSocio.nomeCompleto)
            };
            saveRecibosToStorage([...recibos, novoRecibo]);
          }
        } else {
          // retracted
          const filteredRecibos = recibos.filter(
            r => !(r.socioId === socioId && r.referencia === `Rateio Luz ${conta.mesReferencia}` && r.tipo === 'Energia')
          );
          saveRecibosToStorage(filteredRecibos);
        }

        return { ...conta, pagamentos: pagCopy };
      }
      return conta;
    });

    saveContasLuzToStorage(updated);
  };

  const handleUpdateContaLuzParticipacao = (contaId: string, socioId: string, participa: boolean) => {
    if (usuarioAtivo.perfil === 'Consulta' || usuarioAtivo.perfil === 'Secretário') return;

    const updated = contasLuz.map(conta => {
      if (conta.id === contaId) {
        const pagCopy = { ...conta.pagamentos };
        
        if (participa) {
          pagCopy[socioId] = { pago: false };
        } else {
          delete pagCopy[socioId];
        }

        const count = Object.keys(pagCopy).length;
        const newRateio = count > 0 ? conta.valorTotal / count : 0;

        return {
          ...conta,
          participantesCount: count,
          rateioIndividual: newRateio,
          pagamentos: pagCopy
        };
      }
      return conta;
    });

    saveContasLuzToStorage(updated);
  };

  const handleClearRecibo = (id: string) => {
    if (usuarioAtivo.perfil !== 'Administrador') return;
    const filtered = recibos.filter(r => r.id !== id);
    saveRecibosToStorage(filtered);
  };

  // ----------------------------------------------------
  // BACKUP & RESTORE DATA SYSTEM (Windows/Offline Requirement)
  // ----------------------------------------------------
  const handleExportDatabase = () => {
    const fullDB = {
      socios,
      config,
      pagamentos,
      contasLuz,
      recibos
    };

    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(fullDB, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `Bkp_Associacao_NossasConquistas_${new Date().toISOString().split('T')[0]}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  const handleImportDatabase = (e: React.ChangeEvent<HTMLInputElement>) => {
    const fileReader = new FileReader();
    const file = e.target.files?.[0];
    if (!file) return;

    fileReader.onload = (event) => {
      try {
        const parsed = JSON.parse(event.target?.result as string);
        if (parsed.socios && parsed.config && parsed.pagamentos && parsed.contasLuz && parsed.recibos) {
          saveSociosToStorage(parsed.socios);
          saveConfigToStorage(parsed.config);
          savePagamentosToStorage(parsed.pagamentos);
          saveContasLuzToStorage(parsed.contasLuz);
          saveRecibosToStorage(parsed.recibos);
          alert("Banco de dados local importado e restaurado com sucesso absoluto!");
          setActiveTab('painel');
        } else {
          alert("Formato de arquivo inválido! Verifique se selecionou um arquivo de backup exportado deste sistema.");
        }
      } catch (err) {
        alert("Erro ao ler o arquivo selecionado. Verifique se o formato está correto.");
      }
    };
    fileReader.readAsText(file);
  };

  const handleResetToDefault = () => {
    if (confirm("ATENÇÃO: Isso apagará todas as suas alterações locais e restaurará os dados demonstrativos iniciais. Deseja prosseguir?")) {
      saveSociosToStorage(MOCK_SOCIOS);
      saveConfigToStorage(INITIAL_MENSALIDADE_CONFIG);
      savePagamentosToStorage(MOCK_PAGAMENTOS);
      saveContasLuzToStorage(MOCK_CONTAS_LUZ);
      saveRecibosToStorage([]);
      alert("Sistema redefinido com sucesso.");
      setActiveTab('painel');
    }
  };

  // Pre-generate custom next available matricula code
  const getNextMatricula = () => {
    if (socios.length === 0) return "00001";
    const codes = socios.map(s => Number(s.matricula)).filter(n => !isNaN(n));
    const maxVal = Math.max(...codes, 0);
    return String(maxVal + 1).padStart(5, '0');
  };

  // Helper helper to generate receipt triggered manually by subcomponents
  const handleManualReceiptEmissao = (socio: Socio, mesName: string, valor: number, tipo: 'Mensalidade' | 'Energia') => {
    const novoRecibo: Recibo = {
      id: `rec-${Date.now()}`,
      socioId: socio.id,
      socioNome: socio.nomeCompleto,
      socioMatricula: socio.matricula,
      valor,
      referencia: tipo === 'Mensalidade' ? `Mensalidade ${mesName}/2026` : `Rateio Luz ${mesName}`,
      tipo,
      dataEmissao: new Date().toISOString().split('T')[0],
      codigoAutenticacao: makeAuthCode(socio.nomeCompleto)
    };
    saveRecibosToStorage([...recibos, novoRecibo]);
    setActiveTab('recibos');
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center font-sans gap-3">
        <LogoAssociacao className="w-16 h-16 animate-spin text-emerald-500" />
        <span className="text-slate-400 text-xs font-bold font-mono tracking-wider uppercase">Iniciando Banco de Dados...</span>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f1f5f9] text-slate-800 flex flex-col font-sans select-none">
      
      {/* RESTRICTION WARNING HEADER FOR CONSULTA PROFILE */}
      {usuarioAtivo.perfil === 'Consulta' && (
        <div className="no-print bg-amber-500 border-b border-amber-600 text-amber-950 text-xs py-2.5 px-4 shadow-sm text-center font-bold flex items-center justify-center gap-2">
          <Shield className="w-4.5 h-4.5 shrink-0" />
          <span>Modo de Leitura: Perfil de Consulta não possui autoridade para salvar cadastros ou efetuar lançamentos financeiros.</span>
        </div>
      )}

      {/* TOP HEADER MENU SECTION - HIDDEN IN PRINTING */}
      <header className="no-print bg-slate-900 text-white border-b border-slate-800 sticky top-0 z-40 shadow-xs">
        <div className="max-w-7xl mx-auto px-4 py-3 flex flex-col sm:flex-row justify-between items-center gap-3">
          
          <div className="flex items-center gap-3.5 cursor-pointer" onClick={() => { setActiveTab('painel'); setSelectedSocioForFicha(null); setSelectedSocioForCarteirinha(null); setIsAddingSocio(false); setEditingSocio(null); }}>
            <LogoAssociacao className="w-9 h-9 text-emerald-500" />
            <div>
              <h1 className="text-[13px] font-black uppercase tracking-tight leading-none font-display text-emerald-400">ASSOCIAÇÃO NOSSA CONQUISTA</h1>
              <span className="text-[9.5px] text-slate-400 font-medium">Gestão Integrada do Assentamento</span>
            </div>
          </div>

          {/* Tab Navigation row */}
          <nav className="flex gap-1 overflow-x-auto w-full sm:w-auto pb-1 sm:pb-0 justify-center scrollbar-none font-semibold text-xs text-slate-300">
            <button
              onClick={() => { setActiveTab('painel'); setSelectedSocioForFicha(null); setSelectedSocioForCarteirinha(null); setIsAddingSocio(false); setEditingSocio(null); }}
              className={`px-3 py-1.5 rounded-lg flex items-center gap-1.5 transition-all cursor-pointer shrink-0 ${activeTab === 'painel' ? 'bg-slate-800 text-white font-semibold border border-slate-700' : 'hover:bg-slate-800/65 text-slate-400 hover:text-white'}`}
            >
              <Home className="w-3.5 h-3.5" /> Painel
            </button>
            <button
              onClick={() => { setActiveTab('socios'); setSelectedSocioForFicha(null); setSelectedSocioForCarteirinha(null); setIsAddingSocio(false); setEditingSocio(null); }}
              className={`px-3 py-1.5 rounded-lg flex items-center gap-1.5 transition-all cursor-pointer shrink-0 ${activeTab === 'socios' ? 'bg-slate-800 text-white font-semibold border border-slate-700' : 'hover:bg-slate-800/65 text-slate-400 hover:text-white'}`}
            >
              <Users className="w-3.5 h-3.5" /> Cadastro
            </button>
            <button
              onClick={() => { setActiveTab('mensalidades'); setSelectedSocioForFicha(null); setSelectedSocioForCarteirinha(null); setIsAddingSocio(false); setEditingSocio(null); }}
              className={`px-3 py-1.5 rounded-lg flex items-center gap-1.5 transition-all cursor-pointer shrink-0 ${activeTab === 'mensalidades' ? 'bg-slate-800 text-white font-semibold border border-slate-700' : 'hover:bg-slate-800/65 text-slate-400 hover:text-white'}`}
            >
              <DollarSign className="w-3.5 h-3.5" /> Mensalidades
            </button>
            <button
              onClick={() => { setActiveTab('energia'); setSelectedSocioForFicha(null); setSelectedSocioForCarteirinha(null); setIsAddingSocio(false); setEditingSocio(null); }}
              className={`px-3 py-1.5 rounded-lg flex items-center gap-1.5 transition-all cursor-pointer shrink-0 ${activeTab === 'energia' ? 'bg-slate-800 text-white font-semibold border border-slate-700' : 'hover:bg-slate-800/65 text-slate-400 hover:text-white'}`}
            >
              <Zap className="w-3.5 h-3.5" /> Energia Bomba
            </button>
            <button
              onClick={() => { setActiveTab('recibos'); setSelectedSocioForFicha(null); setSelectedSocioForCarteirinha(null); setIsAddingSocio(false); setEditingSocio(null); }}
              className={`px-3 py-1.5 rounded-lg flex items-center gap-1.5 transition-all cursor-pointer shrink-0 ${activeTab === 'recibos' ? 'bg-slate-800 text-white font-semibold border border-slate-700' : 'hover:bg-slate-800/65 text-slate-400 hover:text-white'}`}
            >
              <Receipt className="w-3.5 h-3.5" /> Recibos
            </button>
            <button
              onClick={() => { setActiveTab('relatorios'); setSelectedSocioForFicha(null); setSelectedSocioForCarteirinha(null); setIsAddingSocio(false); setEditingSocio(null); }}
              className={`px-3 py-1.5 rounded-lg flex items-center gap-1.5 transition-all cursor-pointer shrink-0 ${activeTab === 'relatorios' ? 'bg-slate-800 text-white font-semibold border border-slate-700' : 'hover:bg-slate-800/65 text-slate-400 hover:text-white'}`}
            >
              <FileText className="w-3.5 h-3.5" /> Relatórios
            </button>
            <button
              onClick={() => { setActiveTab('backup'); setSelectedSocioForFicha(null); setSelectedSocioForCarteirinha(null); setIsAddingSocio(false); setEditingSocio(null); }}
              className={`px-3 py-1.5 rounded-lg flex items-center gap-1.5 transition-all cursor-pointer shrink-0 ${activeTab === 'backup' ? 'bg-slate-800 text-white font-semibold border border-slate-700' : 'hover:bg-slate-800/65 text-slate-400 hover:text-white'}`}
            >
              <Database className="w-3.5 h-3.5" /> Backup
            </button>
          </nav>
 
        </div>
      </header>

      {/* CONDITIONAL SUBVIEW COMPONENT SWITCHER PANEL */}
      <main className="flex-1 max-w-full">
        {selectedSocioForFicha ? (
          <SocioFicha
            socio={selectedSocioForFicha}
            mensalidades={pagamentos}
            contasLuz={contasLuz}
            onBack={() => setSelectedSocioForFicha(null)}
            onNavigateToCarteirinha={() => { setSelectedSocioForCarteirinha(selectedSocioForFicha); setSelectedSocioForFicha(null); }}
            onUpdateSocio={handleSaveSocio}
          />
        ) : selectedSocioForCarteirinha ? (
          <Carteirinha
            socio={selectedSocioForCarteirinha}
            onBack={() => { setSelectedSocioForFicha(selectedSocioForCarteirinha); setSelectedSocioForCarteirinha(null); }}
          />
        ) : isAddingSocio || editingSocio ? (
          <SocioForm
            socio={editingSocio || undefined}
            nextMatriculaReady={getNextMatricula()}
            onSave={handleSaveSocio}
            onCancel={() => { setIsAddingSocio(false); setEditingSocio(null); }}
          />
        ) : (
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.15 }}
            >
              {activeTab === 'painel' && (
                <Dashboard
                  socios={socios}
                  pagamentos={pagamentos}
                  contasLuz={contasLuz}
                  usuarioAtivo={usuarioAtivo}
                  onChangeUsuario={handleUserChange}
                  onNavigateTab={(tab) => setActiveTab(tab)}
                />
              )}

              {activeTab === 'socios' && (
                <SocioList
                  socios={socios}
                  onSelectSocio={(socio) => setSelectedSocioForFicha(socio)}
                  onSelectCarteirinha={(socio) => setSelectedSocioForCarteirinha(socio)}
                  onEditSocio={(socio) => setEditingSocio(socio)}
                  onAddNew={() => setIsAddingSocio(true)}
                  onDeleteSocio={handleDeleteSocio}
                  permissaoUsuario={usuarioAtivo.perfil}
                />
              )}

              {activeTab === 'mensalidades' && (
                <Mensalidades
                  socios={socios}
                  config={config}
                  pagamentos={pagamentos}
                  onUpdateConfig={saveConfigToStorage}
                  onRecordPayment={handleRecordPayment}
                  onGenerateReceipt={handleManualReceiptEmissao}
                  permissaoUsuario={usuarioAtivo.perfil}
                />
              )}

              {activeTab === 'energia' && (
                <EnergiaBomba
                  socios={socios}
                  contasLuz={contasLuz}
                  onAddContaLuz={handleAddNewContaLuz}
                  onUpdateContaLuzPagamento={handleUpdateContaLuzPagamento}
                  onUpdateContaLuzParticipacao={handleUpdateContaLuzParticipacao}
                  onGenerateReceipt={handleManualReceiptEmissao}
                  permissaoUsuario={usuarioAtivo.perfil}
                />
              )}

              {activeTab === 'recibos' && (
                <Recibos
                  recibos={recibos}
                  onDeleteRecibo={handleClearRecibo}
                  onBackToDashboard={() => setActiveTab('painel')}
                />
              )}

              {activeTab === 'relatorios' && (
                <Relatorios
                  socios={socios}
                  mensalidades={pagamentos}
                  contasLuz={contasLuz}
                />
              )}

              {activeTab === 'backup' && (
                <div className="w-full max-w-5xl mx-auto py-6 px-4 space-y-6">
                  <div>
                    <h2 className="text-2xl font-extrabold text-slate-900 font-display flex items-center gap-2">
                      <Database className="w-7 h-7 text-emerald-600 shrink-0" /> Configuração e Cópia de Segurança
                    </h2>
                    <p className="text-sm text-slate-500 mt-1">Garante a autonomia total e proteção física da memória da associação.</p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="bento-card space-y-3.5 text-xs">
                      <h4 className="font-extrabold text-sm text-slate-800 flex items-center gap-1.5 uppercase tracking-wider">
                        <Download className="w-4 h-4 text-emerald-600" /> Exportar Backup do Sistema (.JSON)
                      </h4>
                      <p className="text-slate-500 leading-relaxed font-medium">
                        Faça o download do balanço completo da associação. O arquivo conterá toda a ficha cadastral dos sócios, históricos de pagamentos, faturas divididas da bomba de água e os recibos emitidos.
                      </p>
                      <button
                        onClick={handleExportDatabase}
                        className="bg-slate-900 hover:bg-slate-800 text-white font-extrabold px-4 py-2.5 rounded-xl inline-flex items-center gap-2 transition-all cursor-pointer shadow-xs text-xs shrink-0 self-start mt-2"
                      >
                        <Download className="w-4 h-4" /> Baixar Cópia Completa
                      </button>
                    </div>

                    <div className="bento-card space-y-3.5 text-xs">
                      <h4 className="font-extrabold text-sm text-slate-800 flex items-center gap-1.5 uppercase tracking-wider">
                        <Upload className="w-4 h-4 text-amber-600" /> Importar / Restaurar Banco (JSON)
                      </h4>
                      <p className="text-slate-500 leading-relaxed font-medium">
                        Fez backup em outro celular ou computador? Selecione o arquivo exportado para restaurar instantaneamente todo o andamento financeiro e cadastros locais.
                      </p>
                      
                      <div className="relative inline-block w-full mt-2">
                        <input
                          type="file"
                          accept=".json"
                          onChange={handleImportDatabase}
                          id="importFileBtn"
                          className="hidden"
                          disabled={usuarioAtivo.perfil === 'Consulta'}
                        />
                        <label
                          htmlFor="importFileBtn"
                          className={`bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-700 font-bold px-4 py-2.5 rounded-xl cursor-pointer transition-all inline-flex items-center gap-2 text-xs self-start ${usuarioAtivo.perfil === 'Consulta' ? 'opacity-40 cursor-not-allowed' : ''}`}
                        >
                          <Upload className="w-4 h-4" /> Escolher Arquivo .JSON
                        </label>
                      </div>
                    </div>
                  </div>

                  <div className="bg-rose-50 border border-rose-100 p-6 rounded-[1.25rem] text-xs space-y-3 shadow-xs">
                    <h4 className="font-bold text-rose-850 flex items-center gap-2 uppercase tracking-tight text-sm">
                      <Trash2 className="w-5 h-5 text-rose-600 shrink-0" /> Zona de Risco: Limpar Dados Gerais
                    </h4>
                    <p className="text-slate-600 text-xs leading-relaxed max-w-2xl font-medium">
                      Deseja simular o aplicativo limpo do zero ou forçar a restauração dos dados demonstrativos iniciais? Essa ação removerá irrevogavelmente as alterações manuais do seu navegador.
                    </p>
                    <button
                      onClick={handleResetToDefault}
                      disabled={usuarioAtivo.perfil !== 'Administrador'}
                      className="bg-rose-100 hover:bg-rose-600 text-rose-850 hover:text-white border border-rose-200 font-bold px-4 py-2.5 rounded-xl transition-all text-xs cursor-pointer disabled:opacity-40"
                    >
                      Restaurar Dados Originais de Demonstração
                    </button>
                  </div>
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        )}
      </main>

      {/* FOOTER NO-PRINT LAYOUT */}
      <footer className="no-print mt-auto bg-slate-100/50 w-full text-slate-400 text-[10.5px] border-t border-slate-200 py-5 font-semibold">
        <div className="max-w-7xl mx-auto px-4 flex flex-col md:flex-row justify-between items-center gap-2">
          <span>© 1999 - 2026 Assentamento Nossas Conquistas. Todos os direitos reservados.</span>
          <div className="flex gap-4 items-center">
            <span>Tecnologia Lote Comunitário</span>
            <span>•</span>
            <span>Estável Offline-Ready</span>
          </div>
        </div>
      </footer>

    </div>
  );
}
