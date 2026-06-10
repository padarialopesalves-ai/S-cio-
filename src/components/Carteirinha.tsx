import React, { useRef, useState } from 'react';
import { Socio } from '../types';
import { ShieldCheck, Calendar, MapPin, Printer, ClipboardCheck, ArrowLeft, Download } from 'lucide-react';
import { printElement } from '../utils/printHelper';

interface CarteirinhaProps {
  socio: Socio;
  onBack?: () => void;
}

// Simple deterministic pseudo-random QR generator to make a fully unique vector QR Code for each registration number
function MiniQRCode({ value }: { value: string }) {
  // We can draw a 21x21 grid
  const size = 21;
  const dots: React.ReactNode[] = [];
  
  // Hash function to seed the grid layout based on value
  let hash = 0;
  for (let i = 0; i < value.length; i++) {
    hash = value.charCodeAt(i) + ((hash << 5) - hash);
  }

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      // Draw corners (QR position anchors)
      const isAnchor = 
        (x < 5 && y < 5) || // top-left
        (x > size - 6 && y < 5) || // top-right
        (x < 5 && y > size - 6); // bottom-left
      
      const isAnchorInner = 
        (x === 1 && y === 1) || (x === size - 2 && y === 1) || (x === 1 && y === size - 2);

      let fill = false;
      if (isAnchor) {
        // Outer square of anchor
        fill = x === 0 || x === 4 || y === 0 || y === 4 || 
               x === size - 1 || x === size - 5 || 
               y === size - 1 || y === size - 5;
      } else {
        // Deterministic dot based on hash
        const val = Math.abs(Math.sin(hash + x * 12.3 + y * 54.1));
        fill = val > 0.45;
      }

      if (fill || isAnchorInner) {
        dots.push(
          <rect
            key={`${x}-${y}`}
            x={x}
            y={y}
            width={1}
            height={1}
            className="fill-neutral-900"
          />
        );
      }
    }
  }

  return (
    <div className="flex flex-col items-center justify-center p-2 bg-white rounded-lg border border-neutral-200 shadow-xs">
      <svg
        viewBox={`0 0 ${size} ${size}`}
        className="w-24 h-24"
        shapeRendering="crispEdges"
      >
        {dots}
      </svg>
      <span className="text-[9px] font-mono mt-1 text-neutral-500 uppercase">Validação Digital</span>
    </div>
  );
}

export const LogoAssociacao = ({ className = "w-10 h-10" }: { className?: string }) => {
  return (
    <svg className={className} viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
      <circle cx="50" cy="50" r="48" fill="#e8f3e8" stroke="#385438" strokeWidth="3" />
      {/* Golden Rising Sun */}
      <circle cx="50" cy="45" r="15" fill="#f59e0b" opacity="0.8" />
      {/* Sun rays */}
      <line x1="50" y1="20" x2="50" y2="28" stroke="#f59e0b" strokeWidth="3" strokeLinecap="round" />
      <line x1="30" y1="35" x2="37" y2="39" stroke="#f59e0b" strokeWidth="3" strokeLinecap="round" />
      <line x1="70" y1="35" x2="63" y2="39" stroke="#f59e0b" strokeWidth="3" strokeLinecap="round" />
      {/* Mountains/Hills */}
      <path d="M15 75C30 55 45 65 55 75C65 65 80 50 85 75Z" fill="#598559" stroke="#283a28" strokeWidth="2" />
      <path d="M35 75C48 60 60 62 70 75Z" fill="#385438" />
      {/* Green Leaves sprouting */}
      <path d="M50 72C50 60 44 55 44 55C44 55 52 58 52 72Z" fill="#86efac" />
      <path d="M50 72C50 62 56 57 56 57C56 57 48 60 48 72Z" fill="#4ade80" />
      {/* Farm Furrows at the bottom */}
      <line x1="20" y1="82" x2="80" y2="82" stroke="#d4af37" strokeWidth="2.5" strokeLinecap="round" />
      <line x1="25" y1="88" x2="75" y2="88" stroke="#b45309" strokeWidth="1.5" />
    </svg>
  );
};

