import React, { useState } from 'react';
import { Socio, ContaLuzBomba } from '../types';
import { 
  Zap, Plus, CheckCircle, AlertTriangle, Printer, 
  Settings, Users, DollarSign, Calendar, RefreshCw, Check, Receipt, X 
} from 'lucide-react';

interface EnergiaBombaProps {
  socios: Socio[];
  contasLuz: ContaLuzBomba[];
  onAddContaLuz: (valorTotal: number, mesReferencia: string, vencimento: string) => void;
  onUpdateContaLuzPagamento: (contaId: string, socioId: string, pago: boolean, valorPago: number) => void;
  onUpdateContaLuzParticipacao: (contaId: string, socioId: string, participa: boolean) => void;
  onGenerateReceipt: (socio: Socio, mesNome: string, valor: number, tipo: 'Energia') => void;
  permissaoUsuario: 'Administrador' | 'Tesoureiro' | 'Secretário' | 'Consulta';
}

export default function EnergiaBomba({
  socios,
  contasLuz,
  onAddContaLuz,
  onUpdateContaLuzPagamento,
  onUpdateContaLuzParticipacao,
  onGenerateReceipt,
  permissaoUsuario
}: EnergiaBombaProps) {
  // Local state for launching a bill
  const [showLaunchForm, setShowLaunchForm] = useState(false);
  const [valorTotal, setValorTotal] = useState('1200.00');
  const [mesReferencia, setMesReferencia] = useState('Junho/2026');
  const [dataVencimento, setDataVencimento] = useState('2026-06-20');

  // Currently viewed / detailed bill
  const [selectedBillId, setSelectedBillId] = useState<string | null>(
    contasLuz.length > 0 ? contasLuz[contasLuz.length - 1].id : null
  );

  const selectedBill = contasLuz.find(c => c.id === selectedBillId);

  const handleLaunchBill = (e: React.FormEvent) => {
    e.preventDefault();
    if (!valorTotal || Number(valorTotal) <= 0 || !mesReferencia || !dataVencimento) return;
    
    onAddContaLuz(Number(valorTotal), mesReferencia, dataVencimento);
    setShowLaunchForm(false);
    
    // Set selected bill to newest created (which will be generated in App.tsx state)
    // We can auto-select the latest one
  };

  // Auto update selection if list changes or none selected
  React.useEffect(() => {
    if (contasLuz.length > 0 && !selectedBillId) {
      setSelectedBillId(contasLuz[contasLuz.length - 1].id);
    }
  }, [contasLuz, selectedBillId]);
  return (
    <div className="w-full max-w-5xl mx-auto py-6 px-4">
      {/* Title & launch description header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
        <div>
          <h2 className="text-2xl font-extrabold text-slate-900 font-display flex items-center gap-2 tracking-tight">
            <Zap className="w-7 h-7 text-amber-550 shrink-0" /> Rateio de Energia da Bomba
          </h2>
          <p className="text-sm text-slate-500 mt-1">Lançamento de faturas de luz de irrigação e divisão automática entre sócios ativos.</p>
        </div>

        {permissaoUsuario !== 'Consulta' && permissaoUsuario !== 'Secretário' && (
          <button
            onClick={() => setShowLaunchForm(!showLaunchForm)}
            className="w-full sm:w-auto bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs uppercase px-4.5 py-3 rounded-xl transition-colors flex items-center justify-center gap-2 shadow-xs cursor-pointer tracking-wider"
          >
            <Plus className="w-4 h-4 text-emerald-400" /> Dividir Nova Conta de Luz
          </button>
        )}
      </div>

      {/* Launcher form */}
      {showLaunchForm && (
        <form onSubmit={handleLaunchBill} className="bg-amber-50/50 border border-amber-200 rounded-[1.25rem] p-5 md:p-6 mb-6 space-y-4 animate-in slide-in-from-top duration-200 shadow-xs">
          <h4 className="text-xs font-extrabold text-amber-905 uppercase flex items-center gap-1 leading-none tracking-wider">
            <Zap className="w-4.5 h-4.5 text-amber-600 animate-pulse" /> Detalhes da Nova Conta de Energia Coletiva
          </h4>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-[10px] font-extrabold text-slate-500 uppercase mb-1">Valor Total da Fatura (Luz) *</label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400">R$</span>
                <input
                  type="number"
                  step="0.01"
                  value={valorTotal}
                  onChange={(e) => setValorTotal(e.target.value)}
                  placeholder="Ex: 1200.00"
                  className="w-full bg-white border border-slate-200 rounded-xl pl-9 pr-3 py-2.5 text-xs font-bold text-slate-800 focus:outline-hidden"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-[10px] font-extrabold text-slate-500 uppercase mb-1">Mês de Referência *</label>
              <input
                type="text"
                value={mesReferencia}
                onChange={(e) => setMesReferencia(e.target.value)}
                placeholder="Ex: Junho/2026"
                className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2.5 text-xs font-bold text-slate-800 focus:outline-hidden"
                required
              />
            </div>

            <div>
              <label className="block text-[10px] font-extrabold text-slate-500 uppercase mb-1">Data de Vencimento *</label>
              <input
                type="date"
                value={dataVencimento}
                onChange={(e) => setDataVencimento(e.target.value)}
                className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2.5 text-xs font-bold text-slate-800 focus:outline-hidden"
                required
              />
            </div>
          </div>

          <div className="flex gap-2 justify-end">
            <button
              type="button"
              onClick={() => setShowLaunchForm(false)}
              className="bg-white hover:bg-slate-50 border border-slate-200 text-slate-600 font-bold text-xs px-3.5 py-1.5 rounded-lg cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="bg-amber-600 hover:bg-amber-700 text-white font-extrabold text-xs px-4 py-1.5 rounded-lg cursor-pointer flex items-center gap-1"
            >
              <RefreshCw className="w-3.5 h-3.5" /> Calcular Rateios
            </button>
          </div>
        </form>
      )}

      {/* Bill chooser row */}
      {contasLuz.length > 0 && (
        <div className="flex gap-2.5 items-center overflow-x-auto pb-4 scrollbar-none font-medium mb-1">
          <span className="text-xs text-slate-400 font-bold shrink-0 uppercase tracking-wider">Histórico Rateio:</span>
          {contasLuz.map(c => (
            <button
              key={c.id}
              onClick={() => setSelectedBillId(c.id)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold cursor-pointer shrink-0 border transition-all ${selectedBillId === c.id ? 'bg-slate-900 border-slate-950 text-white font-bold shadow-xs' : 'bg-white border-slate-200 hover:border-slate-350 text-slate-600'}`}
            >
              ⚡ {c.mesReferencia} (R$ {c.valorTotal.toFixed(2)})
            </button>
          ))}
        </div>
      )}

      {/* Detailed calculations of selected bill */}
      {selectedBill ? (
        <div className="space-y-6">
          {/* Main Calculation Board Banner - Premium Slate Bento */}
          <div className="bg-slate-900 text-white p-6 rounded-[1.25rem] shadow-sm border border-slate-800 relative overflow-hidden flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
            <div className="absolute right-[-40px] top-[-40px] w-40 h-40 bg-white/5 rounded-full pointer-events-none" />
            <div className="absolute left-1/3 bottom-[-20px] w-24 h-24 bg-white/5 rounded-full pointer-events-none" />
            
            <div className="space-y-1 relative z-10">
              <span className="text-xs font-bold text-emerald-400 uppercase tracking-widest">{selectedBill.mesReferencia} — Irrigação Coletiva</span>
              <h3 className="text-3xl font-extrabold font-display text-white">R$ {selectedBill.valorTotal.toFixed(2)}</h3>
              <p className="text-xs text-slate-400 font-medium">
                Vencimento da fatura: <strong className="text-slate-200 font-mono">{new Date(selectedBill.dataVencimento + 'T00:00:00').toLocaleDateString('pt-BR')}</strong> • Irrigação Ativa
              </p>
            </div>

            <div className="flex gap-4 relative z-10 shrink-0 w-full md:w-auto border-t md:border-t-0 border-white/10 pt-4 md:pt-0">
              <div className="bg-white/5 px-4 py-2.5 rounded-xl border border-white/5">
                <span className="text-[10px] text-slate-400 uppercase font-bold block leading-none pb-1">Participantes</span>
                <span className="text-xl font-extrabold text-white leading-none">{selectedBill.participantesCount} Sócios</span>
              </div>
              <div className="bg-white/5 px-4 py-2.5 rounded-xl border border-white/5">
                <span className="text-[10px] text-slate-400 uppercase font-bold block leading-none pb-1">Custo Individual</span>
                <span className="text-xl font-extrabold text-amber-400 leading-none">R$ {selectedBill.rateioIndividual.toFixed(2)}</span>
              </div>
            </div>
          </div>

          {/* Settings disclaimer */}
          <div className="p-4 bg-amber-50/50 rounded-xl text-xs text-slate-650 border border-amber-200/70 flex items-start gap-2.5 shadow-xs">
            <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
            <div>
              <span className="font-bold block text-amber-900 text-xs">Ajuste de Isenção do Rateio Rural</span>
              <span className="leading-relaxed font-semibold">
                Todos os sócios ativos que usam a bomba são incluídos por padrão. Você pode remover a participação desmarcando a caixa e o valor unitário por sócio será recalculado instantaneamente.
              </span>
            </div>
          </div>

          {/* Members division spreadsheet (Rule 6) */}
          <div className="bg-white border border-slate-200 rounded-[1.25rem] overflow-hidden shadow-xs">
            <div className="p-4 border-b border-slate-100 flex justify-between items-center bg-slate-50/70">
              <h4 className="text-xs font-extrabold text-slate-500 uppercase tracking-wider flex items-center gap-1">
                <Users className="w-4 h-4 text-slate-400" /> Planilha de Rateio Individual
              </h4>
              <span className="text-xs text-slate-550 font-bold">Total Arrecadado: <strong className="text-emerald-700">R$ {
                Object.values(selectedBill.pagamentos)
                  .filter(p => p.pago)
                  .reduce((sum, p) => sum + (p.valorPago || selectedBill.rateioIndividual), 0)
                  .toFixed(2)
              }</strong> / R$ {selectedBill.valorTotal.toFixed(2)}</span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-[10px] text-slate-400 font-extrabold uppercase tracking-wider">
                    <th className="py-4 px-4 w-12 text-center">Rateio?</th>
                    <th className="py-4 px-4">Sócio</th>
                    <th className="py-4 px-4 text-center">Valor Calculado</th>
                    <th className="py-4 px-4 text-center">Situação</th>
                    <th className="py-4 px-4 text-right">Comprovante</th>
                  </tr>
                </thead>
                <tbody>
                  {socios
                    .filter(s => s.status !== 'Desligado')
                    .map(socio => {
                      const pagRecord = selectedBill.pagamentos[socio.id];
                      const participaDoRateio = !!pagRecord;
                      const isPaid = pagRecord?.pago || false;

                      return (
                        <tr 
                          key={socio.id}
                          className={`border-b border-slate-100 text-xs transition-colors align-middle ${!participaDoRateio ? 'opacity-55 bg-slate-50/50' : 'hover:bg-slate-50/50'}`}
                        >
                          {/* Checked as participated or exempt */}
                          <td className="py-3 px-4 text-center">
                            <input
                              type="checkbox"
                              checked={participaDoRateio}
                              onChange={(e) => {
                                if (permissaoUsuario === 'Consulta' || permissaoUsuario === 'Secretário') return;
                                onUpdateContaLuzParticipacao(selectedBill.id, socio.id, e.target.checked);
                              }}
                              disabled={permissaoUsuario === 'Consulta' || permissaoUsuario === 'Secretário'}
                              className="w-4.5 h-4.5 rounded-sm border-slate-300 text-emerald-600 focus:ring-emerald-500 bg-white cursor-pointer"
                              title={participaDoRateio ? 'Participando. Clique para isentar.' : 'Isento. Clique para incluir.'}
                            />
                          </td>

                          {/* Member name details */}
                          <td className="py-3 px-4">
                            <div className="flex flex-col">
                              <span className="font-extrabold text-slate-800 leading-snug">{socio.nomeCompleto}</span>
                              <span className="text-[10px] text-slate-400 mt-0.5 font-medium">Matrícula: {socio.matricula} {socio.isentoRateio && <strong className="text-amber-700 ml-1">(Isento Padrão)</strong>}</span>
                            </div>
                          </td>

                          {/* Calculated unit fraction */}
                          <td className="py-3 px-4 text-center font-mono font-bold text-slate-700">
                            {participaDoRateio ? `R$ ${selectedBill.rateioIndividual.toFixed(2)}` : 'R$ 0,00'}
                          </td>

                          {/* Paid/Pending toggle */}
                          <td className="py-2.5 px-4">
                            <div className="flex justify-center">
                              {!participaDoRateio ? (
                                <span className="bg-slate-100 border border-slate-200 text-slate-500 text-[10px] px-2 py-0.5 rounded-sm uppercase tracking-wide font-bold">ISENTO</span>
                              ) : isPaid ? (
                                <div className="flex items-center gap-1.5 bg-emerald-50 text-emerald-800 px-3 py-1.5 rounded-lg border border-emerald-200">
                                  <CheckCircle className="w-4 h-4 text-emerald-700 shrink-0" />
                                  <div className="flex flex-col items-start leading-none text-left">
                                    <span className="font-extrabold">Pago</span>
                                    <span className="text-[8.5px] text-slate-500 mt-0.5 font-medium">Quitado</span>
                                  </div>
                                  {permissaoUsuario !== 'Consulta' && (
                                    <button
                                      onClick={() => onUpdateContaLuzPagamento(selectedBill.id, socio.id, false, 0)}
                                      className="ml-2.5 p-0.5 hover:bg-emerald-100 rounded-sm text-slate-450 hover:text-rose-600 transition-colors cursor-pointer"
                                      title="Desfazer pagamento"
                                    >
                                      <X className="w-3.5 h-3.5" />
                                    </button>
                                  )}
                                </div>
                              ) : (
                                <div className="flex items-center gap-2">
                                  <span className="text-rose-600 font-semibold italic text-[11px]">Em aberto</span>
                                  {permissaoUsuario !== 'Consulta' && (
                                    <button
                                      onClick={() => onUpdateContaLuzPagamento(selectedBill.id, socio.id, true, selectedBill.rateioIndividual)}
                                      className="bg-amber-50 hover:bg-amber-600 border border-amber-200 hover:border-amber-700 text-amber-800 hover:text-white px-2.5 py-1.5 rounded-lg font-bold transition-all text-[10.5px] cursor-pointer"
                                    >
                                      <Check className="w-3.5 h-3.5 shrink-0" /> Receber Pago
                                    </button>
                                  )}
                                </div>
                              )}
                            </div>
                          </td>

                          {/* Receipt trigger */}
                          <td className="py-3 px-4 text-right">
                            {participaDoRateio && isPaid ? (
                              <button
                                onClick={() => onGenerateReceipt(socio, selectedBill.mesReferencia, selectedBill.rateioIndividual, 'Energia')}
                                className="inline-flex items-center gap-1 bg-slate-900 hover:bg-slate-800 text-white px-3 py-2 rounded-xl font-bold transition-colors text-xs cursor-pointer"
                              >
                                <Receipt className="w-3.5 h-3.5 text-emerald-400" /> Emitir Recibo
                              </button>
                            ) : (
                              <span className="text-[10px] text-slate-400 italic pr-3 font-medium">Sem recibo</span>
                            )}
                          </td>

                        </tr>
                      );
                    })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      ) : (
        <div className="bg-white rounded-[1.25rem] p-12 border border-slate-200 text-center text-slate-400 font-medium text-sm shadow-xs">
          Nenhuma conta de divisão de luz cadastrada. Use o botão no topo para lançar e dividir a primeira conta de energia.
        </div>
      )}
    </div>
  );
}
