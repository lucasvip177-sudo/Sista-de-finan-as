import React, { useEffect, useRef, useState } from 'react';
import { Chart, ArcElement, Tooltip, Legend, DoughnutController } from 'chart.js';
import { formatCurrency } from '../utils/formatters';
import { PieChart, Layers } from 'lucide-react';

Chart.register(ArcElement, Tooltip, Legend, DoughnutController);

interface FinanceChartProps {
  receitaTotal: number;
  despesaTotalPaga: number;
  despesaPendente: number;
  totalProdutos: number;
  totalFuncionarios: number;
  totalGasolina: number;
  totalConstrucao: number;
  totalOutros: number;
  isDark: boolean;
  filtroMesTexto: string;
}

export const FinanceChart: React.FC<FinanceChartProps> = ({
  receitaTotal,
  despesaTotalPaga,
  despesaPendente,
  totalProdutos,
  totalFuncionarios,
  totalGasolina,
  totalConstrucao,
  totalOutros,
  isDark,
  filtroMesTexto,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const chartInstanceRef = useRef<Chart<'doughnut'> | null>(null);
  const [viewMode, setViewMode] = useState<'balanco' | 'categorias'>('balanco');

  useEffect(() => {
    if (!canvasRef.current) return;

    if (chartInstanceRef.current) {
      chartInstanceRef.current.destroy();
      chartInstanceRef.current = null;
    }

    let labels: string[] = [];
    let dataValues: number[] = [];
    let backgroundColors: string[] = [];

    if (viewMode === 'balanco') {
      const hasData = receitaTotal > 0 || despesaTotalPaga > 0 || despesaPendente > 0;
      if (!hasData) {
        labels = ['Sem movimentações'];
        dataValues = [1];
        backgroundColors = [isDark ? '#1e293b' : '#f1f5f9'];
      } else {
        labels = ['Faturamento (Entradas)', 'Despesas Pagas', 'Saldo Pendente'];
        dataValues = [receitaTotal, despesaTotalPaga, despesaPendente];
        backgroundColors = ['#10b981', '#f43f5e', '#f59e0b'];
      }
    } else {
      const totalDespesas = totalProdutos + totalFuncionarios + totalGasolina + totalConstrucao + totalOutros;
      if (totalDespesas === 0) {
        labels = ['Sem despesas pagas'];
        dataValues = [1];
        backgroundColors = [isDark ? '#1e293b' : '#f1f5f9'];
      } else {
        labels = ['Produtos & Estoque', 'Equipe & Salários', 'Gasolina & Táxi Dog', 'Obras & Reforma', 'Outras Despesas'];
        dataValues = [totalProdutos, totalFuncionarios, totalGasolina, totalConstrucao, totalOutros];
        backgroundColors = ['#3b82f6', '#10b981', '#f97316', '#6366f1', '#a855f7'];
      }
    }

    const ctx = canvasRef.current.getContext('2d');
    if (!ctx) return;

    chartInstanceRef.current = new Chart(ctx, {
      type: 'doughnut',
      data: {
        labels,
        datasets: [
          {
            data: dataValues,
            backgroundColor: backgroundColors,
            borderWidth: 3,
            borderColor: isDark ? '#0f172a' : '#ffffff',
            borderRadius: 6,
            hoverOffset: 6,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        cutout: '72%',
        plugins: {
          legend: {
            position: 'bottom',
            labels: {
              usePointStyle: true,
              pointStyle: 'circle',
              boxWidth: 8,
              padding: 16,
              font: {
                family: '"Plus Jakarta Sans", sans-serif',
                size: 11,
                weight: 'bold',
              },
              color: isDark ? '#94a3b8' : '#64748b',
            },
          },
          tooltip: {
            callbacks: {
              label: (context) => {
                const val = context.raw as number;
                if (context.label === 'Sem movimentações' || context.label === 'Sem despesas pagas') {
                  return ' Nenhum dado no período';
                }
                return ` ${context.label}: ${formatCurrency(val)}`;
              },
            },
          },
        },
      },
    });

    return () => {
      if (chartInstanceRef.current) {
        chartInstanceRef.current.destroy();
        chartInstanceRef.current = null;
      }
    };
  }, [
    viewMode,
    receitaTotal,
    despesaTotalPaga,
    despesaPendente,
    totalProdutos,
    totalFuncionarios,
    totalGasolina,
    totalConstrucao,
    totalOutros,
    isDark,
  ]);

  return (
    <div className="bg-white dark:bg-slate-900/80 border border-slate-200/80 dark:border-slate-800/80 p-6 sm:p-7 rounded-3xl shadow-sm flex flex-col justify-between">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 mb-4">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
              <PieChart className="w-4 h-4 text-amber-500" />
              Saúde & Distribuição Financeira
            </h2>
          </div>
          <p className="text-xs text-slate-400 dark:text-slate-500 mt-0.5">
            {viewMode === 'balanco'
              ? 'Comparativo de Faturamento, Despesas e Pendências'
              : 'Detalhamento de gastos quitados por categoria'}
          </p>
        </div>

        <div className="flex items-center gap-2">
          {/* Alternar Modo do Gráfico */}
          <div className="inline-flex p-1 bg-slate-100 dark:bg-slate-950 rounded-xl border border-slate-200/80 dark:border-slate-800/80 text-[11px] font-bold">
            <button
              id="btn-chart-mode-balanco"
              onClick={() => setViewMode('balanco')}
              className={`px-2.5 py-1 rounded-lg transition ${
                viewMode === 'balanco'
                  ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-xs'
                  : 'text-slate-500 hover:text-slate-800 dark:text-slate-400'
              }`}
            >
              Balanço
            </button>
            <button
              id="btn-chart-mode-categorias"
              onClick={() => setViewMode('categorias')}
              className={`px-2.5 py-1 rounded-lg transition ${
                viewMode === 'categorias'
                  ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-xs'
                  : 'text-slate-500 hover:text-slate-800 dark:text-slate-400'
              }`}
            >
              <Layers className="w-3 h-3 inline mr-1" />
              Despesas
            </button>
          </div>

          <span
            id="label-grafico-mes"
            className="text-xs font-bold px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200/80 dark:border-slate-700/80 whitespace-nowrap"
          >
            {filtroMesTexto}
          </span>
        </div>
      </div>

      <div className="w-full flex-1 flex items-center justify-center min-h-[290px] relative py-2">
        <canvas ref={canvasRef} />
      </div>
    </div>
  );
};
