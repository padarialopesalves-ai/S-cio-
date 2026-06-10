import React, { useState } from 'react';
import { Socio, MensalidadeConfig, PagamentoMensalidade, LISTA_MESES } from '../types';
import { 
  Settings, DollarSign, Calendar, Check, X, AlertTriangle, 
  Search, CheckCircle, Edit, Receipt, FileSpreadsheet, Plus 
} from 'lucide-react';

interface MensalidadesProps {
  socios: Socio[];
  config: MensalidadeConfig;
  pagamentos: PagamentoMensalidade[];
  onUpdateConfig: (newConfig: MensalidadeConfig) => void;
  onRecordPayment: (socioId: string, mes: number, ano: number, valor: number, pago: boolean) => void;
  onGenerateReceipt: (socio: Socio, mesNome: string, valor: number, tipo: 'Mensalidade') => void;
  permissaoUsuario: 'Administrador' | 'Tesoureiro' | 'Secretário' | 'Consulta';
}

export default function Mensalidades({
  socios,
  config,
  pagamentos,
  onUpdateConfig,
  onRecordPayment,
  onGenerateReceipt,
  permissaoUsuario
}: MensalidadesProps) {
  const [editingConfig, setEditingConfig] = useState(false);
  const [valorPadrao, setValorPadrao] = useState(config.valorPadrao);
  const [vencimentoDia, setVencimentoDia] = useState(config.vencimentoDia);
  const [multaAtraso, setMultaAtraso] = useState(config.multaAtraso);

  const [selectAno, setSelectAno] = useState(2026);
  const [selectMes, setSelectMes] = useState<number>(new Date().getMonth() + 1); // Default to current month
  const [searchTerm, setSearchTerm] = useState('');

  const handleSaveConfig = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateConfig({
      valorPadrao: Number(valorPadrao),
      vencimentoDia: Number(vencimentoDia),
      multaAtraso: Number(multaAtraso)
    });
    setEditingConfig(false);
  };

  // Filter Active members because they participate in payments
  const sociosAtivosFiltrados = socios
    .filter(s => s.status !== 'Desligado')
    .filter(s => s.nomeCompleto.toLowerCase().includes(searchTerm.toLowerCase()));

  // Calculate statistics for selected month
  const totalSociosComparticipa = socios.filter(s => s.status !== 'Desligado').length;
  const pagamentosDoMes = pagamentos.filter(p => p.mes === selectMes && p.ano === selectAno);
  
  const sociosEfetivamentePagos = pagamentosDoMes.filter(p => p.pago).map(p => p.socioId);
  const numPagos = sociosEfetivamentePagos.length;
  const numInadimplentes = totalSociosComparticipa - numPagos;

  const totalArrecadado = pagamentosDoMes
    .filter(p => p.pago)
    .reduce((sum, p) => sum + p.valorPago, 0);

  const totalPendente = numInadimplentes * config.valorPadrao;

  const currentMesName = LISTA_MESES.find(m => m.valor === selectMes)?.nome || '';
  return (
    <div className="w-full max-w-5xl mx-auto py-6 px-4">
      
      {/* Title & Configurations bar */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
        <div>
          <h2 className="text-2xl font-extrabold text-slate-900 font-display flex items-center gap-2 tracking-tight">
            <DollarSign className="w-7 h-7 text-emerald-650 shrink-0" /> Controle de Mensalidades
          </h2>
          <p className="text-sm text-slate-500 mt-1">Gerencie os valores mensais de contribuições dos sócios ativos.</p>
        </div>

        {permissaoUsuario !== 'Consulta' && permissaoUsuario !== 'Secretário' && (
          <button
            onClick={() => setEditingConfig(!editingConfig)}
            className="flex items-center gap-2 border bg-white border-slate-200 hover:border-slate-350 text-slate-700 font-bold text-xs uppercase px-4 py-2.5 rounded-xl cursor-pointer transition-all shadow-xs"
          >
            <Settings className="w-4 h-4 shrink-0 text-slate-500" /> Configurar Mensalidade
          </button>
        )}
      </div>

      {/* Editing configurations form - Bento style */}
      {editingConfig && (
        <form onSubmit={handleSaveConfig} className="bg-slate-50 border border-slate-200 rounded-[1.25rem] p-5.5 mb-6 space-y-4 animate-in slide-in-from-top duration-200 shadow-xs">
          <h4 className="text-xs font-extrabold text-slate-800 uppercase flex items-center gap-1.5 tracking-wider">
            <Settings className="w-4 h-4 text-emerald-600" /> Ajustar Parâmetros da Mensalidade Geral
          </h4>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-[10px] font-extrabold text-slate-500 uppercase mb-1">Valor da Mensalidade Geral *</label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400">R$</span>
                <input
                  type="number"
                  step="0.01"
                  value={valorPadrao}
                  onChange={(e) => setValorPadrao(Number(e.target.value))}
                  className="w-full bg-white border border-slate-200 rounded-xl pl-9 pr-3 py-2 text-xs font-bold text-slate-850"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-[10px] font-extrabold text-slate-500 uppercase mb-1">Dia Padrão do Vencimento *</label>
              <input
                type="number"
                min="1"
                max="31"
                value={vencimentoDia}
                onChange={(e) => setVencimentoDia(Number(e.target.value))}
                className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold text-slate-850"
                required
              />
            </div>

            <div>
              <label className="block text-[10px] font-extrabold text-slate-500 uppercase mb-1">Multa por Atraso (Valor Fixo) *</label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400">R$</span>
                <input
                  type="number"
                  step="0.01"
                  value={multaAtraso}
                  onChange={(e) => setMultaAtraso(Number(e.target.value))}
                  className="w-full bg-white border border-slate-200 rounded-xl pl-9 pr-3 py-2 text-xs font-bold text-slate-850"
                  required
                />
              </div>
            </div>
          </div>

          <div className="flex gap-2 justify-end">
            <button
              type="button"
              onClick={() => setEditingConfig(false)}
              className="bg-white hover:bg-slate-50 border border-slate-200 text-slate-600 font-bold text-xs px-3.5 py-2 rounded-lg cursor-pointer transition-colors"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="bg-slate-900 hover:bg-slate-800 text-white font-extrabold text-xs px-4 py-2 rounded-lg cursor-pointer transition-colors"
            >
              Salvar Alterações
            </button>
          </div>
        </form>
      )}

      {/* Main stats counters - Bento style */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <div className="bento-card">
          <span className="stat-label">Sócios em Dia ({currentMesName})</span>
          <span className="text-xl md:text-2xl font-extrabold text-emerald-700 font-display block mt-1">{numPagos}</span>
          <span className="text-[10px] text-slate-400 font-medium leading-none">Receberam quitação</span>
        </div>
        <div className="bento-card">
          <span className="stat-label">Em Aberto / Devedores</span>
          <span className="text-xl md:text-2xl font-extrabold text-rose-600 font-display block mt-1">{numInadimplentes}</span>
          <span className="text-[10px] text-slate-400 font-medium leading-none">Aguardando registro</span>
        </div>
        <div className="bento-card">
          <span className="stat-label">Total Recebido ({currentMesName})</span>
          <span className="text-xl md:text-2xl font-extrabold text-slate-900 font-display block mt-1">R$ {totalArrecadado.toFixed(2)}</span>
          <span className="text-[10px] text-slate-400 font-medium leading-none">Arrecadação total do mês</span>
        </div>
        <div className="bento-card">
          <span className="stat-label">Previsão Pendente</span>
          <span className="text-xl md:text-2xl font-extrabold text-slate-500 font-display block mt-1">R$ {totalPendente.toFixed(2)}</span>
          <span className="text-[10px] text-slate-400 font-medium leading-none">Montante a receber</span>
        </div>
      </div>

      {/* Month Selection bar + filter search */}
      <div className="bg-white p-4 rounded-[1.25rem] border border-slate-200 shadow-xs mb-6 flex flex-col md:flex-row gap-4 justify-between items-center">
        <div className="flex gap-2.5 items-center w-full md:w-auto overflow-x-auto pb-1 md:pb-0 scrollbar-none shrink-0 font-medium">
          <span className="text-xs text-slate-450 font-bold flex items-center gap-1 shrink-0 uppercase tracking-wider">
            <Calendar className="w-4 h-4 text-slate-400" /> Referência:
          </span>
          
          <select
            value={selectMes}
            onChange={(e) => setSelectMes(Number(e.target.value))}
            className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-semibold text-slate-700 shrink-0 cursor-pointer focus:outline-hidden"
          >
            {LISTA_MESES.map(m => (
              <option key={m.valor} value={m.valor}>{m.nome}</option>
            ))}
          </select>

          <select
            value={selectAno}
            onChange={(e) => setSelectAno(Number(e.target.value))}
            className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-semibold text-slate-700 shrink-0 cursor-pointer focus:outline-hidden"
          >
            <option value="2025">2025</option>
            <option value="2026">2026</option>
            <option value="2027">2027</option>
          </select>
        </div>

        {/* Local Search inside payments page */}
        <div className="relative w-full md:max-w-xs shrink-0 border-t md:border-t-0 pt-3 md:pt-0 border-slate-100">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder="Buscar sócio..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-9 pr-3 py-2 text-xs text-slate-800 placeholder-slate-400 focus:outline-hidden focus:ring-2 focus:ring-emerald-500/50 focus:bg-white transition-colors"
          />
        </div>
      </div>

      {/* Main Grid table list */}
      <div className="bg-white rounded-[1.25rem] border border-slate-200 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-[10px] text-slate-400 font-extrabold uppercase tracking-wider">
                <th className="py-4 px-4">Matrícula</th>
                <th className="py-4 px-4">Sócio</th>
                <th className="py-4 px-4">Situação Cadastral</th>
                <th className="py-4 px-4 text-center pb-4">Mensalidade ({currentMesName})</th>
                <th className="py-4 px-4 text-right">Recibo / Ação</th>
              </tr>
            </thead>
            <tbody>
              {sociosAtivosFiltrados.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-12 text-center text-slate-450 text-xs italic font-medium">
                    Nenhum sócio ativo encontrado.
                  </td>
                </tr>
              ) : (
                sociosAtivosFiltrados.map(socio => {
                  const pagRegistro = pagamentos.find(
                    p => p.socioId === socio.id && p.mes === selectMes && p.ano === selectAno
                  );
                  const isPaid = pagRegistro?.pago || false;

                  return (
                    <tr 
                      key={socio.id}
                      className="border-b border-slate-100 hover:bg-slate-50/60 text-xs transition-colors align-middle"
                    >
                      <td className="py-3.5 px-4 font-mono font-extrabold text-emerald-750 text-[11.5px]">
                        Nº {socio.matricula}
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="flex flex-col">
                          <span className="font-extrabold text-slate-800 leading-snug">{socio.nomeCompleto}</span>
                          <span className="text-[10px] text-slate-400 mt-0.5 font-medium">{socio.endereco.split(',')[0]}</span>
                        </div>
                      </td>
                      <td className="py-3.5 px-4">
                        <span className={`px-2.5 py-0.5 font-bold rounded-full text-[10px] uppercase tracking-wide border ${socio.status === 'Ativo' ? 'bg-emerald-50 text-emerald-700 border-emerald-100' : 'bg-amber-50 text-amber-700 border-amber-100'}`}>
                          {socio.status}
                        </span>
                      </td>

                      {/* Interactive toggle block */}
                      <td className="py-3.5 px-4">
                        <div className="flex justify-center">
                          {isPaid ? (
                            <div className="flex items-center gap-1.5 bg-emerald-50 text-emerald-800 px-3 py-1.5 rounded-lg border border-emerald-200">
                              <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0" />
                              <div className="flex flex-col items-start leading-none">
                                <span className="font-extrabold">Pago</span>
                                <span className="text-[9px] text-slate-500 mt-0.5 font-medium">R$ {pagRegistro?.valorPago.toFixed(2)}</span>
                              </div>
                              {permissaoUsuario !== 'Consulta' && (
                                <button
                                  onClick={() => onRecordPayment(socio.id, selectMes, selectAno, 0, false)}
                                  className="ml-2.5 p-0.5 hover:bg-emerald-100 rounded-sm text-slate-450 hover:text-rose-600 transition-colors cursor-pointer"
                                  title="Marcar como pendente"
                                >
                                  <X className="w-3.5 h-3.5" />
                                </button>
                              )}
                            </div>
                          ) : (
                            <div className="flex items-center gap-2">
                              <span className="text-slate-400 italic font-medium">Em aberto</span>
                              {permissaoUsuario !== 'Consulta' && (
                                <button
                                  onClick={() => onRecordPayment(socio.id, selectMes, selectAno, config.valorPadrao, true)}
                                  className="bg-emerald-50 hover:bg-emerald-600 text-emerald-800 hover:text-white px-2.5 py-1.5 font-bold border border-emerald-250 hover:border-emerald-700 rounded-lg transition-all cursor-pointer flex items-center gap-1 text-[10px]"
                                >
                                  <Check className="w-3.5 h-3.5" /> Registrar Recebimento
                                </button>
                              )}
                            </div>
                          )}
                        </div>
                      </td>

                      {/* Recibo Action button */}
                      <td className="py-3.5 px-4 text-right">
                        {isPaid ? (
                          <button
                            onClick={() => onGenerateReceipt(socio, currentMesName, pagRegistro?.valorPago || config.valorPadrao, 'Mensalidade')}
                            className="inline-flex items-center gap-1.5 bg-slate-900 hover:bg-slate-800 text-white px-3 py-2 rounded-xl font-bold transition-colors cursor-pointer text-xs"
                          >
                            <Receipt className="w-3.5 h-3.5 text-emerald-400" /> Emitir Recibo
                          </button>
                        ) : (
                          <span className="text-[10px] text-slate-400 italic pr-3 font-medium">Sem comprovante</span>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
