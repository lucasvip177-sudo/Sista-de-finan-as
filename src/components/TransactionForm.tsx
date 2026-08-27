import React, { useState } from 'react';
import { TransactionType, PaymentMethod, PaymentStatus, TransactionItem } from '../types';
import { CATEGORIAS_SAIDA, CATEGORIAS_ENTRADA, getTodayIsoString } from '../utils/formatters';
import { PlusCircle, ArrowDownCircle, ArrowUpCircle } from 'lucide-react';
import confetti from 'canvas-confetti';

interface TransactionFormProps {
  onAddTransaction: (item: Omit<TransactionItem, 'id' | 'createdAt'>) => void;
}

export const TransactionForm: React.FC<TransactionFormProps> = ({ onAddTransaction }) => {
  const [tipo, setTipo] = useState<TransactionType>('saida');
  const [categoria, setCategoria] = useState<string>('produto');

  // Campos padrão
  const [descricao, setDescricao] = useState('');
  const [valor, setValor] = useState('');
  const [data, setData] = useState(getTodayIsoString());
  const [formaPagamento, setFormaPagamento] = useState<PaymentMethod>('pix');
  const [parcelasTotal, setParcelasTotal] = useState('1');
  const [parcelasPagas, setParcelasPagas] = useState('1');

  // Campos específicos de Funcionário
  const [nomeFuncionario, setNomeFuncionario] = useState('');
  const [salarioBase, setSalarioBase] = useState('');
  const [bonus, setBonus] = useState('');
  const [statusFuncionario, setStatusFuncionario] = useState<PaymentStatus>('pago');
  const [dataFuncionario, setDataFuncionario] = useState(getTodayIsoString());

  const handleTipoChange = (novoTipo: TransactionType) => {
    setTipo(novoTipo);
    if (novoTipo === 'entrada') {
      setCategoria(CATEGORIAS_ENTRADA[0].id);
    } else {
      setCategoria(CATEGORIAS_SAIDA[0].id);
    }
  };

  const getPlaceholderDescricao = () => {
    if (tipo === 'entrada') {
      if (categoria === 'banho_tosa') return 'Ex: Banho e Tosa Completa Golden Retriever';
      if (categoria === 'venda_produtos') return 'Ex: Ração Premier 15kg + Antipulgas Bravecto';
      if (categoria === 'veterinario') return 'Ex: Consulta Vacina V10 + Raiva';
      if (categoria === 'hotel_daycare') return 'Ex: Diária Creche e Hotel Fim de Semana';
      return 'Ex: Venda de Acessórios Diversos';
    } else {
      if (categoria === 'produto') return 'Ex: Ração Premier 15kg, Shampoos Pet';
      if (categoria === 'gasolina') return 'Ex: Abastecimento Fiorino Entrega / Táxi Dog';
      if (categoria === 'construcao') return 'Ex: Piso antiderrapante Banho e Tosa';
      if (categoria === 'impostos') return 'Ex: DAS Simples Nacional, Taxa Alvará';
      return 'Ex: Despesa com Embalagens e Sacolas';
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (tipo === 'saida' && categoria === 'funcionario') {
      const nome = nomeFuncionario.trim();
      const salarioNum = parseFloat(salarioBase.replace(',', '.')) || 0;
      const bonusNum = parseFloat(bonus.replace(',', '.')) || 0;

      if (!nome) {
        alert('Por favor, informe o nome do colaborador.');
        return;
      }
      if (salarioNum <= 0) {
        alert('Por favor, informe um salário base válido maior que zero.');
        return;
      }
      if (statusFuncionario === 'pago' && !dataFuncionario) {
        alert('Por favor, informe a data do pagamento.');
        return;
      }

      onAddTransaction({
        tipo: 'saida',
        categoria: 'funcionario',
        descricao: nome,
        valor: salarioNum,
        bonus: bonusNum,
        data: statusFuncionario === 'pago' ? dataFuncionario : null,
        status: statusFuncionario,
      });

      // Limpar formulário de funcionário
      setNomeFuncionario('');
      setSalarioBase('');
      setBonus('');
      setStatusFuncionario('pago');
      setDataFuncionario(getTodayIsoString());
    } else {
      const desc = descricao.trim();
      const valorNum = parseFloat(valor.replace(',', '.')) || 0;

      if (!desc) {
        alert('Por favor, preencha a descrição do lançamento.');
        return;
      }
      if (valorNum <= 0) {
        alert('Por favor, informe um valor válido maior que zero.');
        return;
      }
      if (!data) {
        alert('Por favor, selecione a data do lançamento.');
        return;
      }

      let pTotal = 1;
      let pPagas = 1;
      let status: PaymentStatus = 'pago';

      if (formaPagamento === 'credito') {
        pTotal = parseInt(parcelasTotal) || 1;
        pPagas = parseInt(parcelasPagas) || 0;

        if (pTotal <= 0) {
          alert('O total de parcelas deve ser no mínimo 1.');
          return;
        }
        if (pPagas > pTotal) {
          alert('As parcelas pagas não podem exceder o total de parcelas.');
          return;
        }
        status = pPagas >= pTotal ? 'pago' : 'pendente';
      }

      onAddTransaction({
        tipo,
        categoria,
        descricao: desc,
        valor: valorNum,
        data,
        formaPagamento,
        parcelasTotal: pTotal,
        parcelasPagas: pPagas,
        status,
      });

      if (tipo === 'entrada') {
        try {
          confetti({
            particleCount: 40,
            spread: 50,
            origin: { y: 0.8 },
          });
        } catch {
          // Ignore
        }
      }

      // Limpar formulário padrão
      setDescricao('');
      setValor('');
      setData(getTodayIsoString());
      setFormaPagamento('pix');
      setParcelasTotal('1');
      setParcelasPagas('1');
    }
  };

  const isFuncionario = tipo === 'saida' && categoria === 'funcionario';

  return (
    <div className="bg-white dark:bg-slate-900/80 border border-slate-200/80 dark:border-slate-800/80 p-6 sm:p-7 rounded-3xl shadow-sm">
      <div className="flex items-center justify-between mb-5">
        <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
          Novo Lançamento
        </h2>
        <span className="text-xs text-slate-400 dark:text-slate-500 font-semibold">
          Fluxo de Caixa
        </span>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Toggle Tipo: Despesa vs Entrada */}
        <div className="grid grid-cols-2 gap-2.5 p-1 bg-slate-100 dark:bg-slate-950 rounded-2xl border border-slate-200/70 dark:border-slate-800/70">
          <button
            type="button"
            id="btn-form-tipo-saida"
            onClick={() => handleTipoChange('saida')}
            className={`py-2.5 px-3 rounded-xl font-bold text-xs transition-all flex items-center justify-center gap-1.5 ${
              tipo === 'saida'
                ? 'bg-slate-900 text-white dark:bg-slate-800 dark:text-white shadow-md'
                : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200'
            }`}
          >
            <ArrowDownCircle className="w-4 h-4 text-rose-500" />
            <span>🔻 DESPESA (Saída)</span>
          </button>
          <button
            type="button"
            id="btn-form-tipo-entrada"
            onClick={() => handleTipoChange('entrada')}
            className={`py-2.5 px-3 rounded-xl font-bold text-xs transition-all flex items-center justify-center gap-1.5 ${
              tipo === 'entrada'
                ? 'bg-emerald-600 text-white shadow-md'
                : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200'
            }`}
          >
            <ArrowUpCircle className="w-4 h-4 text-emerald-300" />
            <span>🔺 FATURAMENTO (Entrada)</span>
          </button>
        </div>

        {/* Categoria */}
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-1.5">
            Categoria / Origem
          </label>
          <select
            id="tipo-gasto"
            value={categoria}
            onChange={(e) => setCategoria(e.target.value)}
            className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-2xl p-3 text-sm font-semibold text-slate-800 dark:text-slate-200 outline-none focus:bg-white dark:focus:bg-slate-900 focus:border-amber-500 focus:ring-4 focus:ring-amber-500/10 transition"
          >
            {tipo === 'saida'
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

        {/* Form para Funcionário */}
        {isFuncionario ? (
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-1.5">
                Nome do Colaborador
              </label>
              <input
                type="text"
                id="func-nome"
                value={nomeFuncionario}
                onChange={(e) => setNomeFuncionario(e.target.value)}
                placeholder="Ex: Carlos Tosador & Banhista"
                className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-2xl p-3 text-sm text-slate-800 dark:text-slate-100 outline-none focus:bg-white dark:focus:bg-slate-900 focus:border-amber-500 focus:ring-4 focus:ring-amber-500/10 transition"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-1.5">
                  Salário Base (R$)
                </label>
                <input
                  type="number"
                  step="0.01"
                  id="func-salario"
                  value={salarioBase}
                  onChange={(e) => setSalarioBase(e.target.value)}
                  placeholder="0,00"
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-2xl p-3 text-sm font-semibold text-slate-800 dark:text-slate-100 outline-none focus:bg-white dark:focus:bg-slate-900 focus:border-amber-500 focus:ring-4 focus:ring-amber-500/10 transition"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-1.5">
                  Bônus / Extra (R$)
                </label>
                <input
                  type="number"
                  step="0.01"
                  id="func-bonus"
                  value={bonus}
                  onChange={(e) => setBonus(e.target.value)}
                  placeholder="0,00"
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-2xl p-3 text-sm font-semibold text-slate-800 dark:text-slate-100 outline-none focus:bg-white dark:focus:bg-slate-900 focus:border-amber-500 focus:ring-4 focus:ring-amber-500/10 transition"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 border-t border-slate-100 dark:border-slate-800/80 pt-3">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-1.5">
                  Status
                </label>
                <select
                  id="func-status"
                  value={statusFuncionario}
                  onChange={(e) => setStatusFuncionario(e.target.value as PaymentStatus)}
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-2xl p-3 text-sm font-semibold text-slate-800 dark:text-slate-200 outline-none focus:bg-white dark:focus:bg-slate-900 focus:border-amber-500 focus:ring-4 focus:ring-amber-500/10 transition"
                >
                  <option value="pago">✔️ Pago</option>
                  <option value="pendente">⏳ Pendente</option>
                </select>
              </div>

              {statusFuncionario === 'pago' ? (
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-1.5">
                    Data do Pagto.
                  </label>
                  <input
                    type="date"
                    id="func-data"
                    value={dataFuncionario}
                    onChange={(e) => setDataFuncionario(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-2xl p-3 text-sm text-slate-800 dark:text-slate-200 outline-none focus:bg-white dark:focus:bg-slate-900 focus:border-amber-500 focus:ring-4 focus:ring-amber-500/10 transition"
                  />
                </div>
              ) : (
                <div className="flex items-center text-xs text-amber-600 dark:text-amber-400 font-semibold bg-amber-50 dark:bg-amber-950/40 border border-amber-200/70 dark:border-amber-800/40 p-2.5 rounded-2xl">
                  Aguardando quitação durante o mês
                </div>
              )}
            </div>
          </div>
        ) : (
          /* Form Padrão */
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-1.5">
                Descrição Detalhada
              </label>
              <input
                type="text"
                id="geral-desc"
                value={descricao}
                onChange={(e) => setDescricao(e.target.value)}
                placeholder={getPlaceholderDescricao()}
                className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-2xl p-3 text-sm text-slate-800 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-600 outline-none focus:bg-white dark:focus:bg-slate-900 focus:border-amber-500 focus:ring-4 focus:ring-amber-500/10 transition"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-1.5">
                  Valor Total (R$)
                </label>
                <input
                  type="number"
                  step="0.01"
                  id="geral-valor"
                  value={valor}
                  onChange={(e) => setValor(e.target.value)}
                  placeholder="0,00"
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-2xl p-3 text-sm font-semibold text-slate-800 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-600 outline-none focus:bg-white dark:focus:bg-slate-900 focus:border-amber-500 focus:ring-4 focus:ring-amber-500/10 transition"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-1.5">
                  Data
                </label>
                <input
                  type="date"
                  id="geral-data"
                  value={data}
                  onChange={(e) => setData(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-2xl p-3 text-sm text-slate-800 dark:text-slate-200 outline-none focus:bg-white dark:focus:bg-slate-900 focus:border-amber-500 focus:ring-4 focus:ring-amber-500/10 transition"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-1.5">
                Forma de Movimentação
              </label>
              <select
                id="geral-forma-pag"
                value={formaPagamento}
                onChange={(e) => setFormaPagamento(e.target.value as PaymentMethod)}
                className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-2xl p-3 text-sm font-semibold text-slate-800 dark:text-slate-200 outline-none focus:bg-white dark:focus:bg-slate-900 focus:border-amber-500 focus:ring-4 focus:ring-amber-500/10 transition"
              >
                <option value="pix">⚡ PIX / Dinheiro (À vista)</option>
                <option value="debito">💳 Cartão de Débito (À vista)</option>
                <option value="credito">🗓️ Cartão de Crédito (Parcelado)</option>
              </select>
            </div>

            {formaPagamento === 'credito' && (
              <div className="grid grid-cols-2 gap-3 p-4 bg-amber-50/60 dark:bg-amber-950/20 rounded-2xl border border-amber-200/80 dark:border-amber-800/40">
                <div>
                  <label className="block text-[11px] font-bold text-amber-900 dark:text-amber-300 uppercase tracking-wider mb-1">
                    Total Parcelas
                  </label>
                  <input
                    type="number"
                    id="geral-parcelas-total"
                    min="1"
                    value={parcelasTotal}
                    onChange={(e) => setParcelasTotal(e.target.value)}
                    className="w-full bg-white dark:bg-slate-900 border border-amber-200 dark:border-amber-800/60 rounded-xl p-2.5 text-sm font-bold text-amber-900 dark:text-amber-200 outline-none focus:ring-2 focus:ring-amber-500"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-amber-900 dark:text-amber-300 uppercase tracking-wider mb-1">
                    Pagas Até Hoje
                  </label>
                  <input
                    type="number"
                    id="geral-parcelas-pagas"
                    min="0"
                    value={parcelasPagas}
                    onChange={(e) => setParcelasPagas(e.target.value)}
                    className="w-full bg-white dark:bg-slate-900 border border-amber-200 dark:border-amber-800/60 rounded-xl p-2.5 text-sm font-bold text-amber-900 dark:text-amber-200 outline-none focus:ring-2 focus:ring-amber-500"
                  />
                </div>
              </div>
            )}
          </div>
        )}

        <button
          type="submit"
          id="btn-submit-lancamento"
          className={`w-full text-white font-bold py-3.5 rounded-2xl shadow-lg active:scale-[0.99] transition duration-150 mt-3 flex items-center justify-center gap-2 ${
            tipo === 'entrada'
              ? 'bg-emerald-600 hover:bg-emerald-700 shadow-emerald-600/20'
              : 'bg-amber-500 hover:bg-amber-600 shadow-amber-500/25'
          }`}
        >
          <PlusCircle className="w-5 h-5" />
          <span>{tipo === 'entrada' ? 'Registrar Faturamento' : 'Registrar Despesa'}</span>
        </button>
      </form>
    </div>
  );
};
