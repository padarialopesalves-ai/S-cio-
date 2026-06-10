import { Socio, MensalidadeConfig, PagamentoMensalidade, ContaLuzBomba, Usuario } from '../types';

export const INITIAL_MENSALIDADE_CONFIG: MensalidadeConfig = {
  valorPadrao: 30.00,
  vencimentoDia: 10,
  multaAtraso: 2.00
};

export const MOCK_SOCIOS: Socio[] = [
  {
    id: "soc-1",
    matricula: "00025",
    nomeCompleto: "José da Silva Oliveira",
    cpf: "123.456.789-00",
    rg: "MG-12.345.678",
    dataNascimento: "1975-04-12",
    endereco: "Sítio Bela Vista, Lote 14, Setor A",
    telefone: "(31) 98765-4321",
    email: "jose.silva@rural.org",
    dataEntrada: "2020-03-15",
    status: "Ativo",
    observacoes: "Produtor de hortaliças orgânicas, necessita de água da bomba regularmente.",
    isentoRateio: false,
    foto: "avatar-1"
  },
  {
    id: "soc-2",
    matricula: "00026",
    nomeCompleto: "Maria de Souza Santos",
    cpf: "234.567.890-11",
    rg: "MG-23.456.789",
    dataNascimento: "1982-08-22",
    endereco: "Chácara Recanto Verde, Lote 22, Setor B",
    telefone: "(31) 97654-3210",
    email: "maria.souza@rural.org",
    dataEntrada: "2021-05-10",
    status: "Ativo",
    observacoes: "Produtora de leite, utiliza pasto comunitário.",
    isentoRateio: false,
    foto: "avatar-2"
  },
  {
    id: "soc-3",
    matricula: "00027",
    nomeCompleto: "Antônio Pereira Lima",
    cpf: "345.678.901-22",
    rg: "MG-34.567.890",
    dataNascimento: "1960-11-05",
    endereco: "Fazendinha Sunshine, Lote 05, Setor C",
    telefone: "(31) 99887-6655",
    email: "antonio.pereira@rural.org",
    dataEntrada: "2018-01-20",
    status: "Inadimplente",
    observacoes: "Em atraso com as duas últimas mensalidades devido a problemas na colheita.",
    isentoRateio: false,
    foto: "avatar-3"
  },
  {
    id: "soc-4",
    matricula: "00028",
    nomeCompleto: "Isabel dos Santos Mendes",
    cpf: "456.789.012-33",
    rg: "MG-45.678.901",
    dataNascimento: "1948-02-14",
    endereco: "Sítio Florescer, Lote 41, Setor A",
    telefone: "(31) 98547-1122",
    dataEntrada: "2015-06-12",
    status: "Ativo",
    observacoes: "Sócia fundadora da associação. Isenta do rateio da bomba devido à idade e por não usar irrigação coletiva.",
    isentoRateio: true,
    foto: "avatar-4"
  },
  {
    id: "soc-5",
    matricula: "00029",
    nomeCompleto: "Pedro de Oliveira Souza",
    cpf: "567.890.123-44",
    rg: "MG-56.789.012",
    dataNascimento: "1990-09-30",
    endereco: "Loteamento Novo Rumo, Lote 18, Setor B",
    telefone: "(31) 99334-5566",
    email: "pedro.oliveira@rural.org",
    dataEntrada: "2023-01-10",
    status: "Ativo",
    observacoes: "Criador de pequenos animais e produtor de milho.",
    isentoRateio: false,
    foto: "avatar-5"
  },
  {
    id: "soc-6",
    matricula: "00030",
    nomeCompleto: "Francisco Costa Silva",
    cpf: "678.901.234-55",
    rg: "MG-67.890.123",
    dataNascimento: "1965-07-18",
    endereco: "Sítio Mandacaru, Lote 35, Setor C",
    telefone: "(31) 98822-4411",
    dataEntrada: "2019-10-05",
    status: "Desligado",
    observacoes: "Se mudou para a zona urbana em Janeiro/2026. Solicitação de desligamento deferida pela diretoria.",
    isentoRateio: true,
    foto: "avatar-6"
  }
];

