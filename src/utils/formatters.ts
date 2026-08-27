import { TransactionItem } from '../types';

export const PIN_CORRETO = '300726';

export const CATEGORIAS_SAIDA = [
  { id: 'produto', nome: 'Produtos / Estoque / Fornecedor', icon: '📦' },
  { id: 'funcionario', nome: 'Funcionários / Equipe', icon: '👤' },
  { id: 'gasolina', nome: 'Gasolina / Táxi Dog / Entregas', icon: '⛽' },
  { id: 'construcao', nome: 'Construção / Reforma / Manutenção', icon: '🏗️' },
  { id: 'impostos', nome: 'Impostos / Taxas / Serviços', icon: '📉' },
  { id: 'outros_saida', nome: 'Outras Despesas', icon: '💸' },
];

export const CATEGORIAS_ENTRADA = [
  { id: 'banho_tosa', nome: 'Banho e Tosa', icon: '✂️' },
  { id: 'venda_produtos', nome: 'Venda de Produtos & Ração', icon: '🛍️' },
  { id: 'veterinario', nome: 'Consultas & Vacinas Veterinárias', icon: '🩺' },
  { id: 'hotel_daycare', nome: 'Hotel & Creche / DayCare', icon: '🏨' },
  { id: 'outros_entrada', nome: 'Outros Faturamentos', icon: '💰' },
];

export function formatCurrency(value: number): string {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);
}

export function formatDate(dateIso: string | null | undefined): string {
  if (!dateIso) return '-';
  const parts = dateIso.split('-');
  if (parts.length !== 3) return dateIso;
  return `${parts[2]}/${parts[1]}/${parts[0]}`;
}

export function getTodayIsoString(): string {
  const today = new Date();
  const offset = today.getTimezoneOffset() * 60000;
  return new Date(today.getTime() - offset).toISOString().split('T')[0];
}

export function getCurrentMonthIsoString(): string {
  return getTodayIsoString().substring(0, 7);
}

export function calculateEffectivePaid(item: TransactionItem): number {
  if (item.tipo === 'entrada') {
    return item.valor;
  }

  if (item.categoria === 'funcionario' || item.categoria.includes('Funcionário')) {
    return item.status === 'pago' ? item.valor + (item.bonus || 0) : 0;
  }

  if (item.formaPagamento === 'credito') {
    const total = item.parcelasTotal || 1;
    const pagas = item.parcelasPagas !== undefined ? item.parcelasPagas : 1;
    return (item.valor / total) * pagas;
  }

  return item.status === 'pago' ? item.valor : 0;
}

export function calculatePendingAmount(item: TransactionItem): number {
  if (item.tipo === 'entrada') return 0;

  if (item.categoria === 'funcionario' || item.categoria.includes('Funcionário')) {
    return item.status === 'pendente' ? item.valor + (item.bonus || 0) : 0;
  }

  if (item.formaPagamento === 'credito') {
    const total = item.parcelasTotal || 1;
    const pagas = item.parcelasPagas !== undefined ? item.parcelasPagas : 1;
    const paid = (item.valor / total) * pagas;
    return Math.max(0, item.valor - paid);
  }

  return item.status === 'pendente' ? item.valor : 0;
}

export const INITIAL_SAMPLE_DATA: TransactionItem[] = [
  {
    id: 1718000001000,
    tipo: 'entrada',
    categoria: 'banho_tosa',
    descricao: 'Banho e Tosa Completa (Golden Retriever + Shih Tzu)',
    valor: 240,
    data: getTodayIsoString(),
    formaPagamento: 'pix',
    status: 'pago',
    createdAt: Date.now() - 3600000 * 2,
  },
  {
    id: 1718000002000,
    tipo: 'entrada',
    categoria: 'venda_produtos',
    descricao: 'Ração Premier Filhotes 15kg + Antipulgas Bravecto',
    valor: 435.9,
    data: getTodayIsoString(),
    formaPagamento: 'debito',
    status: 'pago',
    createdAt: Date.now() - 3600000 * 3,
  },
  {
    id: 1718000003000,
    tipo: 'saida',
    categoria: 'produto',
    descricao: 'Fornecedor Distribuidora Pet: Reposição de Rações e Shampoos',
    valor: 1150,
    data: getTodayIsoString(),
    formaPagamento: 'pix',
    status: 'pago',
    createdAt: Date.now() - 3600000 * 4,
  },
  {
    id: 1718000004000,
    tipo: 'saida',
    categoria: 'funcionario',
    descricao: 'Carlos Tosador & Banhista (Salário Mensal)',
    valor: 1800,
    bonus: 250,
    data: null,
    status: 'pendente',
    createdAt: Date.now() - 3600000 * 5,
  },
  {
    id: 1718000005000,
    tipo: 'saida',
    categoria: 'gasolina',
    descricao: 'Abastecimento Fiorino Entrega & Táxi Dog',
    valor: 195,
    data: getTodayIsoString(),
    formaPagamento: 'debito',
    status: 'pago',
    createdAt: Date.now() - 3600000 * 6,
  },
  {
    id: 1718000006000,
    tipo: 'saida',
    categoria: 'construcao',
    descricao: 'Instalação de Piso Antiderrapante & Exaustor Banho e Tosa',
    valor: 1600,
    data: getTodayIsoString(),
    formaPagamento: 'credito',
    parcelasTotal: 4,
    parcelasPagas: 2,
    status: 'pendente',
    createdAt: Date.now() - 3600000 * 7,
  },
  {
    id: 1718000007000,
    tipo: 'entrada',
    categoria: 'veterinario',
    descricao: 'Consulta Clínica + Aplicação Vacina V10 + Raiva',
    valor: 260,
    data: getTodayIsoString(),
    formaPagamento: 'pix',
    status: 'pago',
    createdAt: Date.now() - 3600000 * 8,
  },
];
