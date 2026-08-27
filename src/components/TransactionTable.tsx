import React, { useState, useMemo } from 'react';
import { TransactionItem } from '../types';
import {
  formatCurrency,
  formatDate,
  calculateEffectivePaid,
  calculatePendingAmount,
  CATEGORIAS_SAIDA,
  CATEGORIAS_ENTRADA,
  getTodayIsoString,
} from '../utils/formatters';
import {
  Search,
  Filter,
  Trash2,
  Edit2,
  Calendar,
  CheckCircle,
  Clock,
  Plus,
  Layers,
  Sparkles,
} from 'lucide-react';

interface TransactionTableProps {
  transactions: TransactionItem[];
  selectedMonth: string;
  onMonthChange: (month: string) => void;
  onEdit: (item: TransactionItem) => void;
  onDelete: (id: number) => void;
  onDeleteMultiple: (ids: number[]) => void;
  onAdvanceInstallment: (item: TransactionItem) => void;
  onPayEmployeeToday: (item: TransactionItem) => void;
  onAddQuickTransaction?: () => void;
}

export const TransactionTable: React.FC<TransactionTableProps> = ({
  transactions,
  selectedMonth,
  onMonthChange,
  onEdit,
  onDelete,
  onDeleteMultiple,
  onAdvanceInstallment,
  onPayEmployeeToday,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [typeFilter, setTypeFilter] = useState<'todos' | 'entrada' | 'saida' | 'pendente' | 'funcionario'>('todos');
  const [selectedIds, setSelectedIds] = useState<number[]>([]);

  // Categorias para mapear labels e ícones
  const categoryMap = useMemo(() => {
    const map = new Map<string, { nome: string; icon: string }>();
    CATEGORIAS_SAIDA.forEach((c) => map.set(c.id, c));
    CATEGORIAS_ENTRADA.forEach((c) => map.set(c.id, c));
    return map;
  }, []);

  const getCategoryInfo = (catId: string, tipo: string) => {
    if (categoryMap.has(catId)) return categoryMap.get(catId)!;
    if (catId === 'funcionario' || catId.includes('Func')) {
      return { nome: 'Funcionário / Equipe', icon: '👤' };
    }
    return { nome: catId, icon: tipo === 'entrada' ? '💰' : '💸' };
  };

  // Filtragem dos lançamentos
  const filteredTransactions = useMemo(() => {
    return transactions.filter((item) => {
      // Filtro de Mês (aplica se o item tiver data)
      if (selectedMonth) {
        if (item.data) {
          const itemMonth = item.data.substring(0, 7);
          if (itemMonth !== selectedMonth) return false;
        }
      }

      // Filtro de Tipo
      if (typeFilter === 'entrada' && item.tipo !== 'entrada') return false;
      if (typeFilter === 'saida' && item.tipo !== 'saida') return false;
      if (typeFilter === 'pendente' && item.status !== 'pendente') return false;
      if (typeFilter === 'funcionario' && item.categoria !== 'funcionario') return false;

      // Filtro de Busca
      if (searchTerm.trim()) {
        const query = searchTerm.toLowerCase();
        const descMatch = item.descricao.toLowerCase().includes(query);
        const catMatch = item.categoria.toLowerCase().includes(query);
        const methodMatch = item.formaPagamento ? item.formaPagamento.toLowerCase().includes(query) : false;
        if (!descMatch && !catMatch && !methodMatch) return false;
      }

      return true;
    });
  }, [transactions, selectedMonth, typeFilter, searchTerm]);

  // Manipulação de Seleção Múltipla
  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      setSelectedIds(filteredTransactions.map((t) => t.id));
    } else {
      setSelectedIds([]);
    }
  };

  const handleToggleSelect = (id: number) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleDeleteSelected = () => {
    if (selectedIds.length === 0) return;
    if (window.confirm(`Tem certeza que deseja excluir os ${selectedIds.length} lançamentos selecionados?`)) {
      onDeleteMultiple(selectedIds);
      setSelectedIds([]);
    }
  };

  const isAllSelected =
    filteredTransactions.length > 0 &&
    filteredTransactions.every((t) => selectedIds.includes(t.id));

  return (
    <div className="bg-white dark:bg-slate-900/80 border border-slate-200/80 dark:border-slate-800/80 p-6 sm:p-7 rounded-3xl shadow-sm space-y-5">
      {/* Barra de Filtros e Busca Superior */}
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Layers className="w-4 h-4 text-amber-500" />
              Histórico & Extrato Financeiro
            </h2>
            <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
              {filteredTransactions.length} registros
            </span>
          </div>
          <p className="text-xs text-slate-400 dark:text-slate-500 mt-0.5">
            Gerenciamento completo das transações registradas no PetControl
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 w-full lg:w-auto">
          {/* Campo de Busca */}
          <div className="relative flex-1 sm:w-64">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              id="input-busca-transacoes"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Buscar por descrição, equipe..."
              className="w-full pl-9 pr-3.5 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-2xl text-xs text-slate-800 dark:text-slate-100 placeholder:text-slate-400 outline-none focus:border-amber-500 transition"
            />
          </div>

          {/* Filtro de Mês */}
          <div className="flex items-center gap-1.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-1 rounded-2xl">
            <Calendar className="w-3.5 h-3.5 ml-2 text-slate-400" />
            <input
              type="month"
              id="filtro-mes"
              value={selectedMonth}
              onChange={(e) => onMonthChange(e.target.value)}
              className="bg-transparent text-xs font-bold text-slate-700 dark:text-slate-300 outline-none px-2 py-1.5"
            />
            {selectedMonth && (
              <button
                type="button"
                id="btn-limpar-filtro-mes"
                onClick={() => onMonthChange('')}
                className="text-[10px] font-bold bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-300 dark:hover:bg-slate-700 px-2 py-1 rounded-xl transition"
              >
                Todos
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Chips de Filtro Rápido */}
      <div className="flex flex-wrap items-center gap-1.5 pt-1">
        <span className="text-[11px] font-bold text-slate-400 dark:text-slate-500 mr-1 flex items-center gap-1">
          <Filter className="w-3 h-3" /> Filtrar:
        </span>
        {[
          { id: 'todos', label: 'Todos' },
          { id: 'entrada', label: '🔺 Entradas' },
          { id: 'saida', label: '🔻 Despesas' },
          { id: 'pendente', label: '⏳ Pendentes' },
          { id: 'funcionario', label: '👤 Equipe' },
        ].map((tab) => (
          <button
            key={tab.id}
            id={`btn-filter-tab-${tab.id}`}
            onClick={() => setTypeFilter(tab.id as any)}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
              typeFilter === tab.id
                ? 'bg-slate-900 text-white dark:bg-amber-500 dark:text-slate-950 shadow-xs'
                : 'bg-slate-100 hover:bg-slate-200 dark:bg-slate-800/80 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Barra Flutuante de Ação em Lote (Quando itens selecionados) */}
      {selectedIds.length > 0 && (
        <div className="flex items-center justify-between bg-amber-500 text-slate-950 px-4 py-2.5 rounded-2xl shadow-md font-bold text-xs animate-in fade-in slide-in-from-top-1">
          <span>
            {selectedIds.length} {selectedIds.length === 1 ? 'item selecionado' : 'itens selecionados'}
          </span>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setSelectedIds([])}
              className="bg-black/15 hover:bg-black/25 px-2.5 py-1 rounded-xl transition text-[11px]"
            >
              Desmarcar
            </button>
            <button
              id="btn-delete-multi"
              onClick={handleDeleteSelected}
              className="bg-rose-600 hover:bg-rose-700 text-white px-3 py-1 rounded-xl transition flex items-center gap-1 text-[11px]"
            >
              <Trash2 className="w-3 h-3" />
              Excluir Selecionados
            </button>
          </div>
        </div>
      )}

      {/* Tabela de Transações */}
      <div className="overflow-x-auto rounded-2xl border border-slate-100 dark:border-slate-800">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-50 dark:bg-slate-950/60 border-b border-slate-100 dark:border-slate-800 text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
              <th className="py-3 px-4 w-10">
                <input
                  type="checkbox"
                  checked={isAllSelected}
                  onChange={(e) => handleSelectAll(e.target.checked)}
                  className="rounded text-amber-500 focus:ring-amber-500 cursor-pointer"
                />
              </th>
              <th className="py-3 px-4">Origem / Categoria</th>
              <th className="py-3 px-4">Descrição / Detalhe</th>
              <th className="py-3 px-4">Data</th>
              <th className="py-3 px-4">Forma / Condição</th>
              <th className="py-3 px-4">Status</th>
              <th className="py-3 px-4 text-right">Valor Total / Pago</th>
              <th className="py-3 px-4 text-center">Ações</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 text-xs font-semibold">
            {filteredTransactions.length === 0 ? (
              <tr>
                <td colSpan={8} className="py-12 text-center text-slate-400 dark:text-slate-500">
                  <div className="flex flex-col items-center justify-center gap-2">
                    <span className="text-3xl">🐾</span>
                    <p className="font-bold text-slate-600 dark:text-slate-400">
                      Nenhum lançamento encontrado para os filtros atuais.
                    </p>
                    <p className="text-[11px] text-slate-400">
                      Cadastre novos lançamentos no formulário acima ou altere o mês selecionado.
                    </p>
                  </div>
                </td>
              </tr>
            ) : (
              filteredTransactions.map((item) => {
                const catInfo = getCategoryInfo(item.categoria, item.tipo);
                const isSelected = selectedIds.includes(item.id);
                const isFuncionario = item.categoria === 'funcionario' || item.categoria.includes('Func');
                const isCredito = item.formaPagamento === 'credito';
                const effectivePaid = calculateEffectivePaid(item);
                const pendingAmt = calculatePendingAmount(item);

                return (
                  <tr
                    key={item.id}
                    className={`hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition ${
                      isSelected ? 'bg-amber-500/10 dark:bg-amber-500/10' : ''
                    }`}
                  >
                    {/* Checkbox */}
                    <td className="py-3.5 px-4">
                      <input
                        type="checkbox"
                        checked={isSelected}
                        onChange={() => handleToggleSelect(item.id)}
                        className="rounded text-amber-500 focus:ring-amber-500 cursor-pointer"
                      />
                    </td>

                    {/* Categoria / Tipo */}
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-2">
                        <span className="text-base">{catInfo.icon}</span>
                        <div className="flex flex-col">
                          <span className="font-bold text-slate-900 dark:text-slate-100">
                            {catInfo.nome}
                          </span>
                          <span
                            className={`text-[10px] font-bold uppercase tracking-wider ${
                              item.tipo === 'entrada'
                                ? 'text-emerald-600 dark:text-emerald-400'
                                : 'text-slate-400 dark:text-slate-500'
                            }`}
                          >
                            {item.tipo === 'entrada' ? 'Receita' : 'Despesa'}
                          </span>
                        </div>
                      </div>
                    </td>

                    {/* Descrição */}
                    <td className="py-3.5 px-4">
                      <div className="flex flex-col">
                        <span className="text-slate-800 dark:text-slate-200 font-bold">
                          {item.descricao}
                        </span>
                        {item.bonus && item.bonus > 0 ? (
                          <span className="text-[10px] text-amber-600 dark:text-amber-400 font-semibold">
                            + Bônus de {formatCurrency(item.bonus)}
                          </span>
                        ) : null}
                      </div>
                    </td>

                    {/* Data */}
                    <td className="py-3.5 px-4 text-slate-500 dark:text-slate-400 whitespace-nowrap">
                      {formatDate(item.data)}
                    </td>

                    {/* Forma de Pagamento / Condição */}
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      {isFuncionario ? (
                        <span className="text-[11px] text-slate-500 dark:text-slate-400">
                          Salário Mensal
                        </span>
                      ) : isCredito ? (
                        <div className="flex items-center gap-1.5">
                          <span className="px-2 py-0.5 rounded-md bg-purple-50 dark:bg-purple-950/60 text-purple-600 dark:text-purple-300 font-bold text-[10px] border border-purple-200 dark:border-purple-800/40">
                            {item.parcelasPagas || 0}/{item.parcelasTotal || 1} Parc.
                          </span>
                          {(item.parcelasPagas || 0) < (item.parcelasTotal || 1) && (
                            <button
                              type="button"
                              onClick={() => onAdvanceInstallment(item)}
                              className="text-[10px] font-bold px-1.5 py-0.5 bg-slate-100 dark:bg-slate-800 hover:bg-amber-100 dark:hover:bg-amber-950/50 text-slate-600 hover:text-amber-700 dark:text-slate-300 rounded transition"
                              title="Pagar +1 parcela"
                            >
                              +1
                            </button>
                          )}
                        </div>
                      ) : item.formaPagamento === 'debito' ? (
                        <span className="px-2 py-0.5 rounded-md bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-300 font-bold text-[10px] border border-blue-200 dark:border-blue-800/40">
                          Débito
                        </span>
                      ) : (
                        <span className="px-2 py-0.5 rounded-md bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-300 font-bold text-[10px] border border-emerald-200 dark:border-emerald-800/40">
                          PIX / Dinheiro
                        </span>
                      )}
                    </td>

                    {/* Status */}
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      {item.status === 'pago' ? (
                        <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/60 px-2.5 py-1 rounded-full border border-emerald-200 dark:border-emerald-800/40">
                          <CheckCircle className="w-3 h-3" /> Pago
                        </span>
                      ) : (
                        <div className="flex items-center gap-1.5">
                          <span className="inline-flex items-center gap-1 text-[11px] font-bold text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/60 px-2.5 py-1 rounded-full border border-amber-200 dark:border-amber-800/40">
                            <Clock className="w-3 h-3" /> Pendente
                          </span>
                          {isFuncionario && (
                            <button
                              type="button"
                              onClick={() => onPayEmployeeToday(item)}
                              className="text-[10px] font-bold px-2 py-0.5 bg-emerald-100 hover:bg-emerald-200 dark:bg-emerald-950/60 dark:hover:bg-emerald-900/60 text-emerald-700 dark:text-emerald-300 rounded-md transition"
                              title="Marcar como pago hoje"
                            >
                              Pagar hoje
                            </button>
                          )}
                        </div>
                      )}
                    </td>

                    {/* Valor */}
                    <td className="py-3.5 px-4 text-right whitespace-nowrap">
                      <div className="flex flex-col items-end">
                        <span
                          className={`font-black text-sm ${
                            item.tipo === 'entrada'
                              ? 'text-emerald-600 dark:text-emerald-400'
                              : 'text-rose-600 dark:text-rose-400'
                          }`}
                        >
                          {item.tipo === 'entrada' ? '+ ' : '- '}
                          {formatCurrency(effectivePaid)}
                        </span>
                        {pendingAmt > 0 && (
                          <span className="text-[10px] text-amber-600 dark:text-amber-400 font-bold">
                            Falta: {formatCurrency(pendingAmt)}
                          </span>
                        )}
                      </div>
                    </td>

                    {/* Ações */}
                    <td className="py-3.5 px-4 text-center whitespace-nowrap">
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          id={`btn-edit-${item.id}`}
                          onClick={() => onEdit(item)}
                          className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 transition"
                          title="Editar lançamento"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          id={`btn-delete-${item.id}`}
                          onClick={() => {
                            if (window.confirm(`Deseja excluir "${item.descricao}"?`)) {
                              onDelete(item.id);
                            }
                          }}
                          className="p-1.5 rounded-lg bg-slate-100 hover:bg-rose-100 dark:bg-slate-800 dark:hover:bg-rose-950/50 text-slate-500 hover:text-rose-600 dark:text-slate-400 transition"
                          title="Excluir lançamento"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
