export type TransactionType = 'saida' | 'entrada';

export type PaymentMethod = 'pix' | 'debito' | 'credito' | 'dinheiro';
export type PaymentStatus = 'pago' | 'pendente';

export interface TransactionItem {
  id: number;
  tipo: TransactionType;
  categoria: string;
  descricao: string;
  valor: number;
  bonus?: number;
  data: string | null;
  formaPagamento?: PaymentMethod;
  parcelasTotal?: number;
  parcelasPagas?: number;
  status: PaymentStatus;
  observacoes?: string;
  createdAt: number;
}

export interface FinancialSummary {
  receitaTotal: number;
  despesaTotalPaga: number;
  despesaPendente: number;
  lucroReal: number;
  totalProdutos: number;
  totalFuncionarios: number;
  totalGasolina: number;
  totalConstrucao: number;
  totalOutros: number;
}
