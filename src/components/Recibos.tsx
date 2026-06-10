import React, { useState, useRef } from 'react';
import { Recibo } from '../types';
import { LogoAssociacao } from './Carteirinha';
import { 
  Receipt, Search, Printer, ArrowLeft, ShieldCheck, 
  Calendar, FileText, CheckCircle, Trash2, ArrowRight 
} from 'lucide-react';
import { printElement } from '../utils/printHelper';

interface RecibosProps {
  recibos: Recibo[];
  onDeleteRecibo?: (id: string) => void;
  onBackToDashboard?: () => void;
}

// Quick number converter to Portuguese words for values around R$ 30 to R$ 400
export function numeroPorExtenso(valor: number): string {
  const inteiros = Math.floor(valor);
  const centavos = Math.round((valor - inteiros) * 100);

  const unidades = ["", "um", "dois", "três", "quatro", "cinco", "seis", "sete", "oito", "nove"];
  const dezenas = ["", "dez", "vinte", "trinta", "quarenta", "cinquenta", "sessenta", "setenta", "oitenta", "noventa"];
  const onzeDezenas = ["dez", "onze", "doze", "treze", "quatorze", "quinze", "dezesseis", "dezessete", "dezoito", "dezenove"];
  const centenas = ["", "cento", "duzentos", "trezentos", "quatrocentos", "quinhentos", "seiscentos", "setecentos", "oitocentos", "novecentos"];

  function converterGrupo(n: number): string {
    if (n === 100) return "cem";
    const c = Math.floor(n / 100);
    const d = Math.floor((n % 100) / 10);
    const u = n % 10;

    let res = centenas[c];
    if (d > 0 || u > 0) {
      if (res !== "") res += " e ";
      if (d === 1) {
        res += onzeDezenas[u];
      } else {
        res += dezenas[d];
        if (u > 0) res += " e " + unidades[u];
      }
    }
    return res;
  }

  let extenso = "";
  if (inteiros === 0) {
    extenso = "zero";
  } else if (inteiros === 1) {
    extenso = "um real";
  } else {
    extenso = converterGrupo(inteiros) + " reais";
  }

  if (centavos > 0) {
    extenso += " e " + converterGrupo(centavos) + " centavos";
  }

  return extenso;
}

