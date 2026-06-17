import React, { useState, useEffect } from 'react';
import { Transaction, Budget, Category } from './types';
import {
  DEFAULT_CATEGORIES,
  DEFAULT_BUDGETS,
  getInitialTransactions,
  formatCurrency,
  getMonthYearLabel
} from './utils/finance';
import TransactionForm from './components/TransactionForm';
import BudgetTracker from './components/BudgetTracker';
import MonthlyCharts from './components/MonthlyCharts';
import TransactionList from './components/TransactionList';
import {
  Coins,
  ArrowUpRight,
  ArrowDownRight,
  PlusCircle,
  FileDown,
  FileUp,
  FileSpreadsheet,
  RotateCcw,
  AlertCircle,
  TrendingUp,
  Search,
  Calendar,
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  LayoutDashboard,
  Receipt,
  Sliders,
  Target,
  Info,
  Menu,
  X as CloseIcon
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

type TabType = 'overview' | 'transactions' | 'budgets';

export default function App() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [budgets, setBudgets] = useState<Budget[]>([]);
  const [selectedMonth, setSelectedMonth] = useState<string>('2026-06'); // June 2026 matching local time metadata
  const [editingTransaction, setEditingTransaction] = useState<Transaction | null>(null);
  const [alertMessage, setAlertMessage] = useState<{ type: 'success' | 'info' | 'error'; text: string } | null>(null);
  
  // Dashboard Tabs
  const [currentTab, setCurrentTab] = useState<TabType>('overview');
  // Mobile sidebar toggle
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);

  // Initialize and load from local storage
  useEffect(() => {
    const storedTransactions = localStorage.getItem('cf_transactions');
    const storedBudgets = localStorage.getItem('cf_budgets');

    if (storedTransactions) {
      setTransactions(JSON.parse(storedTransactions));
    } else {
      const initial = getInitialTransactions();
      setTransactions(initial);
      localStorage.setItem('cf_transactions', JSON.stringify(initial));
    }

    if (storedBudgets) {
      setBudgets(JSON.parse(storedBudgets));
    } else {
      const initialBudgets = DEFAULT_BUDGETS(DEFAULT_CATEGORIES);
      setBudgets(initialBudgets);
      localStorage.setItem('cf_budgets', JSON.stringify(initialBudgets));
    }
  }, []);

  // Show temporary messages
  const showAlert = (text: string, type: 'success' | 'info' | 'error' = 'success') => {
    setAlertMessage({ text, type });
    setTimeout(() => {
      setAlertMessage(null);
    }, 4000);
  };

  const handleSaveTransaction = (newTxData: Omit<Transaction, 'id'> & { id?: string }) => {
    let updated: Transaction[];
    
    if (newTxData.id) {
      // Edit
      updated = transactions.map((t) =>
        t.id === newTxData.id ? { ...t, ...newTxData } as Transaction : t
      );
      showAlert('Lançamento atualizado com sucesso!');
    } else {
      // Create
      const newTx: Transaction = {
        ...newTxData,
        id: `t-${Date.now()}`
      };
      updated = [newTx, ...transactions];
      showAlert('Novo lançamento cadastrado com sucesso!');
    }

    setTransactions(updated);
    localStorage.setItem('cf_transactions', JSON.stringify(updated));
    setEditingTransaction(null);
  };

  const handleDeleteTransaction = (id: string) => {
    const updated = transactions.filter((t) => t.id !== id);
    setTransactions(updated);
    localStorage.setItem('cf_transactions', JSON.stringify(updated));
    showAlert('Lançamento excluído com sucesso!', 'info');
  };

  const handleEditTransaction = (transaction: Transaction) => {
    setEditingTransaction(transaction);
    showAlert('Pronto para edição do lançamento.', 'info');
    setCurrentTab('overview'); // switch to overview where form is visible
  };

  const handleUpdateBudget = (categoryId: string, amount: number) => {
    let updated: Budget[];
    const existing = budgets.find((b) => b.categoryId === categoryId);
    
    if (existing) {
      updated = budgets.map((b) =>
        b.categoryId === categoryId ? { ...b, amount } : b
      );
    } else {
      updated = [...budgets, { id: `b-${Date.now()}`, categoryId, amount }];
    }

    setBudgets(updated);
    localStorage.setItem('cf_budgets', JSON.stringify(updated));
    showAlert('Limite de categoria atualizado com sucesso!');
  };

  const handleResetData = () => {
    if (window.confirm('Atenção: Isso redefinirá suas transações e limites para os valores padrão de demonstração. Deseja continuar?')) {
      const initialTx = getInitialTransactions();
      const initialB = DEFAULT_BUDGETS(DEFAULT_CATEGORIES);
      setTransactions(initialTx);
      setBudgets(initialB);
      localStorage.setItem('cf_transactions', JSON.stringify(initialTx));
      localStorage.setItem('cf_budgets', JSON.stringify(initialB));
      setSelectedMonth('2026-06');
      setEditingTransaction(null);
      showAlert('Os dados padrão foram restaurados.', 'info');
    }
  };

  // Export Data as JSON file
  const handleExportData = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify({ transactions, budgets }));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `controle_financeiro_backup.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
    showAlert('Backup baixado com sucesso!');
  };

  // Export Monthly report to Excel compatible CSV
  const handleExportExcel = () => {
    if (transactions.length === 0) {
      showAlert('Não há lançamentos cadastrados para exportação', 'error');
      return;
    }

    // Sort newest first
    const sorted = [...transactions].sort((a, b) => b.date.localeCompare(a.date));

    // Define sep=; for perfect Excel integration in Portuguese and International standards
    let csvContent = "sep=;\n";
    
    const headers = [
      "ID",
      "Data",
      "Descrição",
      "Tipo",
      "Categoria",
      "Valor (R$)",
      "Situação",
      "Indispensável/Essencial",
      "Notas"
    ];
    csvContent += headers.join(";") + "\n";

    sorted.forEach((t) => {
      const categoryObj = DEFAULT_CATEGORIES.find(c => c.id === t.categoryId);
      const categoryName = categoryObj ? categoryObj.name : t.categoryId;
      
      const dateParts = t.date.split('-');
      const formattedDate = dateParts.length === 3 ? `${dateParts[2]}/${dateParts[1]}/${dateParts[0]}` : t.date;
      
      const cleanDesc = t.description.replace(/;/g, ',');
      const typeText = t.type === 'incoming' ? 'Receita (Entrada)' : 'Despesa (Saída)';
      
      // format to R$ decimals with comma
      const formattedAmount = t.amount.toFixed(2).replace('.', ',');
      
      const statusText = t.status === 'pendente' 
        ? 'Pendente' 
        : (t.type === 'incoming' ? 'Recebido' : 'Pago');
        
      const indispensableText = t.indispensable ? 'Sim' : 'Não';
      const cleanNotes = t.notes ? t.notes.replace(/;/g, ',').replace(/\n/g, ' ') : '';

      const row = [
        t.id,
        formattedDate,
        cleanDesc,
        typeText,
        categoryName,
        formattedAmount,
        statusText,
        indispensableText,
        cleanNotes
      ];

      csvContent += row.join(";") + "\n";
    });

    const blob = new Blob(["\uFEFF" + csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", url);
    downloadAnchor.setAttribute("download", "organiza_relatorio_financeiro.csv");
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
    URL.revokeObjectURL(url);
    showAlert('Relatório Excel (.csv) gerado com sucesso!');
  };

  // Import JSON File
  const handleImportData = (e: React.ChangeEvent<HTMLInputElement>) => {
    const fileReader = new FileReader();
    if (e.target.files && e.target.files[0]) {
      fileReader.readAsText(e.target.files[0], "UTF-8");
      fileReader.onload = (event) => {
        try {
          const parsed = JSON.parse(event.target?.result as string);
          if (Array.isArray(parsed.transactions)) {
            setTransactions(parsed.transactions);
            localStorage.setItem('cf_transactions', JSON.stringify(parsed.transactions));
            if (Array.isArray(parsed.budgets)) {
              setBudgets(parsed.budgets);
              localStorage.setItem('cf_budgets', JSON.stringify(parsed.budgets));
            }
            showAlert('Dados importados com sucesso!');
          } else {
            showAlert('Formato de arquivo inválido.', 'error');
          }
        } catch {
          showAlert('Falha ao analisar o arquivo de backup.', 'error');
        }
      };
    }
  };

  // Month Switcher navigation: increment or decrement selectedMonth
  const handlePrevMonth = () => {
    const [year, month] = selectedMonth.split('-').map(Number);
    const prevDate = new Date(year, month - 2, 1);
    const pY = prevDate.getFullYear();
    const pM = String(prevDate.getMonth() + 1).padStart(2, '0');
    setSelectedMonth(`${pY}-${pM}`);
  };

  const handleNextMonth = () => {
    const [year, month] = selectedMonth.split('-').map(Number);
    const nextDate = new Date(year, month, 1);
    const nY = nextDate.getFullYear();
    const nM = String(nextDate.getMonth() + 1).padStart(2, '0');
    setSelectedMonth(`${nY}-${nM}`);
  };

  // Generate list of months based on transactions
  const getAvailableMonths = () => {
    const monthsSet = new Set<string>();
    transactions.forEach((t) => {
      monthsSet.add(t.date.substring(0, 7));
    });
    monthsSet.add(selectedMonth);
    monthsSet.add('2026-05');
    monthsSet.add('2026-06');
    return Array.from(monthsSet).sort().reverse();
  };

  // Calculation for current selected month key elements
  const currentMonthTransactions = transactions.filter((t) => t.date.startsWith(selectedMonth));
  const totalIncoming = currentMonthTransactions
    .filter((t) => t.type === 'incoming')
    .reduce((sum, t) => sum + t.amount, 0);

  const totalOutgoing = currentMonthTransactions
    .filter((t) => t.type === 'outgoing')
    .reduce((sum, t) => sum + t.amount, 0);

  const currentBalance = totalIncoming - totalOutgoing;
  
  // Percent savings calculated
  const savingsRate = totalIncoming > 0 ? ((totalIncoming - totalOutgoing) / totalIncoming) * 100 : 0;

  return (
    <div className="flex h-screen bg-slate-50 text-slate-800 overflow-hidden font-sans">
      
      {/* GLOBAL TOAST NOTIFICATION */}
      <AnimatePresence>
        {alertMessage && (
          <motion.div
            initial={{ opacity: 0, y: -50, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.9 }}
            className="fixed top-5 left-1/2 -translate-x-1/2 z-50 flex items-center gap-2.5 px-4 py-3 rounded-xl shadow-xl border bg-white border-slate-100 max-w-sm w-full"
          >
            <div className={`p-1 rounded-full ${
              alertMessage.type === 'error' ? 'bg-rose-100 text-rose-600' : 'bg-emerald-100 text-emerald-600'
            }`}>
              {alertMessage.type === 'error' ? <AlertCircle size={16} /> : <CheckCircle2 size={16} />}
            </div>
            <p className="text-xs font-semibold text-slate-700">{alertMessage.text}</p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* DASHBOARD SIDEBAR (Professional Dark Slate) */}
      <aside className={`w-64 bg-slate-900 text-white flex flex-col shrink-0 z-40 transition-transform duration-300 md:translate-x-0 absolute md:static top-0 bottom-0 left-0 ${
        isMobileSidebarOpen ? 'translate-x-0' : '-translate-x-full'
      }`}>
        {/* Brand Header */}
        <div className="p-6 flex items-center justify-between border-b border-slate-800 shrink-0">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 bg-emerald-500 rounded-lg flex items-center justify-center font-bold text-white shadow-md shadow-emerald-500/20">
              <Coins size={18} />
            </div>
            <div>
              <span className="text-lg font-black tracking-widest text-[#10b981]">ORGANIZA</span>
              <span className="text-[10px] block opacity-40 font-mono tracking-wider">CONTROLE PESSOAL</span>
            </div>
          </div>
          <button 
            className="text-slate-400 hover:text-white md:hidden"
            onClick={() => setIsMobileSidebarOpen(false)}
          >
            <CloseIcon size={18} />
          </button>
        </div>

        {/* Sidebar Nav */}
        <nav className="flex-1 px-4 py-6 space-y-1 overflow-y-auto">
          <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500 px-3 mb-2">
            Navegação Principal
          </div>

          <button
            onClick={() => { setCurrentTab('overview'); setIsMobileSidebarOpen(false); }}
            className={`w-full flex items-center space-x-3 p-3 rounded-xl transition-all cursor-pointer font-medium text-sm ${
              currentTab === 'overview'
                ? 'bg-emerald-500/10 text-emerald-400 border-l-4 border-emerald-500'
                : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200'
            }`}
          >
            <LayoutDashboard size={16} />
            <span>Visão Geral</span>
          </button>

          <button
            onClick={() => { setCurrentTab('transactions'); setIsMobileSidebarOpen(false); }}
            className={`w-full flex items-center space-x-3 p-3 rounded-xl transition-all cursor-pointer font-medium text-sm ${
              currentTab === 'transactions'
                ? 'bg-emerald-500/10 text-emerald-400 border-l-4 border-emerald-500'
                : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200'
            }`}
          >
            <Receipt size={16} />
            <span>Histórico Mensal</span>
          </button>

          <button
            onClick={() => { setCurrentTab('budgets'); setIsMobileSidebarOpen(false); }}
            className={`w-full flex items-center space-x-3 p-3 rounded-xl transition-all cursor-pointer font-medium text-sm ${
              currentTab === 'budgets'
                ? 'bg-emerald-500/10 text-emerald-400 border-l-4 border-emerald-500'
                : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200'
            }`}
          >
            <Target size={16} />
            <span>Limites e Metas</span>
          </button>

          {/* Backup Action Options inside Sidebar Header/Middle */}
          <div className="pt-6 border-t border-slate-800/80 mt-6 space-y-2.5">
            <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500 px-3">
              Dados & Exportação
            </div>

            <label className="flex items-center space-x-3 p-2.5 rounded-lg text-slate-400 hover:text-slate-200 text-xs cursor-pointer hover:bg-slate-800 transition-all">
              <FileUp size={14} className="text-slate-500" />
              <span>Importar JSON</span>
              <input type="file" accept=".json" onChange={handleImportData} className="hidden" />
            </label>

            <button
              onClick={handleExportData}
              className="w-full flex items-center space-x-3 p-2.5 rounded-lg text-slate-400 hover:text-slate-200 text-xs text-left hover:bg-slate-800 transition-all cursor-pointer"
            >
              <FileDown size={14} className="text-slate-500" />
              <span>Exportar Backup</span>
            </button>

            <button
              onClick={handleExportExcel}
              className="w-full flex items-center space-x-3 p-2.5 rounded-lg text-emerald-400 hover:text-emerald-300 hover:bg-emerald-500/10 text-xs text-left transition-all cursor-pointer font-semibold border border-emerald-500/20"
            >
              <FileSpreadsheet size={14} className="text-emerald-400 animate-pulse" />
              <span>Gerar Relatório Excel</span>
            </button>

            <button
              onClick={handleResetData}
              className="w-full flex items-center space-x-3 p-2.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-500/5 text-xs text-left transition-all cursor-pointer"
            >
              <RotateCcw size={14} className="text-slate-500 hover:text-rose-400" />
              <span>Reiniciar Padrões</span>
            </button>
          </div>
        </nav>

        {/* Sidebar Footer Indicator showing active month status */}
        <div className="p-4 border-t border-slate-800 shrink-0">
          <div className="bg-slate-800/60 rounded-xl p-3.5 border border-slate-800">
            <span className="text-[10px] text-slate-500 block mb-1">Saldo Atual ({getMonthYearLabel(selectedMonth + '-01')})</span>
            <span className={`text-base font-extrabold ${currentBalance >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
              {formatCurrency(currentBalance)}
            </span>
          </div>
        </div>
      </aside>

      {/* VIEWPORT AREA */}
      <div className="flex-1 flex flex-col overflow-hidden">
        
        {/* UPPER BANNER HEADER (Standard Professional Polish layout) */}
        <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-6 sm:px-8 shrink-0 shadow-xs z-30">
          <div className="flex items-center space-x-3">
            <button
              onClick={() => setIsMobileSidebarOpen(true)}
              className="p-1.5 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 md:hidden cursor-pointer"
            >
              <Menu size={18} />
            </button>
            <h1 className="text-lg font-bold text-slate-800 flex items-center gap-2">
              Painel Financeiro
              <span className="hidden md:inline text-slate-400 text-sm font-normal">— {getMonthYearLabel(selectedMonth + '-01')}</span>
            </h1>
          </div>

          {/* Month Navigator inline inside the upper header */}
          <div className="flex items-center space-x-2">
            <div className="flex items-center bg-slate-50 border border-slate-200 rounded-lg p-0.5">
              <button
                onClick={handlePrevMonth}
                className="p-1.5 hover:bg-white rounded text-slate-600 transition-colors cursor-pointer"
                title="Mês Anterior"
              >
                <ChevronLeft size={14} />
              </button>

              <select
                value={selectedMonth}
                onChange={(e) => setSelectedMonth(e.target.value)}
                className="px-2 py-1 text-xs font-semibold bg-transparent text-slate-700 outline-hidden border-none cursor-pointer"
              >
                {getAvailableMonths().map((m) => (
                  <option key={m} value={m}>
                    {getMonthYearLabel(m + '-01').replace(' de ', '/')}
                  </option>
                ))}
              </select>

              <button
                onClick={handleNextMonth}
                className="p-1.5 hover:bg-white rounded text-slate-600 transition-colors cursor-pointer"
                title="Próximo Mês"
              >
                <ChevronRight size={14} />
              </button>
            </div>
          </div>
        </header>

        {/* CONTAINER CONTENT: Scrollable Area */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 space-y-6 bg-slate-50/70">
          
          {/* TOP SUMMARY STAT CARDS */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 shrink-0">
            {/* Receitas */}
            <div className="bg-white p-5 rounded-xl border border-slate-200/80 shadow-xs flex flex-col justify-between relative overflow-hidden">
              <div className="absolute top-0 right-0 p-3 text-emerald-500 opacity-15">
                <ArrowUpRight size={44} />
              </div>
              <div>
                <div className="flex justify-between items-start mb-2">
                  <span className="text-slate-400 text-xs font-semibold uppercase tracking-wider">Entrada Receitas</span>
                  <span className="text-emerald-600 text-[10px] font-extrabold bg-emerald-50 px-1.5 py-0.5 rounded-sm">Mensal</span>
                </div>
                <p className="text-2xl font-bold text-slate-800">{formatCurrency(totalIncoming)}</p>
              </div>
              <div className="mt-4 h-1 w-full bg-slate-100 rounded-full overflow-hidden">
                <div className="h-full bg-emerald-500 w-full rounded-full" />
              </div>
            </div>

            {/* Saídas */}
            <div className="bg-white p-5 rounded-xl border border-slate-200/80 shadow-xs flex flex-col justify-between relative overflow-hidden">
              <div className="absolute top-0 right-0 p-3 text-rose-500 opacity-15">
                <ArrowDownRight size={44} />
              </div>
              <div>
                <div className="flex justify-between items-start mb-2">
                  <span className="text-slate-400 text-xs font-semibold uppercase tracking-wider">Saída Despesas</span>
                  <span className="text-rose-600 text-[10px] font-extrabold bg-rose-50 px-1.5 py-0.5 rounded-sm">Mensal</span>
                </div>
                <p className="text-2xl font-bold text-slate-800">{formatCurrency(totalOutgoing)}</p>
              </div>
              <div className="mt-4 h-1 w-full bg-slate-100 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-rose-500 rounded-full transition-all duration-300" 
                  style={{ width: `${totalIncoming > 0 ? Math.min((totalOutgoing / totalIncoming) * 100, 100) : 0}%` }}
                />
              </div>
            </div>

            {/* Economia */}
            <div className="bg-white p-5 rounded-xl border border-slate-200/80 shadow-xs flex flex-col justify-between relative overflow-hidden">
              <div className="absolute top-0 right-0 p-3 text-teal-500 opacity-15">
                <TrendingUp size={44} />
              </div>
              <div>
                <div className="flex justify-between items-start mb-2">
                  <span className="text-slate-400 text-xs font-semibold uppercase tracking-wider">Taxa de Poupança</span>
                  <span className={`text-[10px] font-extrabold px-1.5 py-0.5 rounded-sm ${
                    savingsRate >= 20 ? 'bg-indigo-50 text-indigo-600' : 'bg-amber-50 text-amber-600'
                  }`}>
                    {savingsRate > 0 ? `Meta: +20%` : `Verificar`}
                  </span>
                </div>
                <p className="text-2xl font-bold text-slate-800">
                  {savingsRate > 0 ? `${savingsRate.toFixed(0)}%` : '0%'}
                </p>
              </div>
              <div className="mt-4 h-1 w-full bg-slate-100 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-indigo-500 rounded-full transition-all duration-300" 
                  style={{ width: `${Math.min(Math.max(savingsRate, 0), 100)}%` }}
                />
              </div>
            </div>
          </div>

          {/* TAB CONTENTS */}
          <AnimatePresence mode="wait">
            {currentTab === 'overview' && (
              <motion.div
                key="overview"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.25 }}
                className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start"
              >
                {/* Form & Budget limits */}
                <div className="lg:col-span-4 space-y-6">
                  <TransactionForm
                    onSave={handleSaveTransaction}
                    editingTransaction={editingTransaction}
                    onCancelEdit={() => setEditingTransaction(null)}
                  />
                  
                  <BudgetTracker
                    budgets={budgets}
                    transactions={transactions}
                    selectedMonth={selectedMonth}
                    onUpdateBudget={handleUpdateBudget}
                  />
                </div>

                {/* Relatórios, estatísticas diárias e insights */}
                <div className="lg:col-span-8 space-y-6">
                  <MonthlyCharts
                    transactions={transactions}
                    selectedMonth={selectedMonth}
                  />

                  {/* Dynamic brief review of transactions */}
                  <TransactionList
                    transactions={transactions}
                    selectedMonth={selectedMonth}
                    onDeleteTransaction={handleDeleteTransaction}
                    onEditTransaction={handleEditTransaction}
                  />
                </div>
              </motion.div>
            )}

            {currentTab === 'transactions' && (
              <motion.div
                key="transactions"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.25 }}
                className="space-y-6"
              >
                <TransactionList
                  transactions={transactions}
                  selectedMonth={selectedMonth}
                  onDeleteTransaction={handleDeleteTransaction}
                  onEditTransaction={handleEditTransaction}
                />
              </motion.div>
            )}

            {currentTab === 'budgets' && (
              <motion.div
                key="budgets"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.25 }}
                className="grid grid-cols-1 lg:grid-cols-3 gap-6"
              >
                <div className="lg:col-span-2">
                  <BudgetTracker
                    budgets={budgets}
                    transactions={transactions}
                    selectedMonth={selectedMonth}
                    onUpdateBudget={handleUpdateBudget}
                  />
                </div>
                <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-xs h-fit space-y-4">
                  <h4 className="font-semibold text-slate-800 flex items-center gap-2">
                    <Info size={16} className="text-slate-400" />
                    Como funciona o Orçamento?
                  </h4>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    Definir limites de gastos por categoria ajuda você a manter o controle do seu fluxo financeiro mensal. 
                    Sempre que uma nova despesa é adicionada, a barra de progresso avança em direção ao limite definido.
                  </p>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    Você começará a ver alertas em amarelo ao atingir mais de 85% do valor delimitado, e em vermelho se ultrapassar a quantia definida.
                  </p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