export const AvatarSocio = ({ socio, sizeClasses = "w-24 h-24 text-4xl" }: { socio: Socio, sizeClasses?: string }) => {
  // If we have custom base64 image
  if (socio.foto && socio.foto.startsWith('data:image')) {
    return (
      <img
        src={socio.foto}
        alt={socio.nomeCompleto}
        referrerPolicy="no-referrer"
        className={`${sizeClasses.split(' ')[0]} ${sizeClasses.split(' ')[1]} object-cover rounded-full border-4 border-primary-500 shadow-md bg-white`}
      />
    );
  }

  // Fallback beautiful initials gradient or built-in avatar styling
  const initials = socio.nomeCompleto
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map(name => name[0])
    .join('')
    .toUpperCase();

  const colors = [
    'from-emerald-600 to-teal-800 text-emerald-50',
    'from-green-600 to-emerald-800 text-green-50',
    'from-lime-600 to-green-800 text-lime-100',
    'from-emerald-700 to-primary-900 text-stone-100',
  ];

  // Pick deterministic index
  const colorIndex = socio.nomeCompleto.charCodeAt(0) % colors.length;
  const gradient = colors[colorIndex];

  return (
    <div className={`${sizeClasses} rounded-full bg-linear-to-br ${gradient} font-semibold flex items-center justify-center border-4 border-primary-500 shadow-md select-none`}>
      {initials}
    </div>
  );
};