export default function Recibos({ recibos, onDeleteRecibo, onBackToDashboard }: RecibosProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedReciboId, setSelectedReciboId] = useState<string | null>(null);
  const [showPrintWarning, setShowPrintWarning] = useState(false);
  const reciboRef = useRef<HTMLDivElement>(null);

  const selectedRecibo = recibos.find(r => r.id === selectedReciboId);

  // Filter receipt list
  const filteredRecibos = recibos.filter(r => 
    r.socioNome.toLowerCase().includes(searchTerm.toLowerCase()) ||
    r.socioMatricula.includes(searchTerm) ||
    r.codigoAutenticacao.includes(searchTerm) ||
    r.referencia.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handlePrint = () => {
    const success = printElement(reciboRef.current, `Recibo_${selectedRecibo?.socioNome || 'Comprovante'}`);
    if (!success) {
      setShowPrintWarning(true);
    }
  };
  return (
    <div className="w-full max-w-5xl mx-auto py-6 px-4">
      
      {/* Receipts list / dashboard view */}
      {!selectedRecibo ? (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div>
              <h2 className="text-2xl font-extrabold text-slate-900 font-display flex items-center gap-2 tracking-tight">
                <Receipt className="w-7 h-7 text-emerald-650 shrink-0" /> Livro de Recibos Emitidos
              </h2>
              <p className="text-sm text-slate-500 mt-1">Histórico completo de recibos e comprovantes de quitação emitidos no assentamento.</p>
            </div>
            
            {onBackToDashboard && (
              <button
                onClick={onBackToDashboard}
                className="w-full sm:w-auto text-slate-600 hover:text-slate-900 bg-white border border-slate-200 px-4.5 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wide cursor-pointer transition-colors"
              >
                Voltar ao Painel
              </button>
            )}
          </div>

          {/* Search bar */}
          <div className="bg-white p-4 rounded-[1.25rem] border border-slate-200 shadow-xs flex items-center">
            <div className="relative w-full">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-slate-400" />
              <input
                type="text"
                placeholder="Buscar recibo por produtor, matrícula, mês ou autenticidade..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-10 pr-4 py-2.5 text-xs text-slate-800 placeholder-slate-400 focus:outline-hidden focus:ring-2 focus:ring-emerald-500/50 focus:bg-white transition-colors"
              />
            </div>
          </div>

          {/* Table representing receipts list */}
          <div className="bg-white rounded-[1.25rem] border border-slate-200 overflow-hidden shadow-xs">
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-[10px] text-slate-450 font-extrabold uppercase tracking-wider">
                    <th className="py-4 px-4">Recibo ID</th>
                    <th className="py-4 px-4">Sócio / Matrícula</th>
                    <th className="py-4 px-4">Referência / Tipo</th>
                    <th className="py-4 px-4 text-center">Valor Pago</th>
                    <th className="py-4 px-4 text-right">Ver / Imprimir</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredRecibos.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="py-12 text-center text-slate-450 text-xs italic font-medium">
                        Nenhum recibo de pagamento emitido ainda.
                      </td>
                    </tr>
                  ) : (
                    filteredRecibos.slice().reverse().map(recibo => ( // Newest first
                      <tr 
                        key={recibo.id}
                        onClick={() => setSelectedReciboId(recibo.id)}
                        className="border-b border-slate-100 hover:bg-slate-50/60 text-xs transition-colors cursor-pointer align-middle"
                      >
                        <td className="py-3.5 px-4 font-mono font-bold text-slate-500">
                          {recibo.id.slice(0, 10).toUpperCase()}
                        </td>
                        <td className="py-3.5 px-4">
                          <div className="flex flex-col">
                            <span className="font-extrabold text-slate-850 leading-snug">{recibo.socioNome}</span>
                            <span className="text-[10px] md:text-[10.5px] text-slate-400 font-medium mt-0.5">Matrícula Nº {recibo.socioMatricula}</span>
                          </div>
                        </td>
                        <td className="py-3.5 px-4">
                          <div className="flex flex-col items-start">
                            <span className="font-bold text-slate-700 leading-snug">{recibo.referencia}</span>
                            <span className={`inline-flex px-2 py-0.5 rounded-md text-[9px] font-bold mt-1.5 uppercase ${recibo.tipo === 'Mensalidade' ? 'bg-emerald-50 text-emerald-800 border border-emerald-100' : recibo.tipo === 'Energia' ? 'bg-amber-50 text-amber-800 border border-amber-100' : 'bg-sky-50 text-sky-850 border border-sky-100'}`}>
                              {recibo.tipo}
                            </span>
                          </div>
                        </td>
                        <td className="py-3.5 px-4 text-center font-mono font-extrabold text-slate-800 text-[12px]">
                          R$ {recibo.valor.toFixed(2)}
                        </td>
                        <td className="py-3.5 px-4 text-right">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedReciboId(recibo.id);
                            }}
                            className="bg-slate-900 hover:bg-slate-800 text-white px-3 py-2 rounded-xl font-bold transition-all text-xs inline-flex items-center gap-1.5 cursor-pointer"
                          >
                            Ver Recibo <ArrowRight className="w-3.5 h-3.5 text-emerald-400" />
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      ) : (
        /* Detailed Receipt viewing pane ready for professional print format */
        <div className="flex flex-col items-center">
          
          {/* Action panels */}
          <div className="w-full max-w-2xl mb-6 flex justify-between items-center no-print bg-white p-3.5 rounded-[1.25rem] shadow-xs border border-slate-200">
            <button
              onClick={() => setSelectedReciboId(null)}
              className="flex items-center gap-2 text-slate-500 hover:text-slate-800 transition-colors text-xs font-bold uppercase tracking-wider"
            >
              <ArrowLeft className="w-4 h-4" /> Voltar ao Livro
            </button>
            <button
              onClick={handlePrint}
              className="px-4.5 py-2.5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold uppercase tracking-wide flex items-center gap-1.5 cursor-pointer transition-all shadow-xs"
            >
              <Printer className="w-4 h-4 text-emerald-400" /> Imprimir Recibo
            </button>
          </div>

          {/* Elegant Printable Paper Voucher */}
          <div 
            ref={reciboRef}
            className="w-full max-w-2xl bg-white border border-slate-300 p-6 md:p-8 rounded-[1.25rem] shadow-xl relative overflow-hidden text-slate-800 flex flex-col justify-between select-text selection:bg-slate-205"
          >
            
            {/* Background filigree stamps for visual security */}
            <div className="absolute top-[-50px] right-[-50px] w-48 h-48 bg-emerald-50/60 rounded-full opacity-65 blur-3xl pointer-events-none" />
            <div className="absolute bottom-[-30px] left-[-30px] w-36 h-36 bg-slate-50/80 rounded-full opacity-65 blur-3xl pointer-events-none" />
            
            {/* Inner dashed margins simulating a physical cutable receipt block */}
            <div className="border border-dashed border-slate-200 p-4 md:p-5 shrink-0 h-full flex flex-col justify-between">
              
              {/* Receipt Heading Header */}
              <div className="flex flex-col sm:flex-row justify-between items-center pb-4 border-b border-slate-100 gap-4">
                <div className="flex items-center gap-3">
                  <LogoAssociacao className="w-13 h-13" />
                  <div className="text-center sm:text-left">
                    <span className="text-[9px] text-slate-400 font-extrabold uppercase block tracking-wider">Associação de Trabalhadores Rurais</span>
                    <h1 className="text-[13.5px] font-black text-slate-900 uppercase leading-none font-display">Assentamento Nossas Conquistas</h1>
                    <span className="text-[8.5px] text-slate-500 font-mono">CNPJ: 15.234.567/0001-89 • Zona Rural, S/N</span>
                  </div>
                </div>
                
                <div className="bg-slate-900 border border-slate-950 px-3.5 py-2 text-center rounded-xl min-w-32">
                  <span className="text-[8.5px] text-emerald-400 uppercase tracking-widest font-extrabold block">Recibo de Quitação</span>
                  <span className="text-xs font-mono font-extrabold text-white uppercase mt-0.5 block">R$ {selectedRecibo.valor.toFixed(2)}</span>
                </div>
              </div>

              {/* Receipt Content Body Statement */}
              <div className="my-8 space-y-4 leading-relaxed text-xs md:text-sm text-slate-650 bg-transparent">
                <p className="bg-transparent font-medium">
                  Declaramos para devidos fins de comprovação e quitação de obrigações comunitárias que recebemos do(a) associado(a){' '}
                  <strong className="text-slate-900 font-extrabold text-base">{selectedRecibo.socioNome}</strong>,{' '}
                  portador da matrícula nº <strong className="text-slate-900 font-extrabold font-mono text-emerald-800">Nº {selectedRecibo.socioMatricula}</strong>, a importância total de:
                </p>

                <div className="bg-slate-50 border border-slate-150 p-3.5 rounded-xl italic font-serif my-3.5 text-center text-slate-800 text-[12.5px] font-semibold">
                  " {selectedRecibo.valor.toFixed(2)} — ( {numeroPorExtenso(selectedRecibo.valor)} ) "
                </div>

                <p className="bg-transparent font-medium">
                  Referente ao pagamento de contribuição de <strong className="text-slate-900 font-extrabold uppercase">{selectedRecibo.tipo}</strong> em benefício desta associação comunitária,{'\n'}
                  relacionado ao período / mês de referência: <strong className="text-slate-905 font-bold uppercase">{selectedRecibo.referencia}</strong>.
                </p>

                <p className="text-[11px] text-slate-400 mt-2.5 italic bg-transparent leading-relaxed font-semibold">
                  Por ser livre expressão de verdade, firmamos o presente comprovante dando ao titular quitação total para o encargo especificado.
                </p>
              </div>

              {/* Date & Signature panel */}
              <div className="flex flex-col sm:flex-row justify-between items-end mt-8 pt-4 border-t border-slate-100 gap-6">
                
                {/* Visual authentic layout signature block */}
                <div className="flex flex-col items-center sm:items-start text-[10px] text-slate-500 gap-1 font-mono shrink-0">
                  <div className="flex items-center gap-1.5 text-emerald-700 font-extrabold">
                    <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span className="uppercase text-[9px] tracking-wider">Autenticação Digital Ativada</span>
                  </div>
                  <span className="text-[9.5px]">Código eletrônico de conferência:</span>
                  <span className="bg-slate-50 p-1.5 rounded-lg uppercase tracking-wider text-[9.5px] text-slate-700 block border border-slate-200 font-bold">
                    {selectedRecibo.codigoAutenticacao}
                  </span>
                  <span className="text-[8.5px] text-slate-400 mt-0.5">Data Emissão: {new Date(selectedRecibo.dataEmissao + 'T00:00:00').toLocaleDateString('pt-BR')}</span>
                </div>

                {/* President sign field */}
                <div className="flex flex-col items-center text-center shrink-0 w-full sm:w-56">
                  {/* Digital seal graphic */}
                  <div className="relative text-[9px] text-slate-700 font-extrabold border border-slate-300 rounded-sm px-2.5 py-1 leading-none rotate-[-4deg] mb-4 select-none scale-100 uppercase tracking-wide">
                    CONTROLE FINANCEIRO ATTR
                    <span className="block text-[6.5px] text-slate-400 tracking-wider mt-0.5">CONFERIDO E CONFIRMADO</span>
                  </div>
                  <div className="w-full border-t border-slate-300 pt-1 text-[9.5px] text-slate-500">
                    <span className="font-extrabold text-slate-800 block">Rita de Cássia</span>
                    <span className="uppercase text-[8px] text-slate-400 tracking-wider">Tesoureira da Associação</span>
                  </div>
                </div>

              </div>
              
            </div>
            
          </div>
        </div>
      )}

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
                  const success = printElement(reciboRef.current, `Recibo_${selectedRecibo?.socioNome || 'Comprovante'}`);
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
