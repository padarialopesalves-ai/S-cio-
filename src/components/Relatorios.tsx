import React, { useState, useRef } from 'react';
import { Socio, PagamentoMensalidade, ContaLuzBomba, LISTA_MESES } from '../types';
import { LogoAssociacao } from './Carteirinha';
import { 
  FileText, Printer, TrendingUp, Users, Zap, AlertTriangle 
} from 'lucide-react';
import { printElement } from '../utils/printHelper';

interface RelatoriosProps {
  socios: Socio[];
  mensalidades: PagamentoMensalidade[];
  contasLuz: ContaLuzBomba[];
}

export default function Relatorios({ socios, mensalidades, contasLuz }: RelatoriosProps) {
  const [selectedReportType, setSelectedReportType] = useState<'financeiro' | 'socios' | 'energia'>('financeiro');

  // Calculations for Financial Report
  const totalArrecadadoMensalidades = mensalidades
    .filter(p => p.pago)
    .reduce((sum, p) => sum + p.valorPago, 0);

  const totalPendenteMensalidades = mensalidades
    .filter(p => !p.pago)
    .reduce((sum, p) => sum + 30.00, 0); // 30 is default

  const totalArrecadadoEnergia = contasLuz.reduce((sumConta, conta) => {
    return sumConta + Object.entries(conta.pagamentos)
      .filter(([_, pag]) => pag.pago)
      .reduce((sumPags, [_, pag]) => sumPags + (pag.valorPago || conta.rateioIndividual), 0);
  }, 0);

  const totalPendenteEnergia = contasLuz.reduce((sumConta, conta) => {
    return sumConta + Object.entries(conta.pagamentos)
      .filter(([_, pag]) => !pag.pago)
      .reduce((sumPags, _) => sumPags + conta.rateioIndividual, 0);
  }, 0);

  const caixaTotalArrecadado = totalArrecadadoMensalidades + totalArrecadadoEnergia;
  const caixaTotalPendente = totalPendenteMensalidades + totalPendenteEnergia;

  // Calculations for Membership Report
  const totalAtivos = socios.filter(s => s.status === 'Ativo').length;
  const totalInadimplentes = socios.filter(s => s.status === 'Inadimplente').length;
  const totalDesligados = socios.filter(s => s.status === 'Desligado').length;

  const [showPrintWarning, setShowPrintWarning] = useState(false);
  const reportRef = useRef<HTMLDivElement>(null);

  // Trigger browser print
  const handlePrint = () => {
    const success = printElement(reportRef.current, `Relatorio_${selectedReportType}`);
    if (!success) {
      setShowPrintWarning(true);
    }
  };

  return (
    <div className="w-full max-w-5xl mx-auto py-6 px-4">
      {/* Title & selection panel */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6 no-print bg-white p-4.5 rounded-[1.25rem] border border-slate-200 shadow-xs">
        <div>
          <h2 className="text-2xl font-extrabold text-slate-900 font-display flex items-center gap-2 tracking-tight">
            <FileText className="w-7 h-7 text-emerald-650 shrink-0" /> Emissão de Relatórios Oficiais
          </h2>
          <p className="text-sm text-slate-500 mt-1">Gere demonstrativos, imprima balancetes e audite o andamento comunitário.</p>
        </div>

        <button
          onClick={handlePrint}
          className="w-full sm:w-auto bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs uppercase px-4 pb-2.5 pt-3 rounded-xl transition-colors flex items-center justify-center gap-2 cursor-pointer shadow-xs"
        >
          <Printer className="w-4.5 h-4.5 text-emerald-400" /> Imprimir Relatório
        </button>
      </div>

      {/* Selector tabs - no print */}
      <div className="flex border-b border-slate-200 mb-6 no-print overflow-x-auto scrollbar-none font-medium gap-1">
        <button
          onClick={() => setSelectedReportType('financeiro')}
          className={`pb-3 text-xs md:text-sm font-extrabold border-b-2 px-4 transition-colors cursor-pointer shrink-0 uppercase tracking-wider ${selectedReportType === 'financeiro' ? 'border-slate-900 text-slate-900' : 'border-transparent text-slate-500 hover:text-slate-850'}`}
        >
          📈 Financeiro
        </button>
        <button
          onClick={() => setSelectedReportType('socios')}
          className={`pb-3 text-xs md:text-sm font-extrabold border-b-2 px-4 transition-colors cursor-pointer shrink-0 uppercase tracking-wider ${selectedReportType === 'socios' ? 'border-slate-900 text-slate-900' : 'border-transparent text-slate-500 hover:text-slate-850'}`}
        >
          👥 Censo Geral
        </button>
        <button
          onClick={() => setSelectedReportType('energia')}
          className={`pb-3 text-xs md:text-sm font-extrabold border-b-2 px-4 transition-colors cursor-pointer shrink-0 uppercase tracking-wider ${selectedReportType === 'energia' ? 'border-slate-900 text-slate-900' : 'border-transparent text-slate-500 hover:text-slate-850'}`}
        >
          ⚡ Balanço Energias
        </button>
      </div>

      {/* Main Printable Paper container */}
      <div 
        ref={reportRef}
        className="bg-white border border-slate-200 rounded-[1.25rem] p-6 md:p-8 shadow-sm"
      >
        
        {/* Print Header */}
        <div className="flex items-center justify-between border-b-2 border-slate-900 pb-4 mb-6">
          <div className="flex items-center gap-4">
            <LogoAssociacao className="w-14 h-14 shrink-0" />
            <div>
              <h1 className="text-lg md:text-xl font-black text-slate-900 uppercase font-display leading-tight">
                ATTR Assentamento Nossas Conquistas
              </h1>
              <span className="text-xs text-slate-500 font-mono block mt-1">Relatórios do Sistema de Gestão de Lotes Rural</span>
              <span className="text-[10px] text-slate-400">Emissão: {new Date().toLocaleDateString('pt-BR')} às {new Date().toLocaleTimeString('pt-BR')}</span>
            </div>
          </div>
          <div className="text-right hidden sm:block">
            <span className="text-[9px] text-slate-400 block uppercase font-mono tracking-wider">Tipo Documento</span>
            <span className="text-xs font-extrabold text-slate-900 uppercase font-display block mt-1">
              {selectedReportType === 'financeiro' ? 'Balanço Financeiro Geral' : selectedReportType === 'socios' ? 'Diretório de Sócios' : 'Balanço Energias Bomba'}
            </span>
          </div>
        </div>

        {/* ---------------------------------------------------- */}
        {/* REPORT TYPE 1: FINANCIAL OVERVIEW */}
        {/* ---------------------------------------------------- */}
        {selectedReportType === 'financeiro' && (
          <div className="space-y-6">
            <h3 className="text-sm font-extrabold text-slate-800 uppercase border-b border-slate-100 pb-1.5 flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-emerald-650 shrink-0" /> Demonstrativo de Caixa e Arrecadações
            </h3>

            {/* General metrics */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-slate-50 border border-slate-200 p-4 rounded-xl">
                <span className="text-[10px] text-slate-450 font-bold uppercase block">Mensalidades Recebidas</span>
                <span className="text-xl font-extrabold text-emerald-800 font-display block mt-1">R$ {totalArrecadadoMensalidades.toFixed(2)}</span>
                <span className="text-[9.5px] text-slate-500 font-semibold">Total de parcelas quitadas</span>
              </div>
              <div className="bg-slate-50 border border-slate-200 p-4 rounded-xl">
                <span className="text-[10px] text-slate-450 font-bold uppercase block">Rateios de Luz Recebidos</span>
                <span className="text-xl font-extrabold text-emerald-800 font-display block mt-1">R$ {totalArrecadadoEnergia.toFixed(2)}</span>
                <span className="text-[9.5px] text-slate-500 font-semibold font-sans">Cota coletiva da bomba de água</span>
              </div>
              <div className="bg-slate-900 text-white p-4 rounded-xl border border-slate-950 shadow-xs">
                <span className="text-[10px] text-slate-300 font-bold uppercase block">Caixa Geral Arrecadado</span>
                <span className="text-xl font-extrabold text-emerald-400 font-display block mt-1">R$ {caixaTotalArrecadado.toFixed(2)}</span>
                <span className="text-[9.5px] text-slate-300 font-semibold">Mensalidades + Energias recebidos</span>
              </div>
            </div>

            {/* Defaulter / outstanding summary */}
            <div className="p-4.5 bg-amber-50/50 rounded-xl border border-amber-200 text-xs text-slate-700 space-y-1.5 shadow-xs">
              <h4 className="font-bold text-amber-900 flex items-center gap-1.5 text-xs">
                <AlertTriangle className="w-4.5 h-4.5 shrink-0 text-amber-600" /> Valores em Aberto (Inadimplência Projetada)
              </h4>
              <p className="font-semibold leading-relaxed">
                Existem contribuições ordinárias e cotas de eletricidade lançadas e que aguardam quitação pelos sócios cadastrados.
              </p>
              <div className="grid grid-cols-2 gap-4 mt-3 max-w-sm pt-2.5 border-t border-amber-200">
                <div>
                  <span className="text-[9px] text-slate-500 font-bold block uppercase leading-none pb-1">Mensalidades Pendentes:</span>
                  <strong className="text-amber-805 font-mono text-xs">R$ {totalPendenteMensalidades.toFixed(2)}</strong>
                </div>
                <div>
                  <span className="text-[9px] text-slate-500 font-bold block uppercase leading-none pb-1">Luz da Bomba Pendente:</span>
                  <strong className="text-amber-805 font-mono text-xs">R$ {totalPendenteEnergia.toFixed(2)}</strong>
                </div>
              </div>
            </div>

            {/* Table of Monthly Cash Flows */}
            <div className="space-y-3 pt-2">
              <h4 className="text-[10px] font-extrabold text-slate-450 uppercase tracking-wider">Resumo Financeiro por Mês (Mensalidades - 2026)</h4>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-205 text-slate-405 font-extrabold uppercase text-[10px] tracking-wider">
                      <th className="py-3 px-3">Mês</th>
                      <th className="py-3 px-3">Quitação Registrada</th>
                      <th className="py-3 px-3">Arrecadação Esperada</th>
                      <th className="py-3 px-3 text-right pr-4">Percentual</th>
                    </tr>
                  </thead>
                  <tbody>
                    {LISTA_MESES.map(mes => {
                      const pagdoMes = mensalidades.filter(p => p.mes === mes.valor);
                      const pagos = pagdoMes.filter(p => p.pago);
                      const arrecadado = pagos.reduce((sum, p) => sum + p.valorPago, 0);
                      
                      const numAtivos = socios.filter(s => s.status !== 'Desligado').length;
                      const esperado = numAtivos * 30.00;
                      const perc = esperado > 0 ? (arrecadado / esperado) * 100 : 0;

                      return (
                        <tr key={mes.valor} className="border-b border-slate-100 font-medium text-slate-700 hover:bg-slate-50/50">
                          <td className="py-2.5 px-3 font-extrabold">{mes.nome}</td>
                          <td className="py-2.5 px-3 font-mono font-bold text-emerald-800">R$ {arrecadado.toFixed(2)}</td>
                          <td className="py-2.5 px-3 font-mono text-slate-500">R$ {esperado.toFixed(2)}</td>
                          <td className="py-2.5 px-3">
                            <div className="flex items-center justify-end gap-2">
                              <div className="w-20 bg-slate-100 h-1.5 rounded-full overflow-hidden border border-slate-200/50">
                                <div className="bg-emerald-600 h-full rounded-full" style={{ width: `${Math.min(perc, 100)}%` }} />
                              </div>
                              <span className="font-extrabold text-[11px] text-slate-650 min-w-8 text-right font-mono">{perc.toFixed(0)}%</span>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* ---------------------------------------------------- */}
        {/* REPORT TYPE 2: MEMBERSHIP DIRECTORY */}
        {/* ---------------------------------------------------- */}
        {selectedReportType === 'socios' && (
          <div className="space-y-6">
            <h3 className="text-sm font-extrabold text-slate-800 uppercase border-b border-slate-100 pb-1.5 flex items-center gap-2">
              <Users className="w-5 h-5 text-emerald-650 shrink-0" /> Censo da Comunidade e Diretório de Sócios
            </h3>

            {/* General metrics */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-slate-50 border border-slate-200 p-4 rounded-xl">
                <span className="text-[10px] text-slate-455 font-bold uppercase block">Sócios Ativos</span>
                <span className="text-xl font-extrabold text-emerald-800 font-display block mt-1">{totalAtivos}</span>
                <span className="text-[9.5px] text-slate-500 font-semibold">Regularizados e participando</span>
              </div>
              <div className="bg-slate-50 border border-slate-200 p-4 rounded-xl">
                <span className="text-[10px] text-slate-455 font-bold uppercase block">Sócios Inadimplentes</span>
                <span className="text-xl font-extrabold text-amber-700 font-display block mt-1">{totalInadimplentes}</span>
                <span className="text-[9.5px] text-slate-500 font-semibold font-sans">Com cobranças pendentes</span>
              </div>
              <div className="bg-slate-50 border border-slate-200 p-4 rounded-xl">
                <span className="text-[10px] text-slate-455 font-bold uppercase block">Desligados do Quadro</span>
                <span className="text-xl font-extrabold text-slate-500 font-display block mt-1">{totalDesligados}</span>
                <span className="text-[9.5px] text-slate-500 font-semibold font-sans">Removidos ou transferidos</span>
              </div>
            </div>

            {/* List Table of Members */}
            <div className="space-y-3 pt-2">
              <h4 className="text-[10px] font-extrabold text-slate-455 uppercase tracking-wider">Listagem Oficial de Membros Ativos e Regulares</h4>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200 text-slate-450 font-bold uppercase text-[10px] tracking-wider">
                      <th className="py-3 px-3">Matrícula</th>
                      <th className="py-3 px-3">Nome Completo</th>
                      <th className="py-3 px-3">CPF</th>
                      <th className="py-3 px-3">Telefone</th>
                      <th className="py-3 px-3">Situação</th>
                    </tr>
                  </thead>
                  <tbody>
                    {socios.map(socio => (
                      <tr key={socio.id} className="border-b border-slate-100 text-slate-700 font-medium hover:bg-slate-50/50">
                        <td className="py-2.5 px-3 font-mono font-extrabold text-emerald-800 text-[11.5px]">Nº {socio.matricula}</td>
                        <td className="py-2.5 px-3 font-extrabold text-slate-800">{socio.nomeCompleto}</td>
                        <td className="py-2.5 px-3 font-mono text-slate-500 text-[11px]">{socio.cpf}</td>
                        <td className="py-2.5 px-3 text-[11px] font-mono">{socio.telefone}</td>
                        <td className="py-2.5 px-3">
                          <span className={`px-2 py-0.5 font-bold rounded-sm text-[9px] uppercase tracking-wide border ${socio.status === 'Ativo' ? 'bg-emerald-50 text-emerald-800 border-emerald-100' : socio.status === 'Inadimplente' ? 'bg-amber-50 text-amber-800 border-amber-100' : 'bg-rose-50 text-rose-800 border-rose-100'}`}>
                            {socio.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* ---------------------------------------------------- */}
        {/* REPORT TYPE 3: PUMP LIGHT DIVISION */}
        {/* ---------------------------------------------------- */}
        {selectedReportType === 'energia' && (
          <div className="space-y-6">
            <h3 className="text-sm font-extrabold text-slate-800 uppercase border-b border-slate-100 pb-1.5 flex items-center gap-2">
              <Zap className="w-5 h-5 text-amber-550 shrink-0 font-extrabold" /> Balanço do Rateio de Energia (Água Comum)
            </h3>

            {/* Past bill summaries list */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-slate-50 border border-slate-200 p-4 rounded-xl space-y-1">
                <span className="text-[10px] text-slate-455 font-extrabold uppercase block">Total de Contas Rateadas</span>
                <span className="text-xl font-extrabold text-slate-800 font-display block">{contasLuz.length} Faturas</span>
                <span className="text-xs text-slate-500 block font-semibold">Total das faturas divididas: <strong>R$ {contasLuz.reduce((sum, c) => sum + c.valorTotal, 0).toFixed(2)}</strong></span>
              </div>
              <div className="bg-slate-50 border border-slate-205 p-4 rounded-xl space-y-1">
                <span className="text-[10px] text-slate-455 font-extrabold uppercase block">Adimplência de Cotas de Energia</span>
                <span className="text-xl font-extrabold text-emerald-700 font-display block">R$ {totalArrecadadoEnergia.toFixed(2)}</span>
                <span className="text-xs text-slate-500 block font-semibold font-sans">Aguardando recebimento: <strong className="text-amber-700">R$ {totalPendenteEnergia.toFixed(2)}</strong></span>
              </div>
            </div>

            {/* List and Status code of each Light Bill */}
            <div className="space-y-3 pt-2">
              <h4 className="text-[10px] font-extrabold text-slate-455 uppercase tracking-wider">Demonstrativos das Contas de Energia Coletivas Divididas</h4>
              {contasLuz.map(conta => {
                const totalCalculadoPagos = Object.values(conta.pagamentos)
                  .filter(p => p.pago)
                  .reduce((sum, p) => sum + (p.valorPago || conta.rateioIndividual), 0);

                const countParticipantes = conta.participantesCount;
                const totalCalculadoPendentes = conta.valorTotal - totalCalculadoPagos;

                return (
                  <div key={conta.id} className="bg-slate-50 p-4 rounded-xl border border-slate-200 text-xs space-y-2">
                    <div className="flex justify-between items-center border-b border-slate-200 pb-1.5">
                      <span className="font-extrabold text-slate-800">Fatura {conta.mesReferencia} — Total R$ {conta.valorTotal.toFixed(2)}</span>
                      <span className={`px-2 py-0.5 rounded-sm font-bold text-[9.5px] ${conta.pagoAssociacao ? 'bg-emerald-100 text-emerald-850' : 'bg-amber-100 text-amber-800'}`}>
                        {conta.pagoAssociacao ? 'QUITADO JUNTO À ENERGISA' : 'AGUARDANDO QUITAÇÃO'}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px] text-slate-655 font-semibold">
                      <div>
                        <span className="font-bold block text-slate-450 text-[10px] uppercase">Participantes:</span>
                        <strong className="text-slate-805">{countParticipantes} Sócios</strong>
                      </div>
                      <div>
                        <span className="font-bold block text-slate-455 text-[10px] uppercase">Cota Unitária:</span>
                        <strong className="text-slate-805">R$ {conta.rateioIndividual.toFixed(2)}</strong>
                      </div>
                      <div>
                        <span className="font-bold block text-slate-455 text-[10px] uppercase">Montante Pago:</span>
                        <strong className="text-emerald-750 font-mono">R$ {totalCalculadoPagos.toFixed(2)}</strong>
                      </div>
                      <div>
                        <span className="font-bold block text-slate-455 text-[10px] uppercase">Montante em Aberto:</span>
                        <strong className="text-amber-705 font-mono">R$ {totalCalculadoPendentes.toFixed(2)}</strong>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* ---------------------------------------------------- */}
        {/* PRINTABLE FOOTER SIGN BAR */}
        {/* ---------------------------------------------------- */}
        <div className="hidden print:flex justify-between items-end mt-20 pt-8 border-t border-dashed border-slate-300 select-none font-medium">
          <div className="flex flex-col items-center">
            <div className="h-4" />
            <div className="w-48 border-t border-slate-400 text-center pt-1 text-[9px] text-slate-500 uppercase tracking-tight font-mono font-bold">
              Rita de Cássia / Tesouraria
            </div>
          </div>
          <div className="text-center text-[8.5px] text-slate-400 font-semibold font-mono">
            Associação de Trabalhadores do Assentamento Nossas Conquistas
          </div>
          <div className="flex flex-col items-center animate-none">
            <div className="h-4" />
            <div className="w-48 border-t border-slate-400 text-center pt-1 text-[9px] text-slate-500 uppercase tracking-tight font-mono font-bold">
              Carlos Henrique / Presidente
            </div>
          </div>
        </div>

      </div>

      {showPrintWarning && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 no-print">
          <div className="bg-white rounded-2xl max-w-md w-full border border-slate-200 p-6 shadow-2xl space-y-4 text-left">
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

            <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 text-xs text-slate-655 space-y-2.5 font-medium leading-relaxed">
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
                  const success = printElement(reportRef.current, `Relatorio_${selectedReportType}`);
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