export const MOCK_PAGAMENTOS: PagamentoMensalidade[] = [
  // José da Silva (soc-1) - Pago Jan, Fev, Mar, Abr, Mai, Jun 2026
  { id: "p-1-1", socioId: "soc-1", ano: 2026, mes: 1, valorPago: 30, dataPagamento: "2026-01-08", pago: true },
  { id: "p-1-2", socioId: "soc-1", ano: 2026, mes: 2, valorPago: 30, dataPagamento: "2026-02-09", pago: true },
  { id: "p-1-3", socioId: "soc-1", ano: 2026, mes: 3, valorPago: 30, dataPagamento: "2026-03-10", pago: true },
  { id: "p-1-4", socioId: "soc-1", ano: 2026, mes: 4, valorPago: 30, dataPagamento: "2026-04-07", pago: true },
  { id: "p-1-5", socioId: "soc-1", ano: 2026, mes: 5, valorPago: 30, dataPagamento: "2026-05-10", pago: true },
  { id: "p-1-6", socioId: "soc-1", ano: 2026, mes: 6, valorPago: 30, dataPagamento: "2026-06-05", pago: true },

  // Maria de Souza (soc-2) - Pago Jan, Fev, Mar, Abr, Mai, devedor Jun
  { id: "p-2-1", socioId: "soc-2", ano: 2026, mes: 1, valorPago: 30, dataPagamento: "2026-01-10", pago: true },
  { id: "p-2-2", socioId: "soc-2", ano: 2026, mes: 2, valorPago: 30, dataPagamento: "2026-02-10", pago: true },
  { id: "p-2-3", socioId: "soc-2", ano: 2026, mes: 3, valorPago: 30, dataPagamento: "2026-03-08", pago: true },
  { id: "p-2-4", socioId: "soc-2", ano: 2026, mes: 4, valorPago: 30, dataPagamento: "2026-04-10", pago: true },
  { id: "p-2-5", socioId: "soc-2", ano: 2026, mes: 5, valorPago: 30, dataPagamento: "2026-05-15", pago: true }, // Pago com atraso
  { id: "p-2-6", socioId: "soc-2", ano: 2026, mes: 6, valorPago: 0, pago: false },

  // Antônio Pereira (soc-3) - Pago Jan, Fev, em atraso Mar, Abr, Mai, Jun
  { id: "p-3-1", socioId: "soc-3", ano: 2026, mes: 1, valorPago: 30, dataPagamento: "2026-01-15", pago: true }, // pago com atraso
  { id: "p-3-2", socioId: "soc-3", ano: 2026, mes: 2, valorPago: 30, dataPagamento: "2026-02-10", pago: true },
  { id: "p-3-3", socioId: "soc-3", ano: 2026, mes: 3, valorPago: 0, pago: false },
  { id: "p-3-4", socioId: "soc-3", ano: 2026, mes: 4, valorPago: 0, pago: false },
  { id: "p-3-5", socioId: "soc-3", ano: 2026, mes: 5, valorPago: 0, pago: false },
  { id: "p-3-6", socioId: "soc-3", ano: 2026, mes: 6, valorPago: 0, pago: false },

  // Isabel dos Santos (soc-4) - Pago Jan, Fev, Mar, Abr, Mai, Jun
  { id: "p-4-1", socioId: "soc-4", ano: 2026, mes: 1, valorPago: 30, dataPagamento: "2026-01-05", pago: true },
  { id: "p-4-2", socioId: "soc-4", ano: 2026, mes: 2, valorPago: 30, dataPagamento: "2026-02-05", pago: true },
  { id: "p-4-3", socioId: "soc-4", ano: 2026, mes: 3, valorPago: 30, dataPagamento: "2026-03-05", pago: true },
  { id: "p-4-4", socioId: "soc-4", ano: 2026, mes: 4, valorPago: 30, dataPagamento: "2026-04-05", pago: true },
  { id: "p-4-5", socioId: "soc-4", ano: 2026, mes: 5, valorPago: 30, dataPagamento: "2026-05-05", pago: true },
  { id: "p-4-6", socioId: "soc-4", ano: 2026, mes: 6, valorPago: 30, dataPagamento: "2026-06-03", pago: true },

  // Pedro de Oliveira (soc-5) - Pago Jan, Fev, Mar, Abr, devedor Mai, Jun
  { id: "p-5-1", socioId: "soc-5", ano: 2026, mes: 1, valorPago: 30, dataPagamento: "2026-01-10", pago: true },
  { id: "p-5-2", socioId: "soc-5", ano: 2026, mes: 2, valorPago: 30, dataPagamento: "2026-02-09", pago: true },
  { id: "p-5-3", socioId: "soc-5", ano: 2026, mes: 3, valorPago: 30, dataPagamento: "2026-03-10", pago: true },
  { id: "p-5-4", socioId: "soc-5", ano: 2026, mes: 4, valorPago: 30, dataPagamento: "2026-04-10", pago: true },
  { id: "p-5-5", socioId: "soc-5", ano: 2026, mes: 5, valorPago: 0, pago: false },
  { id: "p-5-6", socioId: "soc-5", ano: 2026, mes: 6, valorPago: 0, pago: false }
];

