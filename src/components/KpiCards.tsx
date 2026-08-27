import React from 'react';
import { formatCurrency } from '../utils/formatters';
import { TrendingUp, TrendingDown, DollarSign, Clock, Package, Users, Fuel, Hammer } from 'lucide-react';

interface KpiCardsProps {
  receitaTotal: number;
  despesaTotalPaga: number;
  despesaPendente: number;
  lucroReal: number;
  totalProdutos: number;
  totalFuncionarios: number;
  totalGasolina: number;
  totalConstrucao: number;
  filtroMesTexto: string;
}

export const KpiCards: React.FC<KpiCardsProps> = ({
  receitaTotal,
  despesaTotalPaga,
  despesaPendente,
  lucroReal,
  totalProdutos,
  totalFuncionarios,
  totalGasolina,
  totalConstrucao,
  filtroMesTexto,
}) => {
  const isLucroPositivo = lucroReal >= 0;

  return (
    <div className="space-y-4 mb-8">
      {/* 4 Cards Principais de Fluxo de Caixa */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Faturamento */}
        <div className="bg-white dark:bg-slate-900/80 border border-slate-200/80 dark:border-slate-800/80 p-5 rounded-3xl shadow-sm hover:border-emerald-500/40 dark:hover:border-emerald-500/40 transition group relative overflow-hidden">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
              Faturamento (Entradas)
            </span>
            <span className="p-2 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 text-xs font-black">
              <TrendingUp className="w-4 h-4" />
            </span>
          </div>
          <h3 id="card-receita" className="text-2xl font-black text-emerald-600 dark:text-emerald-400 mt-2 tracking-tight">
            {formatCurrency(receitaTotal)}
          </h3>
          <div className="flex items-center justify-between mt-2 text-[11px]">
            <span className="text-slate-400 dark:text-slate-500 font-medium">Receitas Efetivadas</span>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
              {filtroMesTexto}
            </span>
          </div>
        </div>

        {/* Despesas Pagas */}
        <div className="bg-white dark:bg-slate-900/80 border border-slate-200/80 dark:border-slate-800/80 p-5 rounded-3xl shadow-sm hover:border-rose-500/40 dark:hover:border-rose-500/40 transition group relative overflow-hidden">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
              Despesas (Saídas Pagas)
            </span>
            <span className="p-2 rounded-xl bg-rose-50 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400 text-xs font-black">
              <TrendingDown className="w-4 h-4" />
            </span>
          </div>
          <h3 id="card-despesa" className="text-2xl font-black text-rose-600 dark:text-rose-400 mt-2 tracking-tight">
            {formatCurrency(despesaTotalPaga)}
          </h3>
          <div className="flex items-center justify-between mt-2 text-[11px]">
            <span className="text-slate-400 dark:text-slate-500 font-medium">Valores Quitados</span>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-rose-500/10 text-rose-600 dark:text-rose-400 border border-rose-500/20">
              {filtroMesTexto}
            </span>
          </div>
        </div>

        {/* Lucro Real / Estimado */}
        <div className="bg-gradient-to-br from-slate-900 via-slate-900 to-slate-800 dark:from-slate-900 dark:to-slate-950 text-white p-5 rounded-3xl shadow-lg border border-slate-800 dark:border-slate-800/80 relative overflow-hidden">
          <div className="absolute -right-4 -bottom-4 w-24 h-24 bg-amber-500/20 rounded-full blur-xl pointer-events-none" />
          <div className="flex items-center justify-between relative z-10">
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
              Lucro Líquido Real
            </span>
            <span className={`p-2 rounded-xl text-xs font-black ${isLucroPositivo ? 'bg-emerald-500/20 text-emerald-300' : 'bg-rose-500/20 text-rose-300'}`}>
              <DollarSign className="w-4 h-4" />
            </span>
          </div>
          <h3 id="card-lucro" className={`text-2xl font-black mt-2 tracking-tight relative z-10 ${isLucroPositivo ? 'text-emerald-400' : 'text-rose-400'}`}>
            {formatCurrency(lucroReal)}
          </h3>
          <div className="flex items-center justify-between mt-2 text-[11px] relative z-10">
            <span className="text-slate-400 font-medium">Entradas − Saídas Pagas</span>
            <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${isLucroPositivo ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30' : 'bg-rose-500/20 text-rose-300 border border-rose-500/30'}`}>
              {isLucroPositivo ? 'Superávit' : 'Déficit'}
            </span>
          </div>
        </div>

        {/* Pendente de Pagamento / Saldo Devedor */}
        <div className="bg-white dark:bg-slate-900/80 border border-slate-200/80 dark:border-slate-800/80 p-5 rounded-3xl shadow-sm hover:border-amber-500/40 dark:hover:border-amber-500/40 transition group relative overflow-hidden">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
              Pendente / A Pagar
            </span>
            <span className="p-2 rounded-xl bg-amber-50 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400 text-xs font-black">
              <Clock className="w-4 h-4" />
            </span>
          </div>
          <h3 id="card-pendente" className="text-2xl font-black text-amber-600 dark:text-amber-400 mt-2 tracking-tight">
            {formatCurrency(despesaPendente)}
          </h3>
          <div className="flex items-center justify-between mt-2 text-[11px]">
            <span className="text-slate-400 dark:text-slate-500 font-medium">Parcelas + Salários Pendentes</span>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20">
              A Liquidar
            </span>
          </div>
        </div>
      </div>

      {/* Mini-Cards de Despesas por Categoria (Visão Setorial) */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {/* Produtos */}
        <div className="bg-white/60 dark:bg-slate-900/60 border border-slate-200/70 dark:border-slate-800/70 p-3.5 rounded-2xl flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <span className="p-2 rounded-xl bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400 text-sm">
              <Package className="w-4 h-4" />
            </span>
            <div>
              <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider block">Produtos</span>
              <span className="text-sm font-black text-slate-800 dark:text-slate-200">{formatCurrency(totalProdutos)}</span>
            </div>
          </div>
        </div>

        {/* Equipe */}
        <div className="bg-white/60 dark:bg-slate-900/60 border border-slate-200/70 dark:border-slate-800/70 p-3.5 rounded-2xl flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <span className="p-2 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400 text-sm">
              <Users className="w-4 h-4" />
            </span>
            <div>
              <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider block">Equipe</span>
              <span className="text-sm font-black text-slate-800 dark:text-slate-200">{formatCurrency(totalFuncionarios)}</span>
            </div>
          </div>
        </div>

        {/* Gasolina */}
        <div className="bg-white/60 dark:bg-slate-900/60 border border-slate-200/70 dark:border-slate-800/70 p-3.5 rounded-2xl flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <span className="p-2 rounded-xl bg-orange-50 dark:bg-orange-950/50 text-orange-600 dark:text-orange-400 text-sm">
              <Fuel className="w-4 h-4" />
            </span>
            <div>
              <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider block">Gasolina</span>
              <span className="text-sm font-black text-slate-800 dark:text-slate-200">{formatCurrency(totalGasolina)}</span>
            </div>
          </div>
        </div>

        {/* Obras */}
        <div className="bg-white/60 dark:bg-slate-900/60 border border-slate-200/70 dark:border-slate-800/70 p-3.5 rounded-2xl flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <span className="p-2 rounded-xl bg-indigo-50 dark:bg-indigo-950/50 text-indigo-600 dark:text-indigo-400 text-sm">
              <Hammer className="w-4 h-4" />
            </span>
            <div>
              <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider block">Obras / Reforma</span>
              <span className="text-sm font-black text-slate-800 dark:text-slate-200">{formatCurrency(totalConstrucao)}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