export default function Carteirinha({ socio, onBack }: CarteirinhaProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [showPrintWarning, setShowPrintWarning] = useState(false);

  const handlePrint = () => {
    const success = printElement(cardRef.current, `Carteirinha - ${socio.nomeCompleto}`);
    if (!success) {
      setShowPrintWarning(true);
    }
  };

  const getStatusBadge = () => {
    switch (socio.status) {
      case 'Ativo':
        return <span className="bg-emerald-100 text-emerald-800 border-emerald-300 border text-xs px-2.5 py-0.5 rounded-full font-bold uppercase tracking-wider">Sócio Ativo</span>;
      case 'Inadimplente':
        return <span className="bg-amber-100 text-amber-800 border-amber-300 border text-xs px-2.5 py-0.5 rounded-full font-bold uppercase tracking-wider">Inadimplente</span>;
      case 'Desligado':
        return <span className="bg-rose-100 text-rose-800 border-rose-300 border text-xs px-2.5 py-0.5 rounded-full font-bold uppercase tracking-wider">Desligado</span>;
    }
  };

  return (
    <div className="w-full flex flex-col items-center py-6 px-4">
      {/* Action panel */}
      <div className="w-full max-w-md mb-6 flex justify-between items-center no-print bg-white p-3 rounded-xl shadow-xs border border-neutral-200">
        {onBack && (
          <button
            onClick={onBack}
            className="flex items-center gap-2 text-neutral-600 hover:text-neutral-900 transition-colors text-sm font-medium"
          >
            <ArrowLeft className="w-4 h-4" /> Voltar
          </button>
        )}
        <div className="flex gap-2">
          <button
            onClick={handlePrint}
            className="flex items-center gap-2 bg-primary-600 hover:bg-primary-700 text-white px-4 py-2 rounded-lg transition-colors text-sm font-semibold shadow-xs"
          >
            <Printer className="w-4 h-4" /> Imprimir Carteirinha
          </button>
        </div>
      </div>

      {/* Main card representation */}
      <div className="flex flex-col items-center">
        <h3 className="text-sm font-medium text-neutral-500 mb-2 no-print uppercase tracking-widest text-center">Visualização da Carteirinha (Frente e Verso)</h3>

        <div 
          ref={cardRef}
          className="print:shadow-none print:m-0 flex flex-col gap-8 md:flex-row items-center justify-center p-4 bg-transparent max-w-full"
        >
          {/* FRENTE DA CARTEIRINHA */}
          <div className="w-[380px] h-[240px] bg-linear-to-br from-primary-900 via-primary-800 to-primary-950 text-white rounded-3xl p-5 shadow-2xl relative overflow-hidden border border-primary-700 flex flex-col justify-between select-none">
            {/* Background design accents */}
            <div className="absolute top-[-40px] right-[-40px] w-48 h-48 bg-primary-500 rounded-full mix-blend-multiply filter blur-xl opacity-20 pointer-events-none" />
            <div className="absolute bottom-[-30px] left-[-30px] w-36 h-36 bg-accent-gold rounded-full mix-blend-multiply filter blur-xl opacity-15 pointer-events-none" />
            <div className="absolute -bottom-10 right-10 w-full h-8 bg-[#ffffff0a] rotate-[15deg] pointer-events-none" />
            
            {/* Header */}
            <div className="flex gap-3 items-center border-b border-primary-700/60 pb-2 relative z-10">
              <LogoAssociacao className="w-12 h-12 shrink-0 border-white/20 border-2 rounded-full shadow-xs bg-white/10" />
              <div className="flex flex-col min-w-0">
                <span className="text-[10px] text-accent-gold font-bold tracking-wider uppercase">Associação de Trabalhadores</span>
                <span className="text-[10px] text-emerald-100 font-bold leading-tight uppercase font-display truncate">
                  A.T.T.R. Assentamento Nossas Conquistas
                </span>
                <span className="text-[7.5px] text-neutral-300 font-light truncate">
                  Fundação: 2012 • CNPJ: 15.234.567/0001-89
                </span>
              </div>
            </div>

            {/* Body */}
            <div className="flex gap-4 items-center my-2 relative z-10">
              <AvatarSocio socio={socio} sizeClasses="w-20 h-20 text-3xl" />
              <div className="flex flex-col min-w-0 justify-center">
                <span className="text-[9px] text-neutral-300 uppercase tracking-wider">Nome do Sócio</span>
                <h4 className="text-base font-bold text-white leading-tight font-display tracking-tight truncate max-w-[230px]">
                  {socio.nomeCompleto}
                </h4>
                <div className="flex gap-3 mt-1.5">
                  <div>
                    <span className="text-[8px] text-neutral-400 block uppercase">Nº Matrícula</span>
                    <span className="text-xs font-mono font-bold text-accent-gold">{socio.matricula}</span>
                  </div>
                  <div>
                    <span className="text-[8px] text-neutral-400 block uppercase">CPF</span>
                    <span className="text-xs font-mono text-neutral-200">{socio.cpf}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="flex justify-between items-end border-t border-primary-700/60 pt-1.5 relative z-10">
              <div className="flex flex-col">
                <span className="text-[7px] text-neutral-400 uppercase">Situação Cadastral</span>
                <div className="mt-0.5">{getStatusBadge()}</div>
              </div>
              <div className="flex flex-col items-end">
                <span className="text-[7px] text-neutral-400 uppercase">Validade</span>
                <span className="text-xs font-bold text-neutral-200">31/12/2026</span>
              </div>
            </div>
          </div>

          {/* VERSO DA CARTEIRINHA */}
          <div className="w-[380px] h-[240px] bg-white text-neutral-800 rounded-3xl p-5 shadow-2xl relative overflow-hidden border border-neutral-300 flex flex-col justify-between selection:bg-neutral-200">
            {/* Background vector accents for authenticity */}
            <div className="absolute top-[-50px] left-[-50px] w-32 h-32 bg-primary-100 rounded-full opacity-30 filter blur-lg pointer-events-none" />
            <div className="absolute bottom-5 right-[-20px] w-24 h-24 bg-[#00000003] rotate-[30deg] pointer-events-none" />
            
            {/* Header back side */}
            <div className="flex justify-between items-start border-b border-neutral-200 pb-2">
              <div className="flex flex-col">
                <span className="text-[9px] text-neutral-400 uppercase font-mono tracking-wider">Identificação Oficial do Sócio</span>
                <span className="text-xs font-bold text-emerald-800 font-display">CARTEIRA DE MEMBRO</span>
              </div>
              <ShieldCheck className="w-5 h-5 text-emerald-700" />
            </div>

            {/* Middle part - QR and info */}
            <div className="flex gap-4 items-center my-2 justify-between">
              <div className="flex flex-col gap-1.5 text-left text-[10px] text-neutral-600">
                <div>
                  <span className="font-semibold text-neutral-400 block text-[8px] uppercase">Registro Geral (RG)</span>
                  <span className="font-mono text-neutral-800 text-[10.5px]">{socio.rg}</span>
                </div>
                <div>
                  <span className="font-semibold text-neutral-400 block text-[8px] uppercase">Data de Nascimento</span>
                  <span className="text-neutral-800 text-[10.5px]">
                    {new Date(socio.dataNascimento + 'T00:00:00').toLocaleDateString('pt-BR')}
                  </span>
                </div>
                <div>
                  <span className="font-semibold text-neutral-400 block text-[8px] uppercase">Data de Entrada</span>
                  <span className="text-neutral-800 text-[10.5px]">
                    {new Date(socio.dataEntrada + 'T00:00:00').toLocaleDateString('pt-BR')}
                  </span>
                </div>
              </div>
              
              {/* QR Code */}
              <MiniQRCode value={`ATT-CONQ-MATRY-${socio.matricula}-CPF-${socio.cpf}`} />
            </div>

            {/* Bottom stamp and signature */}
            <div className="border-t border-neutral-200 pt-2 flex justify-between items-end">
              <div className="flex flex-col text-[7px] text-neutral-400 leading-tight max-w-[180px]">
                <span>Este documento é pessoal e intransferível.</span>
                <span>O uso indevido constitui crime legal.</span>
                <span>Assentamento Nossa Conquista, S/N, Zona Rural.</span>
              </div>
              
              <div className="flex flex-col items-center">
                {/* Fake Digital Signature Stamp */}
                <div className="h-6 flex items-end justify-center relative px-2">
                  <div className="absolute top-1 rotate-[-2deg] font-hand text-[9px] text-blue-700 font-bold opacity-75 border border-dashed border-blue-500 rounded-sm px-1 leading-none uppercase scale-90">
                    DIRETORIA ATT-CONQ
                  </div>
                  <div className="w-24 border-t border-neutral-400 text-center mt-1 pt-0.5">
                    <span className="text-[6px] text-neutral-500 block uppercase font-semibold">Assinatura do Presidente</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="w-full max-w-md mt-6 p-4 rounded-xl border border-neutral-200 bg-emerald-50/50 text-emerald-950 no-print">
        <h4 className="font-bold flex items-center gap-2 text-sm text-emerald-800 mb-1">
          <Printer className="w-4 h-4 shrink-0" /> Dica de Impressão
        </h4>
        <p className="text-xs leading-relaxed text-zinc-700">
          Para imprimir perfeitamente, clique no botão <strong>Imprimir Carteirinha</strong> e, nas configurações do seu navegador, escolha a orientação <strong>Paisagem</strong> (se aplicável), selecione <strong>Imprimir em Cores</strong> e ative <strong>Gráficos de segundo plano</strong>.
        </p>
      </div>

      {showPrintWarning && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 no-print">
          <div className="bg-white rounded-2xl max-w-md w-full border border-slate-200 p-6 shadow-2xl space-y-4">
            <div className="flex items-start gap-3">
              <div className="bg-amber-100 p-2 rounded-xl text-amber-700 shrink-0">
                <Printer className="w-6 h-6" />
              </div>
              <div className="text-left">
                <h3 className="text-base font-black text-slate-900 font-display">
                  Aviso de Impressão (Visualização Iframe)
                </h3>
                <p className="text-xs text-slate-500 mt-1">
                  Você está navegando no ambiente de testes do AI Studio.
                </p>
              </div>
            </div>

            <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 text-xs text-slate-650 space-y-2.5 font-medium leading-relaxed text-left">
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
                  const success = printElement(cardRef.current, `Carteirinha - ${socio.nomeCompleto}`);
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
