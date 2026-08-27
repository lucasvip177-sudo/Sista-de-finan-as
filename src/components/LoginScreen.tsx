import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ShieldCheck, Moon, Sun, Lock, Delete, KeyRound, Sparkles } from 'lucide-react';
import { PIN_CORRETO } from '../utils/formatters';

interface LoginScreenProps {
  onSuccess: () => void;
  isDark: boolean;
  onToggleTheme: () => void;
}

export const LoginScreen: React.FC<LoginScreenProps> = ({
  onSuccess,
  isDark,
  onToggleTheme,
}) => {
  const [pin, setPin] = useState('');
  const [error, setError] = useState(false);

  const handleSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (pin === PIN_CORRETO) {
      setError(false);
      onSuccess();
    } else {
      setError(true);
      setTimeout(() => setError(false), 2500);
    }
  };

  const handleKeyPress = (num: string) => {
    if (pin.length < 6) {
      const nextPin = pin + num;
      setPin(nextPin);
      if (nextPin.length === 6) {
        if (nextPin === PIN_CORRETO) {
          setError(false);
          setTimeout(() => onSuccess(), 150);
        } else {
          setError(true);
          setTimeout(() => setError(false), 2500);
        }
      }
    }
  };

  const handleDelete = () => {
    setPin((prev) => prev.slice(0, -1));
    setError(false);
  };

  const handleClear = () => {
    setPin('');
    setError(false);
  };

  const handleAutoFill = () => {
    setPin(PIN_CORRETO);
    setError(false);
    setTimeout(() => onSuccess(), 250);
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-br from-slate-100 via-slate-50 to-amber-500/10 dark:from-slate-950 dark:via-slate-900 dark:to-amber-950/20 relative selection:bg-amber-500/30">
      {/* Botão de Tema no Canto Superior */}
      <div className="absolute top-6 right-6 z-20">
        <button
          id="btn-login-theme-toggle"
          onClick={onToggleTheme}
          className="p-3 rounded-2xl bg-white/80 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 shadow-sm hover:scale-105 active:scale-95 transition-all backdrop-blur-md flex items-center gap-2 text-xs font-bold"
          title="Alternar Tema"
        >
          {isDark ? (
            <>
              <Sun className="w-4 h-4 text-amber-400" />
              <span>Modo Claro</span>
            </>
          ) : (
            <>
              <Moon className="w-4 h-4 text-slate-600" />
              <span>Modo Escuro</span>
            </>
          )}
        </button>
      </div>

      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 15 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.35, ease: 'easeOut' }}
        className="bg-white/85 dark:bg-slate-900/85 backdrop-blur-2xl border border-slate-200/80 dark:border-slate-800/80 p-8 sm:p-10 rounded-3xl shadow-2xl shadow-slate-300/40 dark:shadow-black/70 max-w-md w-full text-center relative overflow-hidden"
      >
        {/* Glow de fundo */}
        <div className="absolute -top-12 -right-12 w-36 h-36 bg-amber-500/15 dark:bg-amber-500/20 rounded-full blur-2xl pointer-events-none" />
        <div className="absolute -bottom-12 -left-12 w-36 h-36 bg-emerald-500/10 rounded-full blur-2xl pointer-events-none" />

        <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-tr from-amber-500 to-amber-400 text-white text-3xl shadow-lg shadow-amber-500/30 mb-5">
          🐾
        </div>

        <h1 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white tracking-tight">
          PetControl Pro
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1 mb-6">
          Gestão Financeira & Fluxo de Caixa do PetShop
        </p>

        {/* PIN Indicators Display */}
        <div className="mb-6">
          <div className="flex justify-center items-center gap-2.5 sm:gap-3 py-3 px-4 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-2xl">
            {[0, 1, 2, 3, 4, 5].map((index) => {
              const isFilled = pin.length > index;
              return (
                <motion.div
                  key={index}
                  animate={{
                    scale: isFilled ? 1.15 : 1,
                    backgroundColor: isFilled
                      ? '#f59e0b'
                      : isDark
                      ? '#334155'
                      : '#cbd5e1',
                  }}
                  className="w-4 h-4 sm:w-5 sm:h-5 rounded-full transition-colors duration-150 flex items-center justify-center"
                />
              );
            })}
          </div>

          <AnimatePresence>
            {error && (
              <motion.p
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="text-rose-500 text-xs font-bold mt-2 flex items-center justify-center gap-1.5"
              >
                <Lock className="w-3.5 h-3.5" />
                Código PIN incorreto. Tente novamente.
              </motion.p>
            )}
          </AnimatePresence>
        </div>

        {/* Teclado Numérico Interativo */}
        <div className="grid grid-cols-3 gap-2.5 mb-6">
          {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((digit) => (
            <button
              key={digit}
              id={`btn-keypad-${digit}`}
              type="button"
              onClick={() => handleKeyPress(digit)}
              className="py-3.5 text-xl font-bold rounded-2xl bg-slate-100/90 dark:bg-slate-800/80 hover:bg-amber-100 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-100 border border-slate-200/60 dark:border-slate-700/60 active:scale-95 transition-all shadow-sm"
            >
              {digit}
            </button>
          ))}
          <button
            type="button"
            id="btn-keypad-clear"
            onClick={handleClear}
            className="py-3.5 text-xs font-bold uppercase tracking-wider rounded-2xl bg-slate-100/70 dark:bg-slate-800/50 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-500 dark:text-slate-400 border border-slate-200/50 dark:border-slate-700/50 active:scale-95 transition-all"
          >
            Limpar
          </button>
          <button
            type="button"
            id="btn-keypad-0"
            onClick={() => handleKeyPress('0')}
            className="py-3.5 text-xl font-bold rounded-2xl bg-slate-100/90 dark:bg-slate-800/80 hover:bg-amber-100 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-100 border border-slate-200/60 dark:border-slate-700/60 active:scale-95 transition-all shadow-sm"
          >
            0
          </button>
          <button
            type="button"
            id="btn-keypad-delete"
            onClick={handleDelete}
            className="py-3.5 rounded-2xl bg-slate-100/70 dark:bg-slate-800/50 hover:bg-rose-100 dark:hover:bg-rose-950/40 text-slate-600 hover:text-rose-600 dark:text-slate-300 border border-slate-200/50 dark:border-slate-700/50 flex items-center justify-center active:scale-95 transition-all"
          >
            <Delete className="w-5 h-5" />
          </button>
        </div>

        {/* Botão Entrar */}
        <button
          type="button"
          id="btn-login-submit"
          onClick={() => handleSubmit()}
          className="w-full bg-slate-900 hover:bg-slate-800 dark:bg-amber-500 dark:hover:bg-amber-600 dark:text-slate-950 text-white font-bold py-4 rounded-2xl shadow-lg shadow-slate-900/15 dark:shadow-amber-500/25 active:scale-[0.99] transition-all duration-200 flex items-center justify-center gap-2"
        >
          <ShieldCheck className="w-5 h-5" />
          Entrar no Sistema
        </button>

        {/* Dica / Acesso Rápido */}
        <div className="mt-5 pt-4 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between text-xs text-slate-400 dark:text-slate-500">
          <span className="flex items-center gap-1">
            <KeyRound className="w-3.5 h-3.5" /> PIN padrão: <strong className="text-slate-600 dark:text-slate-300 font-mono">300726</strong>
          </span>
          <button
            type="button"
            onClick={handleAutoFill}
            className="text-[11px] font-bold text-amber-600 dark:text-amber-400 hover:underline inline-flex items-center gap-1"
          >
            <Sparkles className="w-3 h-3" /> Preencher
          </button>
        </div>
      </motion.div>
    </div>
  );
};
