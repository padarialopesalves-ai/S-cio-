export interface Socio {
  id: string;
  matricula: string;
  nomeCompleto: string;
  cpf: string;
  rg: string;
  dataNascimento: string;
  endereco: string;
  telefone: string;
  email?: string;
  dataEntrada: string;
  status: 'Ativo' | 'Inadimplente' | 'Desligado';
  foto?: string; // Base64 or local path
  observacoes?: string;
  isentoRateio: boolean;
}

export interface MensalidadeConfig {
  valorPadrao: number;
  vencimentoDia: number;
  multaAtraso: number;
}

export interface PagamentoMensalidade {
  id: string; // e.g., "socioId-ano-mes"
  socioId: string;
  ano: number;
  mes: number; // 1 to 12
  valorPago: number;
  dataPagamento?: string;
  pago: boolean;
}

export interface ContaLuzBomba {
  id: string; // e.g., "2026-06"
  mesReferencia: string; // e.g., "Junho/2026"
  valorTotal: number;
  dataVencimento: string;
  pagoAssociacao: boolean;
  rateioIndividual: number;
  participantesCount: number;
  pagamentos: {
    [socioId: string]: {
      pago: boolean;
      dataPagamento?: string;
      valorPago?: number;
    }
  };
}

export interface Recibo {
  id: string;
  socioId: string;
  socioNome: string;
  socioMatricula: string;
  valor: number;
  referencia: string;
  tipo: 'Mensalidade' | 'Energia' | 'Ambos';
  dataEmissao: string;
  codigoAutenticacao: string;
}

export interface Usuario {
  cpf: string;
  nome: string;
  perfil: 'Administrador' | 'Tesoureiro' | 'Secretário' | 'Consulta';
}

export const LISTA_MESES = [
  { valor: 1, nome: "Janeiro" },
  { valor: 2, nome: "Fevereiro" },
  { valor: 3, nome: "Março" },
  { valor: 4, nome: "Abril" },
  { valor: 5, nome: "Maio" },
  { valor: 6, nome: "Junho" },
  { valor: 7, nome: "Julho" },
  { valor: 8, nome: "Agosto" },
  { valor: 9, nome: "Setembro" },
  { valor: 10, nome: "Outubro" },
  { valor: 11, nome: "Novembro" },
  { valor: 12, nome: "Dezembro" }
];
