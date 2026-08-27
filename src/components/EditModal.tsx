import React, { useState, useEffect } from 'react';
import { TransactionItem, PaymentMethod, PaymentStatus } from '../types';
import { CATEGORIAS_SAIDA, CATEGORIAS_ENTRADA, getTodayIsoString } from '../utils/formatters';
import { X, Check } from 'lucide-react';

interface EditModalProps {
  item: TransactionItem | null;
  isOpen: boolean;
  onClose: () => void;
  onSave: (updatedItem: TransactionItem) => void;
}

export const EditModal: React.FC<EditModalProps> = ({ item, isOpen, onClose, onSave }) => {
  const [categoria, setCategoria] = useState('');
  const [descricao, setDescricao] = useState('');
  const [valor, setValor] = useState('');
  const [data, setData] = useState('');
  const [bonus, setBonus] = useState('');
  const [status, setStatus] = useState<PaymentStatus>('pago');
  const [formaPagamento, setFormaPagamento] = useState<PaymentMethod>('pix');
  const [parcelasTotal, setParcelasTotal] = useState('1');
  const [parcelasPagas, setParcelasPagas] = useState('1');

  useEffect(() => {
    if (item) {
      setCategoria(item.categoria);
      setDescricao(item.descricao);
      setValor(item.valor.toString());
      setData(item.data || getTodayIsoString());
      setBonus((item.bonus || 0).toString());
      setStatus(item.status);
      setFormaPagamento(item.formaPagamento || 'pix');
      setParcelasTotal((item.parcelasTotal || 1).toString());
      setParcelasPagas((item.parcelasPagas !== undefined ? item.parcelasPagas : 1).toString());
    }
  }, [item]);

  if (!isOpen || !item) return null;

  const isFuncionario = item.tipo === 'saida' && (categoria === 'funcionario' || item.categoria === 'funcionario');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const valorNum = parseFloat(valor.replace(',', '.')) || 0;
    const bonusNum = parseFloat(bonus.replace(',', '.')) || 0;

    if (!descricao.trim()) {
      alert('Preencha a descrição ou nome.');
      return;
    }
    if (valorNum <= 0) {
      alert('Informe um valor válido maior que zero.');
      return;
    }

    let pTotal = 1;
    let pPagas = 1;
    let finalStatus: PaymentStatus = status;

    if (!isFuncionario) {
      if (formaPagamento === 'credito') {
        pTotal = parseInt(parcelasTotal) || 1;
        pPagas = parseInt(parcelasPagas) || 0;
        if (pTotal <= 0) {
          alert('Total de parcelas inválido.');
          return;
        }
        if (pPagas > pTotal) {
          alert('Parcelas pagas não podem ultrapassar o total.');
          return;
        }
        finalStatus = pPagas >= pTotal ? 'pago' : 'pendente';
      } else {
        finalStatus = 'pago';
      }
    }

    onSave({
      ...item,
      categoria,
      descricao: descricao.trim(),
      valor: valorNum,
      bonus: isFuncionario ? bonusNum : 0,
      data: isFuncionario && status === 'pendente' ? null : data,
      formaPagamento: isFuncionario ? undefined : formaPagamento,
      parcelasTotal: isFuncionario ? undefined : pTotal,
      parcelasPagas: isFuncionario ? undefined : pPagas,
      status: finalStatus,
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-slate-950/65 backdrop-blur-xs flex items-center justify-center p-4 z-50 transition-all">
      <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-8 max-w-md w-full shadow-2xl border border-slate-200 dark:border-slate-800 relative max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h3 className="text-lg font-black text-slate-900 dark:text-white">
              Editar Lançamento
            </h3>
            <p className="text-xs text-slate-400 dark:text-slate-500 font-semibold">
              {item.tipo === 'entrada' ? '🔺 Faturamento' : '🔻 Despesa'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-500 dark:text-slate-400 flex items-center justify-center font-bold transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Categoria */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-1.5">
              Categoria
            </label>
            <select
              value={categoria}
              onChange={(e) => setCategoria(e.target.value)}
              className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-2xl p-3 text-sm font-semibold text-slate-800 dark:text-slate-200 outline-none focus:border-amber-500 transition"
            >
              {item.tipo === 'saida'
                ? CATEGORIAS_SAIDA.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.icon} {cat.nome}
                    </option>
                  ))
                : CATEGORIAS_ENTRADA.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.icon} {cat.nome}
                    </option>
                  ))}
            </select>
          </div>

          {/* Descrição / Colaborador */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-1.5">
              {isFuncionario ? 'Nome do Colaborador' : 'Descrição'}
            </label>
            <input
              type="text"
              value={descricao}
              onChange={(e) => setDescricao(e.target.value)}
              required
              className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-2xl p-3 text-sm text-slate-800 dark:text-slate-100 outline-none focus:border-amber-500 transition"
            />
          </div>

          {/* Valores */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-1.5">
                {isFuncionario ? 'Salário Base (R$)' : 'Valor Total (R$)'}
              </label>
              <input
                type="number"
                step="0.01"
                value={valor}
                onChange={(e) => setValor(e.target.value)}
                required
                className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-2xl p-3 text-sm font-semibold text-slate-800 dark:text-slate-100 outline-none focus:border-amber-500 transition"
              />
            </div>

            {isFuncionario ? (
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-1.5">
                  Bônus (R$)
                </label>
                <input
                  type="number"
                  step="0.01"
                  value={bonus}
                  onChange={(e) => setBonus(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-2xl p-3 text-sm font-semibold text-slate-800 dark:text-slate-100 outline-none focus:border-amber-500 transition"
                />
              </div>
            ) : (
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-1.5">
                  Data
                </label>
                <input
                  type="date"
                  value={data}
                  onChange={(e) => setData(e.target.value)}
                  required
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-2xl p-3 text-sm text-slate-800 dark:text-slate-200 outline-none focus:border-amber-500 transition"
                />
              </div>
            )}
          </div>

          {/* Se Funcionário: Status e Data */}
          {isFuncionario && (
            <div className="grid grid-cols-2 gap-3 border-t border-slate-100 dark:border-slate-800/80 pt-3">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-1.5">
                  Status
                </label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value as PaymentStatus)}
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-2xl p-3 text-sm font-semibold text-slate-800 dark:text-slate-200 outline-none focus:border-amber-500 transition"
                >
                  <option value="pago">✔️ Pago</option>
                  <option value="pendente">⏳ Pendente</option>
                </select>
              </div>

              {status === 'pago' ? (
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-1.5">
                    Data Pagto.
                  </label>
                  <input
                    type="date"
                    value={data}
                    onChange={(e) => setData(e.target.value)}
                    required
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-2xl p-3 text-sm text-slate-800 dark:text-slate-200 outline-none focus:border-amber-500 transition"
                  />
                </div>
              ) : (
                <div className="flex items-center text-[11px] text-amber-600 dark:text-amber-400 font-semibold bg-amber-50 dark:bg-amber-950/40 p-2.5 rounded-2xl border border-amber-200/60 dark:border-amber-800/40">
                  Sem data registrada
                </div>
              )}
            </div>
          )}

          {/* Se Não Funcionário: Forma de Pagamento e Parcelas */}
          {!isFuncionario && (
            <div className="space-y-3">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-1.5">
                  Forma de Pagamento
                </label>
                <select
                  value={formaPagamento}
                  onChange={(e) => setFormaPagamento(e.target.value as PaymentMethod)}
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-2xl p-3 text-sm font-semibold text-slate-800 dark:text-slate-200 outline-none focus:border-amber-500 transition"
                >
                  <option value="pix">⚡ PIX / Dinheiro (À vista)</option>
                  <option value="debito">💳 Cartão de Débito (À vista)</option>
                  <option value="credito">🗓️ Cartão de Crédito (Parcelado)</option>
                </select>
              </div>

              {formaPagamento === 'credito' && (
                <div className="grid grid-cols-2 gap-3 p-3 bg-amber-50 dark:bg-amber-950/20 rounded-2xl border border-amber-200/80 dark:border-amber-800/40">
                  <div>
                    <label className="block text-[11px] font-bold text-amber-900 dark:text-amber-300 uppercase tracking-wider mb-1">
                      Total Parcelas
                    </label>
                    <input
                      type="number"
                      min="1"
                      value={parcelasTotal}
                      onChange={(e) => setParcelasTotal(e.target.value)}
                      className="w-full bg-white dark:bg-slate-900 border border-amber-200 dark:border-amber-800/60 rounded-xl p-2 text-xs font-bold text-amber-900 dark:text-amber-200 outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-amber-900 dark:text-amber-300 uppercase tracking-wider mb-1">
                      Pagas Até Hoje
                    </label>
                    <input
                      type="number"
                      min="0"
                      value={parcelasPagas}
                      onChange={(e) => setParcelasPagas(e.target.value)}
                      className="w-full bg-white dark:bg-slate-900 border border-amber-200 dark:border-amber-800/60 rounded-xl p-2 text-xs font-bold text-amber-900 dark:text-amber-200 outline-none"
                    />
                  </div>
                </div>
              )}
            </div>
          )}

          <div className="flex gap-3 pt-3">
            <button
              type="button"
              onClick={onClose}
              className="w-1/2 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 font-bold py-3.5 rounded-2xl transition text-xs"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="w-1/2 bg-slate-900 hover:bg-slate-800 dark:bg-amber-500 dark:hover:bg-amber-600 text-white dark:text-slate-950 font-bold py-3.5 rounded-2xl transition shadow-lg shadow-slate-900/10 text-xs flex items-center justify-center gap-1.5"
            >
              <Check className="w-4 h-4" />
              Salvar Alterações
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
