import React, { useState, useEffect, useMemo } from 'react';
import { TransactionItem } from './types';
import {
  INITIAL_SAMPLE_DATA,
  calculateEffectivePaid,
  calculatePendingAmount,
  getCurrentMonthIsoString,
  getTodayIsoString,
} from './utils/formatters';
import { LoginScreen } from './components/LoginScreen';
import { Header } from './components/Header';
import { KpiCards } from './components/KpiCards';
import { TransactionForm } from './components/TransactionForm';
import { FinanceChart } from './components/FinanceChart';
import { TransactionTable } from './components/TransactionTable';
import { EditModal } from './components/EditModal';

const STORAGE_KEY = 'pet_pro_db';
const AUTH_KEY = 'pet_pro_auth';
const THEME_KEY = 'pet_pro_theme';

export function App() {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => {
    return sessionStorage.getItem(AUTH_KEY) === 'true';
  });

  const [isDark, setIsDark] = useState<boolean>(() => {
    const savedTheme = localStorage.getItem(THEME_KEY);
    if (savedTheme) return savedTheme === 'dark';
    return window.matchMedia('(prefers-color-scheme: dark)').matches;
  });

  const [transactions, setTransactions] = useState<TransactionItem[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // Fallback
    }
    return INITIAL_SAMPLE_DATA;
  });

  const [selectedMonth, setSelectedMonth] = useState<string>(getCurrentMonthIsoString());
  const [editingItem, setEditingItem] = useState<TransactionItem | null>(null);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);

  // Sincronizar Tema com HTML tag
  useEffect(() => {
    if (isDark) {
      document.documentElement.classList.add('dark');
      document.documentElement.classList.remove('light');
      localStorage.setItem(THEME_KEY, 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      document.documentElement.classList.add('light');
      localStorage.setItem(THEME_KEY, 'light');
    }
  }, [isDark]);

  // Salvar no localStorage sempre que transactions mudar
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(transactions));
  }, [transactions]);

  const handleToggleTheme = () => {
    setIsDark((prev) => !prev);
  };

  const handleLoginSuccess = () => {
    setIsAuthenticated(true);
    sessionStorage.setItem(AUTH_KEY, 'true');
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    sessionStorage.removeItem(AUTH_KEY);
  };

  const handleResetDemoData = () => {
    if (window.confirm('Deseja recarregar os dados de demonstração padrão do PetControl?')) {
      setTransactions(INITIAL_SAMPLE_DATA);
      setSelectedMonth(getCurrentMonthIsoString());
    }
  };

  const handleImportBackup = (newItems: TransactionItem[]) => {
    setTransactions(newItems);
  };

  // CRUD
  const handleAddTransaction = (itemData: Omit<TransactionItem, 'id' | 'createdAt'>) => {
    const newItem: TransactionItem = {
      ...itemData,
      id: Date.now(),
      createdAt: Date.now(),
    };
    setTransactions((prev) => [newItem, ...prev]);
  };

  const handleSaveEdit = (updatedItem: TransactionItem) => {
    setTransactions((prev) =>
      prev.map((item) => (item.id === updatedItem.id ? updatedItem : item))
    );
  };

  const handleDeleteTransaction = (id: number) => {
    setTransactions((prev) => prev.filter((item) => item.id !== id));
  };

  const handleDeleteMultiple = (ids: number[]) => {
    setTransactions((prev) => prev.filter((item) => !ids.includes(item.id)));
  };

  const handleAdvanceInstallment = (item: TransactionItem) => {
    const total = item.parcelasTotal || 1;
    const currentPaid = item.parcelasPagas || 0;
    const newPaid = Math.min(total, currentPaid + 1);
    const newStatus = newPaid >= total ? 'pago' : 'pendente';

    setTransactions((prev) =>
      prev.map((t) =>
        t.id === item.id ? { ...t, parcelasPagas: newPaid, status: newStatus } : t
      )
    );
  };

  const handlePayEmployeeToday = (item: TransactionItem) => {
    setTransactions((prev) =>
      prev.map((t) =>
        t.id === item.id
          ? {
              ...t,
              status: 'pago',
              data: getTodayIsoString(),
            }
          : t
      )
    );
  };

  // Cálculos consolidados para o mês selecionado
  const monthCalculations = useMemo(() => {
    let receitaTotal = 0;
    let despesaTotalPaga = 0;
    let despesaPendente = 0;
    let totalProdutos = 0;
    let totalFuncionarios = 0;
    let totalGasolina = 0;
    let totalConstrucao = 0;
    let totalOutros = 0;

    transactions.forEach((item) => {
      // Se há mês filtrado e o item possui data, verificar correspondência
      if (selectedMonth && item.data) {
        const itemMonth = item.data.substring(0, 7);
        if (itemMonth !== selectedMonth) return;
      }

      if (item.tipo === 'entrada') {
        receitaTotal += item.valor;
      } else {
        const paid = calculateEffectivePaid(item);
        const pending = calculatePendingAmount(item);

        despesaTotalPaga += paid;
        despesaPendente += pending;

        // Distribuição por categoria (valores pagos)
        if (paid > 0) {
          if (item.categoria === 'produto') totalProdutos += paid;
          else if (item.categoria === 'funcionario' || item.categoria.includes('Func')) totalFuncionarios += paid;
          else if (item.categoria === 'gasolina') totalGasolina += paid;
          else if (item.categoria === 'construcao') totalConstrucao += paid;
          else totalOutros += paid;
        }
      }
    });

    const lucroReal = receitaTotal - despesaTotalPaga;

    return {
      receitaTotal,
      despesaTotalPaga,
      despesaPendente,
      lucroReal,
      totalProdutos,
      totalFuncionarios,
      totalGasolina,
      totalConstrucao,
      totalOutros,
    };
  }, [transactions, selectedMonth]);

  const filtroMesTexto = useMemo(() => {
    if (!selectedMonth) return 'Todo o Período';
    const [ano, mes] = selectedMonth.split('-');
    const meses = [
      'Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun',
      'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'
    ];
    const mesNum = parseInt(mes, 10);
    return `${meses[mesNum - 1] || mes}/${ano}`;
  }, [selectedMonth]);

  if (!isAuthenticated) {
    return (
      <LoginScreen
        onSuccess={handleLoginSuccess}
        isDark={isDark}
        onToggleTheme={handleToggleTheme}
      />
    );
  }

  return (
    <div className="min-h-screen bg-slate-100/70 dark:bg-slate-950 p-4 sm:p-6 lg:p-8 transition-colors duration-200">
      <div className="max-w-7xl mx-auto">
        {/* Top Header */}
        <Header
          isDark={isDark}
          onToggleTheme={handleToggleTheme}
          onLogout={handleLogout}
          transactions={transactions}
          onImportBackup={handleImportBackup}
          onResetDemoData={handleResetDemoData}
        />

        {/* KPIs Cards */}
        <KpiCards
          receitaTotal={monthCalculations.receitaTotal}
          despesaTotalPaga={monthCalculations.despesaTotalPaga}
          despesaPendente={monthCalculations.despesaPendente}
          lucroReal={monthCalculations.lucroReal}
          totalProdutos={monthCalculations.totalProdutos}
          totalFuncionarios={monthCalculations.totalFuncionarios}
          totalGasolina={monthCalculations.totalGasolina}
          totalConstrucao={monthCalculations.totalConstrucao}
          filtroMesTexto={filtroMesTexto}
        />

        {/* Grid: Formulário de Lançamentos & Gráficos */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          <TransactionForm onAddTransaction={handleAddTransaction} />
          <FinanceChart
            receitaTotal={monthCalculations.receitaTotal}
            despesaTotalPaga={monthCalculations.despesaTotalPaga}
            despesaPendente={monthCalculations.despesaPendente}
            totalProdutos={monthCalculations.totalProdutos}
            totalFuncionarios={monthCalculations.totalFuncionarios}
            totalGasolina={monthCalculations.totalGasolina}
            totalConstrucao={monthCalculations.totalConstrucao}
            totalOutros={monthCalculations.totalOutros}
            isDark={isDark}
            filtroMesTexto={filtroMesTexto}
          />
        </div>

        {/* Histórico e Tabela de Lançamentos */}
        <TransactionTable
          transactions={transactions}
          selectedMonth={selectedMonth}
          onMonthChange={setSelectedMonth}
          onEdit={(item) => {
            setEditingItem(item);
            setIsEditModalOpen(true);
          }}
          onDelete={handleDeleteTransaction}
          onDeleteMultiple={handleDeleteMultiple}
          onAdvanceInstallment={handleAdvanceInstallment}
          onPayEmployeeToday={handlePayEmployeeToday}
        />

        {/* Modal de Edição */}
        <EditModal
          item={editingItem}
          isOpen={isEditModalOpen}
          onClose={() => {
            setIsEditModalOpen(false);
            setEditingItem(null);
          }}
          onSave={handleSaveEdit}
        />
      </div>
    </div>
  );
}

export default App;