export const MOCK_CONTAS_LUZ: ContaLuzBomba[] = [
  {
    id: "2026-04",
    mesReferencia: "Abril/2026",
    valorTotal: 1200.00,
    dataVencimento: "2026-04-20",
    pagoAssociacao: true,
    rateioIndividual: 300.00, // 4 participating (socio 1, 2, 3, 5 - since 4 and 6 are exempt)
    participantesCount: 4,
    pagamentos: {
      "soc-1": { pago: true, dataPagamento: "2026-04-15", valorPago: 300.00 },
      "soc-2": { pago: true, dataPagamento: "2016-04-18", valorPago: 300.00 },
      "soc-3": { pago: true, dataPagamento: "2026-04-19", valorPago: 300.00 },
      "soc-5": { pago: true, dataPagamento: "2026-04-20", valorPago: 300.00 }
    }
  },
  {
    id: "2026-05",
    mesReferencia: "Maio/2026",
    valorTotal: 1000.00,
    dataVencimento: "2026-05-20",
    pagoAssociacao: true,
    rateioIndividual: 250.00, // 4 participating (socio 1, 2, 3, 5)
    participantesCount: 4,
    pagamentos: {
      "soc-1": { pago: true, dataPagamento: "2026-05-10", valorPago: 250.00 },
      "soc-2": { pago: true, dataPagamento: "2026-05-15", valorPago: 250.00 },
      "soc-3": { pago: false }, // Antônio pending
      "soc-5": { pago: true, dataPagamento: "2026-05-19", valorPago: 250.00 }
    }
  },
  {
    id: "2026-06",
    mesReferencia: "Junho/2026",
    valorTotal: 1200.00,
    dataVencimento: "2026-06-20",
    pagoAssociacao: false,
    rateioIndividual: 300.00,
    participantesCount: 4,
    pagamentos: {
      "soc-1": { pago: true, dataPagamento: "2026-06-08", valorPago: 300.00 },
      "soc-2": { pago: false },
      "soc-3": { pago: false },
      "soc-5": { pago: false }
    }
  }
];

export const MOCK_USUARIOS: Usuario[] = [
  { cpf: "111", nome: "Carlos Henrique (Admin)", perfil: "Administrador" },
  { cpf: "222", nome: "Rita de Cássia (Tesoureiro)", perfil: "Tesoureiro" },
  { cpf: "333", nome: "João Evangelista (Secretário)", perfil: "Secretário" },
  { cpf: "444", nome: "Visitante (Consulta)", perfil: "Consulta" }
];
