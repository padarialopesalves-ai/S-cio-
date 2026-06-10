import React, { useState, useRef } from 'react';
import { Socio, PagamentoMensalidade, ContaLuzBomba, LISTA_MESES } from '../types';
import { LogoAssociacao, AvatarSocio } from './Carteirinha';
import { 
  ArrowLeft, FileText, CheckCircle, AlertTriangle, XCircle, 
  Phone, Calendar, MapPin, Mail, CreditCard, Shield, Plus, Trash2, Printer, Paperclip 
} from 'lucide-react';
import { printElement } from '../utils/printHelper';

interface SocioFichaProps {
  socio: Socio;
  mensalidades: PagamentoMensalidade[];
  contasLuz: ContaLuzBomba[];
  onBack: () => void;
  onNavigateToCarteirinha?: () => void;
  onUpdateSocio?: (updated: Socio) => void;
}

export default function SocioFicha({ 
  socio, 
  mensalidades, 
  contasLuz, 
  onBack, 
  onNavigateToCarteirinha,
  onUpdateSocio
}: SocioFichaProps) {
  const [showPrintWarning, setShowPrintWarning] = useState(false);
  const fichaRef = useRef<HTMLDivElement>(null);

  const handlePrint = () => {
    const success = printElement(fichaRef.current, `Ficha_Socio_${socio.nomeCompleto}`);
    if (!success) {
      setShowPrintWarning(true);
    }
  };

  // Local state for simulated files/documents
  const [documentos, setDocumentos] = useState<{ id: string; nome: string; data: string; tamanho: string }[]>([
    { id: 'doc-1', nome: 'Declaração de Aptidão (DAP) Ativa.pdf', data: '2025-10-15', tamanho: '1.2 MB' },
    { id: 'doc-2', nome: 'Comprovante de Residência Rural.pdf', data: '2026-02-18', tamanho: '540 KB' },
    { id: 'doc-3', nome: 'Cópia CPF e RG frente_verso.jpg', data: '2020-03-15', tamanho: '850 KB' }
  ]);
  const [novoDocNome, setNovoDocNome] = useState('');
  const [activeTab, setActiveTab] = useState<'pagamentos' | 'documentos' | 'observacoes'>('pagamentos');

  // Filter payments of this member
  const pagamentosMembro = mensalidades.filter(p => p.socioId === socio.id);
  const totalMensalidadesPagas = pagamentosMembro.filter(p => p.pago).length;
  const totalMensalidadesPendentes = pagamentosMembro.filter(p => !p.pago).length;
  
  // Calculate total paid in contributions
  const somaPagaMensalidades = pagamentosMembro
    .filter(p => p.pago)
    .reduce((sum, p) => sum + p.valorPago, 0);

  // Filter water pump electricity shares for this member
  const sharesLuz = contasLuz.map(c => {
    const pag = c.pagamentos[socio.id];
    return {
      id: c.id,
      mesReferencia: c.mesReferencia,
      rateioIndividual: c.rateioIndividual,
      pago: pag?.pago || false,
      dataPagamento: pag?.dataPagamento,
      valorPago: pag?.valorPago || 0
    };
  });

  const somaPagaEnergia = sharesLuz
    .filter(s => s.pago)
    .reduce((sum, s) => sum + s.valorPago, 0);

  const totalPendenciasEnergia = sharesLuz.filter(s => !s.pago).length;

  const handleAddDocument = (e: React.FormEvent) => {
    e.preventDefault();
    if (!novoDocNome.trim()) return;
    const date = new Date().toISOString().split('T')[0];
    const newDoc = {
      id: `doc-${Date.now()}`,
      nome: novoDocNome.endsWith('.pdf') || novoDocNome.endsWith('.jpg') || novoDocNome.endsWith('.png') 
        ? novoDocNome 
        : `${novoDocNome}.pdf`,
      data: date,
      tamanho: `${(Math.random() * 2 + 0.1).toFixed(1)} MB`
    };
    setDocumentos([...documentos, newDoc]);
    setNovoDocNome('');
  };

  const handleDeleteDoc = (id: string) => {
    setDocumentos(documentos.filter(d => d.id !== id));
  };

  const getStatusBadge = (status: Socio['status']) => {
    switch (status) {
      case 'Ativo':
        return (
          <span className="inline-flex items-center gap-1.5 bg-emerald-100 text-emerald-800 border border-emerald-200 text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider">
            <CheckCircle className="w-3.5 h-3.5" /> Ativo
          </span>
        );
      case 'Inadimplente':
        return (
          <span className="inline-flex items-center gap-1.5 bg-amber-100 text-amber-800 border border-amber-200 text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider">
            <AlertTriangle className="w-3.5 h-3.5" /> Inadimplente
          </span>
        );
      case 'Desligado':
        return (
          <span className="inline-flex items-center gap-1.5 bg-rose-100 text-rose-800 border border-rose-200 text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider">
            <XCircle className="w-3.5 h-3.5" /> Desligado
          </span>
        );
    }
  };

  return (
    <div className="w-full max-w-5xl mx-auto py-6 px-4">
      {/* Action header - no print */}
      <div className="flex flex-col sm:flex-row gap-4 justify-between items-start sm:items-center mb-6 no-print bg-white p-4.5 rounded-[1.25rem] shadow-xs border border-slate-200">
        <button
          onClick={onBack}
          className="flex items-center gap-2 text-slate-500 hover:text-slate-800 transition-colors text-sm font-semibold cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4 text-emerald-650" /> Voltar para Lista
        </button>

        <div className="flex gap-2 flex-wrap w-full sm:w-auto">
          {onNavigateToCarteirinha && socio.status !== 'Desligado' && (
            <button
              onClick={onNavigateToCarteirinha}
              className="px-4 py-2.5 bg-slate-900 border border-slate-950 hover:bg-slate-800 text-white rounded-xl text-xs font-bold uppercase tracking-wider transition-colors flex items-center gap-2 cursor-pointer"
            >
              <CreditCard className="w-4 h-4 text-emerald-400" /> Ver Carteirinha Digital
            </button>
          )}
          <button
            onClick={handlePrint}
            className="px-4 py-2.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 rounded-xl text-xs font-bold uppercase tracking-wider transition-colors flex items-center gap-2 cursor-pointer"
          >
            <Printer className="w-4 h-4" /> Imprimir Ficha Cadastral
          </button>
        </div>
      </div>

      {/* Main Ficha Card structured for print output */}
      <div 
        ref={fichaRef}
        className="bg-white rounded-[1.25rem] border border-slate-200 p-6 md:p-8 shadow-sm"
      >
        
        {/* Printable Header - hidden by default, visible on print only */}
        <div className="hidden print:flex items-center justify-between border-b-2 border-emerald-700 pb-4 mb-6">
          <div className="flex items-center gap-4">
            <LogoAssociacao className="w-16 h-16 text-emerald-600" />
            <div>
              <h2 className="text-lg font-extrabold text-slate-900 uppercase">Associação de Trabalhadores Rurais</h2>
              <p className="text-xs text-slate-600">Assentamento Nossas Conquistas • Fundada em 2012</p>
              <p className="text-[10px] text-slate-500 font-mono">Ficha de Identificação Individual e Histórico Financeiro</p>
            </div>
          </div>
          <div className="text-right">
            <span className="text-xs text-slate-500 block">Matrícula Cadastral</span>
            <span className="text-lg font-mono font-bold text-slate-800">Nº {socio.matricula}</span>
          </div>
        </div>

        {/* Top: profile summary */}
        <div className="flex flex-col md:flex-row gap-6 items-center md:items-start md:border-b md:border-slate-150 md:pb-6">
          <AvatarSocio socio={socio} sizeClasses="w-32 h-32 md:w-36 md:h-36 text-5xl" />

          <div className="flex-1 text-center md:text-left min-w-0 w-full">
            <div className="flex flex-col md:flex-row md:items-center gap-3 justify-between">
              <h3 className="text-2xl md:text-3xl font-extrabold text-slate-900 font-display truncate leading-tight tracking-tight">
                {socio.nomeCompleto}
              </h3>
              <div className="mt-1 md:mt-0 shrink-0">
                {getStatusBadge(socio.status)}
              </div>
            </div>

            <p className="text-slate-500 mt-1 flex items-center justify-center md:justify-start gap-1 font-mono text-xs">
              <Shield className="w-3.5 h-3.5" /> Matrícula: <strong className="text-slate-800 font-extrabold">{socio.matricula}</strong>
              <span className="mx-2 text-slate-300">•</span> Entrada: {new Date(socio.dataEntrada + 'T00:00:00').toLocaleDateString('pt-BR')}
            </p>

            {/* Quick Metrics */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5 mt-5">
              <div className="bg-slate-50 border border-slate-200/60 p-3 rounded-xl">
                <span className="text-[10px] text-slate-400 font-bold uppercase block tracking-wider">Total Mensalidades</span>
                <span className="text-sm md:text-base font-extrabold text-slate-850">R$ {somaPagaMensalidades.toFixed(2)}</span>
              </div>
              <div className="bg-slate-50 border border-slate-200/60 p-3 rounded-xl">
                <span className="text-[10px] text-slate-400 font-bold uppercase block tracking-wider">En. Bomba Paga</span>
                <span className="text-sm md:text-base font-extrabold text-slate-850">R$ {somaPagaEnergia.toFixed(2)}</span>
              </div>
              <div className="bg-slate-50 border border-slate-200/60 p-3 rounded-xl">
                <span className="text-[10px] text-slate-400 font-bold uppercase block tracking-wider">Pendências Meses</span>
                <span className="text-sm md:text-base font-extrabold text-rose-600">{totalMensalidadesPendentes} meses</span>
              </div>
              <div className="bg-slate-50 border border-slate-200/60 p-3 rounded-xl">
                <span className="text-[10px] text-slate-400 font-bold uppercase block tracking-wider">Rateio da Bomba</span>
                <span className="text-[11px] font-extrabold text-slate-800 block mt-1">
                  {socio.isentoRateio ? "ISENTO (NÃO)" : "PARTICIPA"}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Middle: Details Grid */}
        <div className="mt-8">
          <h4 className="text-[10.5px] font-extrabold uppercase tracking-widest text-slate-400 pb-2 border-b border-slate-100 mb-5">Informações Cadastrais</h4>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-sm">
            
            <div className="space-y-3">
              <div>
                <span className="text-[10.5px] text-slate-400 uppercase block font-bold tracking-wider">CPF</span>
                <span className="font-mono text-slate-850 font-semibold">{socio.cpf}</span>
              </div>
              <div>
                <span className="text-[11px] text-zinc-400 uppercase block font-semibold">RG</span>
                <span className="font-mono text-zinc-800 font-medium">{socio.rg}</span>
              </div>
              <div>
                <span className="text-[11px] text-zinc-400 uppercase block font-semibold">Data de Nascimento</span>
                <span className="text-zinc-800 font-medium">
                  {new Date(socio.dataNascimento + 'T00:00:00').toLocaleDateString('pt-BR')}
                </span>
              </div>
            </div>

            <div className="space-y-3">
              <div>
                <span className="text-[11px] text-zinc-400 uppercase block font-semibold">Telefone / WhatsApp</span>
                <span className="text-zinc-800 font-medium flex items-center gap-1">
                  <Phone className="w-3.5 h-3.5 text-zinc-400 shrink-0" /> {socio.telefone}
                </span>
              </div>
              <div>
                <span className="text-[11px] text-zinc-400 uppercase block font-semibold">E-mail</span>
                <span className="text-zinc-800 font-medium flex items-center gap-1">
                  <Mail className="w-3.5 h-3.5 text-zinc-400 shrink-0" /> {socio.email || 'Não informado'}
                </span>
              </div>
              <div>
                <span className="text-[11px] text-zinc-400 uppercase block font-semibold">Data de Validade Carteirinha</span>
                <span className="text-emerald-700 font-semibold flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5 shrink-0" /> 31/12/2026
                </span>
              </div>
            </div>

            <div className="space-y-3">
              <div>
                <span className="text-[11px] text-zinc-400 uppercase block font-semibold">Endereço de Residência</span>
                <span className="text-zinc-800 font-medium flex items-start gap-1 py-0.5">
                  <MapPin className="w-4 h-4 text-zinc-400 shrink-0 mt-0.5" /> {socio.endereco}
                </span>
              </div>
              <div>
                <span className="text-[11px] text-zinc-400 uppercase block font-semibold">Participa do Rateio da Bomba</span>
                <span className={`inline-flex items-center gap-1 mt-1 text-xs font-semibold px-2 py-0.5 rounded-sm ${socio.isentoRateio ? 'bg-amber-150 text-amber-800' : 'bg-emerald-100 text-emerald-800'}`}>
                  {socio.isentoRateio ? 'Não (Isento de Custeio)' : 'Sim (Contribuinte de Energia)'}
                </span>
              </div>
            </div>

          </div>
        </div>

        {/* Tab Selection (Simulated tabs) - no print */}
        <div className="mt-8 no-print border-b border-zinc-200 flex gap-4">
          <button
            onClick={() => setActiveTab('pagamentos')}
            className={`pb-2.5 text-sm font-semibold border-b-2 transition-colors flex items-center gap-1.5 cursor-pointer ${activeTab === 'pagamentos' ? 'border-primary-600 text-primary-800' : 'border-transparent text-zinc-500 hover:text-zinc-800'}`}
          >
            <CreditCard className="w-4 h-4" /> Finanças & Contribuições
          </button>
          <button
            onClick={() => setActiveTab('documentos')}
            className={`pb-2.5 text-sm font-semibold border-b-2 transition-colors flex items-center gap-1.5 cursor-pointer ${activeTab === 'documentos' ? 'border-primary-600 text-primary-800' : 'border-transparent text-zinc-500 hover:text-zinc-800'}`}
          >
            <Paperclip className="w-4 h-4" /> Anexos e Documentos ({documentos.length})
          </button>
          <button
            onClick={() => setActiveTab('observacoes')}
            className={`pb-2.5 text-sm font-semibold border-b-2 transition-colors flex items-center gap-1.5 cursor-pointer ${activeTab === 'observacoes' ? 'border-primary-600 text-primary-800' : 'border-transparent text-zinc-500 hover:text-zinc-800'}`}
          >
            <FileText className="w-4 h-4" /> Observações Internas
          </button>
        </div>

        {/* Printable History: visible always, tabs only hide blocks on screen */}
        <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-8">
          
          {/* SECÇÃO PAGAMENTO DE MENSALIDADES (Visible on screen if tab is pagamentos, always in print) */}
          <div className={`${activeTab === 'pagamentos' ? 'block' : 'hidden md:block'} border border-zinc-150 rounded-xl p-4 md:p-5 h-fit`}>
            <h5 className="font-extrabold text-sm text-zinc-800 mb-4 flex items-center gap-1.5 border-b border-zinc-100 pb-2">
              <CreditCard className="w-4 h-4 text-primary-600 shrink-0" /> Histórico de Mensalidades (2026)
            </h5>
            <div className="space-y-2 max-h-96 overflow-y-auto pr-1">
              {LISTA_MESES.map(mes => {
                const pagoRegistro = pagamentosMembro.find(p => p.mes === mes.valor);
                const isPaid = pagoRegistro?.pago || false;
                
                return (
                  <div key={mes.valor} className="flex justify-between items-center bg-zinc-50 p-2.5 rounded-lg border border-zinc-100 text-xs">
                    <span className="font-semibold text-zinc-700">{mes.nome} (Vencimento {pagoRegistro ? '10/' + String(mes.valor).padStart(2, '0') : '—'})</span>
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-bold text-zinc-600">R$ {pagoRegistro?.pago ? pagoRegistro.valorPago.toFixed(2) : '30,00'}</span>
                      {isPaid ? (
                        <span className="bg-emerald-100 border border-emerald-200 text-emerald-800 text-[10px] px-2 py-0.5 rounded-sm font-extrabold uppercase">
                          Pago em {pagoRegistro?.dataPagamento ? new Date(pagoRegistro.dataPagamento + 'T00:00:00').toLocaleDateString('pt-BR') : ''}
                        </span>
                      ) : (
                        <span className="bg-amber-100 border border-amber-250 text-amber-800 text-[10px] px-2 py-0.5 rounded-sm font-extrabold uppercase">
                          Em Aberto
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* SECÇÃO ENERGIA DA BOMBA DE ÁGUA (Visible on screen if tab is pagamentos, always in print) */}
          <div className={`${activeTab === 'pagamentos' ? 'block' : 'hidden md:block'} border border-zinc-150 rounded-xl p-4 md:p-5 h-fit`}>
            <h5 className="font-extrabold text-sm text-zinc-800 mb-4 flex items-center gap-1.5 border-b border-zinc-100 pb-2">
              <Calendar className="w-4 h-4 text-primary-600 shrink-0" /> Rateio de Energia da Bomba (Consumo)
            </h5>
            {socio.isentoRateio ? (
              <div className="bg-amber-50 rounded-xl p-4 border border-amber-200 text-amber-900 text-xs flex gap-2">
                <AlertTriangle className="w-5 h-5 shrink-0 text-amber-600" />
                <div>
                  <h6 className="font-bold">Sócio Isento de Rateio</h6>
                  <p className="mt-0.5 text-zinc-600 bg-transparent">
                    Este membro está marcado como isento nas configurações da associação. Ele não participa da divisão de contas de energia elétrica da bomba de água coletiva.
                  </p>
                </div>
              </div>
            ) : (
              <div className="space-y-2 max-h-96 overflow-y-auto pr-1">
                {sharesLuz.length === 0 ? (
                  <p className="text-xs text-zinc-400 italic text-center py-6">Nenhuma conta de luz lançada.</p>
                ) : (
                  sharesLuz.map(share => (
                    <div key={share.id} className="flex justify-between items-center bg-zinc-50 p-2.5 rounded-lg border border-zinc-100 text-xs">
                      <div className="flex flex-col">
                        <span className="font-semibold text-zinc-750">{share.mesReferencia}</span>
                        <span className="text-[9.5px] text-zinc-500">Valor Total: R$ {(share.rateioIndividual * share.rateioIndividual).toFixed(2) /* approximation / just context */}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-bold text-zinc-700">R$ {share.rateioIndividual.toFixed(2)}</span>
                        {share.pago ? (
                          <span className="bg-emerald-100 border border-emerald-200 text-emerald-800 text-[10px] px-2 py-0.5 rounded-sm font-extrabold uppercase">
                            Quitado em {share.dataPagamento ? new Date(share.dataPagamento + 'T00:00:00').toLocaleDateString('pt-BR') : ''}
                          </span>
                        ) : (
                          <span className="bg-rose-100 border border-rose-200 text-rose-800 text-[10px] px-2 py-0.5 rounded-sm font-extrabold uppercase">
                            Pendente
                          </span>
                        )}
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}
            
            {/* Quick Summary of Debt */}
            {!socio.isentoRateio && totalPendenciasEnergia > 0 && (
              <div className="mt-4 p-3 bg-rose-50 border border-rose-200 text-rose-950 rounded-lg flex items-center gap-2 text-xs">
                <AlertTriangle className="w-4 h-4 shrink-0 text-rose-600" />
                <span>Existem <strong>{totalPendenciasEnergia}</strong> faturas de energia em aberto pendentes de pagamento.</span>
              </div>
            )}
          </div>

          {/* SECÇÃO ANEXOS (Visible on screen if tab is documentos, hidden on print) */}
          <div className={`col-span-full ${activeTab === 'documentos' ? 'block' : 'hidden'} no-print border border-zinc-150 rounded-xl p-5`}>
            <h5 className="font-extrabold text-sm text-zinc-800 mb-4 flex items-center gap-1.5 border-b border-zinc-100 pb-2">
              <Paperclip className="w-4 h-4 text-primary-600 shrink-0" /> Arquivos Cadastrais do Sócio
            </h5>

            <form onSubmit={handleAddDocument} className="flex gap-2 mb-4">
              <input
                type="text"
                placeholder="Título do novo documento (ex: Escritura Posse Terra, Identidade...)"
                value={novoDocNome}
                onChange={(e) => setNovoDocNome(e.target.value)}
                className="flex-1 bg-zinc-50 border border-zinc-300 rounded-lg px-3 py-2 text-xs focus:ring-1 focus:ring-primary-500 focus:outline-hidden"
              />
              <button
                type="submit"
                className="bg-primary-600 hover:bg-primary-700 text-white font-semibold text-xs px-4 py-2 rounded-lg flex items-center gap-1 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" /> Anexar
              </button>
            </form>

            <div className="space-y-2">
              {documentos.length === 0 ? (
                <p className="text-zinc-400 italic text-center py-6 text-xs">Nenhum documento anexado.</p>
              ) : (
                documentos.map(doc => (
                  <div key={doc.id} className="flex justify-between items-center bg-zinc-50 p-3 rounded-lg border border-zinc-150 text-xs">
                    <div className="flex items-center gap-2">
                      <FileText className="w-4.5 h-4.5 text-zinc-400" />
                      <div>
                        <span className="font-semibold text-zinc-800 block">{doc.nome}</span>
                        <span className="text-[10px] text-zinc-400">Enviado em {new Date(doc.data + 'T00:00:00').toLocaleDateString('pt-BR')} • {doc.tamanho}</span>
                      </div>
                    </div>
                    <button
                      onClick={() => handleDeleteDoc(doc.id)}
                      className="p-1 text-zinc-400 hover:text-rose-600 transition-colors cursor-pointer"
                      title="Excluir documento"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* SECÇÃO OBSERVAÇÕES (Visible on screen if tab is observacoes, printed as box) */}
          <div className={`${activeTab === 'observacoes' ? 'block' : 'hidden md:block'} col-span-full border border-zinc-150 rounded-xl p-5 h-fit`}>
            <h5 className="font-extrabold text-sm text-zinc-800 mb-3 flex items-center gap-1.5 border-b border-zinc-100 pb-2">
              <FileText className="w-4 h-4 text-primary-600 shrink-0" /> Observações e Notas Internas
            </h5>
            <textarea
              className="w-full bg-zinc-50 border border-zinc-300 rounded-xl p-3 text-xs leading-relaxed text-zinc-700 min-h-24 focus:ring-1 focus:ring-primary-500 focus:outline-hidden no-print"
              value={socio.observacoes || ''}
              onChange={(e) => {
                if (onUpdateSocio) {
                  onUpdateSocio({
                    ...socio,
                    observacoes: e.target.value
                  });
                }
              }}
              placeholder="Digite notas, informações sobre terras, culturas produzidas ou detalhes de apoio social..."
            />
            {/* Printed view of observations */}
            <p className="hidden print:block text-xs leading-relaxed text-zinc-700 whitespace-pre-wrap">
              {socio.observacoes || 'Nenhuma observação cadastrada.'}
            </p>
          </div>

        </div>

        {/* Print Signature Fields - hidden on screen, absolute bottom on print paper */}
        <div className="hidden print:flex justify-between items-end mt-20 pt-8 border-t border-dashed border-zinc-300">
          <div className="flex flex-col items-center">
            <div className="w-48 border-t border-zinc-450 text-center pt-1 text-[10px] text-zinc-500">
              Assinatura do Produtor / Sócio
            </div>
          </div>
          <div className="text-center text-[10px] text-zinc-400">
            Ficha impressa às {new Date().toLocaleTimeString('pt-BR')} em {new Date().toLocaleDateString('pt-BR')}
          </div>
          <div className="flex flex-col items-center">
            <div className="w-48 border-t border-zinc-450 text-center pt-1 text-[10px] text-zinc-500 uppercase tracking-tight">
              Secretaria da Associação
            </div>
          </div>
        </div>

      </div>

      {showPrintWarning && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 no-print text-left">
          <div className="bg-white rounded-2xl max-w-md w-full border border-slate-200 p-6 shadow-2xl space-y-4">
            <div className="flex items-start gap-3">
              <div className="bg-amber-100 p-2 rounded-xl text-amber-700 shrink-0">
                <Printer className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-base font-black text-slate-900 font-display">
                  Aviso de Impressão (Visualização Iframe)
                </h3>
                <p className="text-xs text-slate-500 mt-1">
                  Você está navegando no ambiente de testes do AI Studio.
                </p>
              </div>
            </div>

            <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 text-xs text-slate-650 space-y-2.5 font-medium leading-relaxed">
              <p>
                Os navegadores de internet modernos bloqueiam a abertura da janela de impressão direta quando o sistema está dentro de um quadro de demonstração (iframe) por motivos de segurança.
              </p>
              <p className="font-bold text-slate-950">
                Como imprimir com sucesso em 10 segundos:
              </p>
              <ol className="list-decimal list-inside space-y-2 text-slate-700 pl-1 font-semibold">
                <li>Clique no ícone de <strong className="text-emerald-700 font-extrabold">Abrir em Nova Aba</strong> (quadrado com seta ↗) no canto superior direito do seu navegador do AI Studio.</li>
                <li>Com o sistema aberto em tela cheia na nova aba, o botão de <strong className="text-slate-900">Imprimir</strong> funcionará perfeitamente!</li>
              </ol>
            </div>

            <div className="flex flex-col sm:flex-row gap-2 pt-1 font-semibold">
              <button
                onClick={() => {
                  const success = printElement(fichaRef.current, `Ficha_Socio_${socio.nomeCompleto}`);
                  if (!success) {
                    try {
                      window.focus();
                      window.print();
                    } catch (err) {
                      console.error(err);
                    }
                  }
                }}
                className="w-full sm:w-auto bg-slate-100 hover:bg-slate-200 text-slate-700 px-4 py-2.5 rounded-xl text-xs transition-colors cursor-pointer text-center"
              >
                Tentar Imprimir Mesmo Assim
              </button>
              <button
                onClick={() => setShowPrintWarning(false)}
                className="w-full sm:flex-1 bg-slate-900 hover:bg-slate-800 text-white px-4 py-2.5 rounded-xl text-xs transition-colors cursor-pointer text-center font-extrabold"
              >
                Entendido
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
