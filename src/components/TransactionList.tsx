import React, { useState } from 'react';
import { Transaction, Category } from '../types';
import { DEFAULT_CATEGORIES, formatCurrency } from '../utils/finance';
import { Search, Filter, Calendar, Trash2, Edit2, ChevronDown, RefreshCw, X, ArrowUpDown, Tag } from 'lucide-react';
import CategoryIcon from './CategoryIcon';

interface TransactionListProps {
  transactions: Transaction[];
  selectedMonth: string; // 'YYYY-MM'
  onDeleteTransaction: (id: string) => void;
  onEditTransaction: (transaction: Transaction) => void;
}

type SortOption = 'date-desc' | 'date-asc' | 'amount-desc' | 'amount-asc';

export default function TransactionList({
  transactions,
  selectedMonth,
  onDeleteTransaction,
  onEditTransaction
}: TransactionListProps) {
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState<'all' | 'incoming' | 'outgoing'>('all');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [sortBy, setSortBy] = useState<SortOption>('date-desc');

  // Filter transactions for the selected month FIRST
  const monthTransactions = transactions.filter(t => t.date.startsWith(selectedMonth));

  // Apply Search, Type, and Category Filters
  const filteredTransactions = monthTransactions.filter((t) => {
    const matchesSearch =
      t.description.toLowerCase().includes(search.toLowerCase()) ||
      (t.notes || '').toLowerCase().includes(search.toLowerCase());

    const matchesType = typeFilter === 'all' || t.type === typeFilter;

    const matchesCategory = categoryFilter === 'all' || t.categoryId === categoryFilter;

    return matchesSearch && matchesType && matchesCategory;
  });

  // Apply Sorting
  const sortedTransactions = [...filteredTransactions].sort((a, b) => {
    if (sortBy === 'date-desc') {
      return new Date(b.date).getTime() - new Date(a.date).getTime();
    } else if (sortBy === 'date-asc') {
      return new Date(a.date).getTime() - new Date(b.date).getTime();
    } else if (sortBy === 'amount-desc') {
      return b.amount - a.amount;
    } else if (sortBy === 'amount-asc') {
      return a.amount - b.amount;
    }
    return 0;
  });

  // Calculate totals of filtered subset
  const filteredIncoming = filteredTransactions
    .filter(t => t.type === 'incoming')
    .reduce((sum, t) => sum + t.amount, 0);

  const filteredOutgoing = filteredTransactions
    .filter(t => t.type === 'outgoing')
    .reduce((sum, t) => sum + t.amount, 0);

  const handleClearFilters = () => {
    setSearch('');
    setTypeFilter('all');
    setCategoryFilter('all');
    setSortBy('date-desc');
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-xs">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h3 className="font-semibold text-slate-800">Histórico de Lançamentos</h3>
          <p className="text-xs text-slate-400 mt-0.5">
            Visualize e faça buscas rápidas nos lançamentos deste mês
          </p>
        </div>

        {/* In out indicators of selected filters */}
        <div className="flex items-center gap-4 text-xs font-semibold text-slate-500">
          <span className="text-emerald-600 bg-emerald-50 px-2 py-1 rounded-lg">
            Entradas: {formatCurrency(filteredIncoming)}
          </span>
          <span className="text-rose-600 bg-rose-50 px-2 py-1 rounded-lg">
            Saídas: {formatCurrency(filteredOutgoing)}
          </span>
        </div>
      </div>

      {/* FILTER PANEL */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 mb-6 bg-slate-50/50 p-4 rounded-xl border border-slate-100/50">
        {/* Search */}
        <div className="relative">
          <Search size={16} className="absolute left-3 top-2.5 text-slate-400" />
          <input
            type="text"
            placeholder="Buscar por descrição..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-3 py-1.5 text-xs bg-white border border-slate-200 rounded-lg focus:outline-hidden focus:ring-1 focus:ring-slate-300 text-slate-700"
          />
        </div>

        {/* Type selector */}
        <div className="relative">
          <Filter size={14} className="absolute left-3 top-2.5 text-slate-400" />
          <select
            value={typeFilter}
            onChange={(e) => {
              setTypeFilter(e.target.value as any);
              setCategoryFilter('all'); // Reset Category as categories change based on type
            }}
            className="w-full pl-8 pr-3 py-1.5 text-xs bg-white border border-slate-200 rounded-lg focus:outline-hidden focus:ring-1 focus:ring-slate-300 text-slate-700 appearance-none cursor-pointer"
          >
            <option value="all">Tipos: Todos</option>
            <option value="incoming">Somente Entradas</option>
            <option value="outgoing">Somente Saídas</option>
          </select>
          <ChevronDown size={12} className="absolute right-3 top-3 text-slate-400 pointer-events-none" />
        </div>

        {/* Category selector */}
        <div className="relative">
          <Tag size={13} className="absolute left-3 top-2.5 text-slate-400" />
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="w-full pl-8 pr-3 py-1.5 text-xs bg-white border border-slate-200 rounded-lg focus:outline-hidden focus:ring-1 focus:ring-slate-300 text-slate-700 appearance-none cursor-pointer"
          >
            <option value="all">Categorias: Todas</option>
            {DEFAULT_CATEGORIES.filter(cat => typeFilter === 'all' || cat.type === typeFilter).map(cat => (
              <option key={cat.id} value={cat.id}>{cat.name}</option>
            ))}
          </select>
          <ChevronDown size={12} className="absolute right-3 top-3 text-slate-400 pointer-events-none" />
        </div>

        {/* Sort selector */}
        <div className="relative">
          <ArrowUpDown size={13} className="absolute left-3 top-2.5 text-slate-400" />
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as SortOption)}
            className="w-full pl-8 pr-3 py-1.5 text-xs bg-white border border-slate-200 rounded-lg focus:outline-hidden focus:ring-1 focus:ring-slate-300 text-slate-700 appearance-none cursor-pointer"
          >
            <option value="date-desc">Data (Mais recentes)</option>
            <option value="date-asc">Data (Mais antigos)</option>
            <option value="amount-desc">Valor (Maior primeiro)</option>
            <option value="amount-asc">Valor (Menor primeiro)</option>
          </select>
          <ChevronDown size={12} className="absolute right-3 top-3 text-slate-400 pointer-events-none" />
        </div>
      </div>

      {/* FILTER STATUS RESET BAR */}
      {(search || typeFilter !== 'all' || categoryFilter !== 'all' || sortBy !== 'date-desc') && (
        <div className="flex items-center justify-between mb-4 bg-indigo-50/50 px-3 py-2 rounded-lg border border-indigo-100/50">
          <span className="text-[11px] font-medium text-slate-600">
            Filtros ativos encontraram <strong>{sortedTransactions.length}</strong> de {monthTransactions.length} lançamentos.
          </span>
          <button
            onClick={handleClearFilters}
            className="text-[11px] font-semibold text-indigo-600 hover:text-indigo-800 flex items-center gap-1 transition-colors cursor-pointer"
          >
            <RefreshCw size={11} />
            Limpar filtros
          </button>
        </div>
      )}

      {/* TRANSACTION ITEMS */}
      <div className="space-y-2.5 max-h-[460px] overflow-y-auto pr-1">
        {sortedTransactions.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 text-center bg-slate-50/20 rounded-xl border border-dashed border-slate-200">
            <span className="p-2.5 bg-slate-100 rounded-full text-slate-400 mb-2">
              <Calendar size={20} />
            </span>
            <h4 className="text-xs font-semibold text-slate-700">Nenhum lançamento encontrado</h4>
            <p className="text-[11px] text-slate-400 max-w-[240px] mt-1">
              {monthTransactions.length === 0 
                ? 'Comece adicionando seu primeiro lançamento do mês no formulário ao lado!' 
                : 'Experimente limpar ou reajustar seus filtros de pesquisa.'}
            </p>
          </div>
        ) : (
          sortedTransactions.map((t) => {
            const category = DEFAULT_CATEGORIES.find(c => c.id === t.categoryId) || {
              name: 'Outros',
              icon: 'HelpCircle',
              color: '#94a3b8'
            };

            const formattedDate = new Date(t.date + 'T00:00:00').toLocaleDateString('pt-BR', {
              day: '2-digit',
              month: '2-digit'
            });

            return (
              <div
                key={t.id}
                className="group flex items-center justify-between p-3.5 bg-white border border-slate-100 hover:border-slate-200 hover:shadow-xs rounded-xl transition-all"
              >
                <div className="flex items-center gap-3">
                  {/* Category icon */}
                  <div
                    className="p-2 rounded-xl text-white flex-shrink-0"
                    style={{ backgroundColor: category.color }}
                  >
                    <CategoryIcon name={category.icon} size={15} />
                  </div>

                  {/* Title and date */}
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h4 className="text-sm font-semibold text-slate-700 leading-tight">
                        {t.description}
                      </h4>
                      {t.indispensable && (
                        <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-md bg-red-100 text-red-700 border border-red-200 uppercase tracking-wide flex items-center gap-0.5">
                          ★ Indispensável (Essencial)
                        </span>
                      )}
                      {t.status === 'pendente' ? (
                        <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-md bg-amber-50 text-amber-700 border border-amber-200">
                          Pendente
                        </span>
                      ) : (
                        <span className="text-[10px] font-medium px-2 py-0.5 rounded-md bg-slate-100 text-slate-600">
                          {t.type === 'incoming' ? 'Recebido' : 'Pago'}
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-2 mt-1.5 font-sans">
                      <span className="text-[10px] font-medium text-slate-400 flex items-center gap-0.5">
                        <Calendar size={10} />
                        {formattedDate}
                      </span>
                      <span className="w-1 h-1 bg-slate-200 rounded-full" />
                      <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider" style={{ color: category.color }}>
                        {category.name}
                      </span>
                      {t.notes && (
                        <>
                          <span className="w-1 h-1 bg-slate-200 rounded-full" />
                          <span className="text-[10px] text-slate-400 italic truncate max-w-40 sm:max-w-60" title={t.notes}>
                            "{t.notes}"
                          </span>
                        </>
                      )}
                    </div>
                  </div>
                </div>

                {/* Amount and edit/delete actions */}
                <div className="flex items-center gap-3.5">
                  <span className={`text-sm font-bold ${
                    t.type === 'incoming' ? 'text-emerald-600 bg-emerald-50 px-2.5 py-1 rounded-lg border border-emerald-100' : 'text-red-600 bg-red-50/70 px-2.5 py-1 rounded-lg border border-red-100'
                  }`}>
                    {t.type === 'incoming' ? '+' : '-'} {formatCurrency(t.amount)}
                  </span>
                  
                  <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button
                      onClick={() => onEditTransaction(t)}
                      className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-50 cursor-pointer"
                      title="Editar"
                    >
                      <Edit2 size={13} />
                    </button>
                    <button
                      onClick={() => onDeleteTransaction(t.id)}
                      className="p-1.5 text-slate-400 hover:text-red-600 rounded-lg hover:bg-red-50 cursor-pointer"
                      title="Excluir"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
