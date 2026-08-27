import React, { useEffect, useState, useRef } from 'react';
import { Moon, Sun, Download, Upload, LogOut, Clock, RotateCcw } from 'lucide-react';
import { TransactionItem } from '../types';

interface HeaderProps {
  isDark: boolean;
  onToggleTheme: () => void;
  onLogout: () => void;
  transactions: TransactionItem[];
  onImportBackup: (items: TransactionItem[]) => void;
  onResetDemoData: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  isDark,
  onToggleTheme,
  onLogout,
  transactions,
  onImportBackup,
  onResetDemoData,
}) => {
  const [timeStr, setTimeStr] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setTimeStr(now.toLocaleString('pt-BR'));
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  const handleExportBackup = () => {
    if (transactions.length === 0) {
      if (!window.confirm('Não há lançamentos cadastrados. Deseja exportar um backup vazio?')) return;
    }
    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(transactions, null, 2));
    const downloadAnchor = document.createElement('a');
    const today = new Date().toISOString().split('T')[0];
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute('download', `petcontrol_backup_${today}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const raw = event.target?.result as string;
        const parsed = JSON.parse(raw);
        if (!Array.isArray(parsed)) {
          throw new Error('Formato inválido.');
        }
        if (window.confirm(`Restaurar ${parsed.length} lançamentos deste arquivo? Os dados atuais da tela serão substituídos.`)) {
          onImportBackup(parsed);
          alert('✅ Backup restaurado com sucesso!');
        }
      } catch {
        alert('❌ Erro ao ler arquivo de backup. Certifique-se de que é um JSON válido do PetControl.');
      }
      if (fileInputRef.current) fileInputRef.current.value = '';
    };
    reader.readAsText(file);
  };

  return (
    <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl border border-slate-200/80 dark:border-slate-800/80 p-5 sm:p-6 rounded-3xl shadow-sm mb-8 transition-all">
      <input
        type="file"
        ref={fileInputRef}
        accept=".json"
        className="hidden"
        onChange={handleFileChange}
      />

      <div className="flex items-center gap-3.5">
        <div className="flex items-center justify-center w-12 h-12 rounded-2xl bg-gradient-to-tr from-amber-500 to-amber-400 text-white text-2xl shadow-lg shadow-amber-500/25">
          🐾
        </div>
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white tracking-tight">
              PetControl Pro
            </h1>
            <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-600 dark:text-amber-400 border border-amber-500/25">
              PetShop
            </span>
          </div>
          <div className="flex items-center gap-1.5 text-xs text-slate-400 dark:text-slate-500 font-semibold mt-0.5">
            <Clock className="w-3.5 h-3.5 text-amber-500" />
            <span className="font-mono tracking-tight">{timeStr || 'Carregando...'}</span>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
        {/* Alternador de Tema */}
        <button
          id="btn-theme-toggle"
          onClick={onToggleTheme}
          className="p-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 border border-slate-200/80 dark:border-slate-700/80 transition flex items-center gap-1.5 text-xs font-bold"
          title="Alternar Modo Claro/Escuro"
        >
          {isDark ? (
            <>
              <Sun className="w-4 h-4 text-amber-400" />
              <span className="hidden sm:inline">Light</span>
            </>
          ) : (
            <>
              <Moon className="w-4 h-4 text-slate-600" />
              <span className="hidden sm:inline">Dark</span>
            </>
          )}
        </button>

        {/* Exportar Backup */}
        <button
          id="btn-export-backup"
          onClick={handleExportBackup}
          className="inline-flex items-center justify-center gap-1.5 text-xs font-bold text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40 hover:bg-emerald-100 dark:hover:bg-emerald-900/40 border border-emerald-200 dark:border-emerald-800/60 px-3.5 py-2.5 rounded-xl transition shadow-xs"
          title="Salvar arquivo de backup dos dados"
        >
          <Download className="w-3.5 h-3.5" />
          <span>Backup</span>
        </button>

        {/* Importar Backup */}
        <button
          id="btn-import-backup"
          onClick={() => fileInputRef.current?.click()}
          className="inline-flex items-center justify-center gap-1.5 text-xs font-bold text-sky-700 dark:text-sky-400 bg-sky-50 dark:bg-sky-950/40 hover:bg-sky-100 dark:hover:bg-sky-900/40 border border-sky-200 dark:border-sky-800/60 px-3.5 py-2.5 rounded-xl transition shadow-xs"
          title="Carregar arquivo de backup"
        >
          <Upload className="w-3.5 h-3.5" />
          <span>Restaurar</span>
        </button>

        {/* Reset Demo */}
        <button
          id="btn-reset-demo"
          onClick={onResetDemoData}
          className="p-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-500 hover:text-amber-600 dark:hover:text-amber-400 border border-slate-200/80 dark:border-slate-700/80 transition"
          title="Recarregar Dados de Demonstração"
        >
          <RotateCcw className="w-4 h-4" />
        </button>

        {/* Sair */}
        <button
          id="btn-logout"
          onClick={onLogout}
          className="inline-flex items-center justify-center gap-1.5 text-xs font-bold text-slate-600 dark:text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 bg-slate-100 dark:bg-slate-800 hover:bg-rose-50 dark:hover:bg-rose-950/30 border border-slate-200/80 dark:border-slate-700/80 px-3.5 py-2.5 rounded-xl transition"
          title="Bloquear painel"
        >
          <LogOut className="w-3.5 h-3.5" />
          <span>Sair</span>
        </button>
      </div>
    </header>
  );
};
