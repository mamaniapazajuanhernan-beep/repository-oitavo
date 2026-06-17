import React, { useState } from 'react';
import { Budget, Category, Transaction } from '../types';
import { DEFAULT_CATEGORIES, formatCurrency } from '../utils/finance';
import { Settings2, Plus, Edit2, Check, X, ShieldAlert } from 'lucide-react';
import CategoryIcon from './CategoryIcon';

interface BudgetTrackerProps {
  budgets: Budget[];
  transactions: Transaction[];
  selectedMonth: string; // 'YYYY-MM'
  onUpdateBudget: (categoryId: string, amount: number) => void;
}

export default function BudgetTracker({
  budgets,
  transactions,
  selectedMonth,
  onUpdateBudget
}: BudgetTrackerProps) {
  const [editingCategoryId, setEditingCategoryId] = useState<string | null>(null);
  const [editValue, setEditValue] = useState<string>('');

  // Outgoing categories
  const outgoingCategories = DEFAULT_CATEGORIES.filter(c => c.type === 'outgoing');

  // Filter transactions for this month
  const monthTransactions = transactions.filter(t => t.date.startsWith(selectedMonth) && t.type === 'outgoing');

  // Calculate spent per category
  const spentByCategory = outgoingCategories.reduce((acc, cat) => {
    const total = monthTransactions
      .filter(t => t.categoryId === cat.id)
      .reduce((sum, t) => sum + t.amount, 0);
    acc[cat.id] = total;
    return acc;
  }, {} as Record<string, number>);

  const handleStartEdit = (categoryId: string, currentAmount: number) => {
    setEditingCategoryId(categoryId);
    setEditValue(currentAmount.toString());
  };

  const handleSaveBudget = (categoryId: string) => {
    const parsed = parseFloat(editValue);
    if (!isNaN(parsed) && parsed >= 0) {
      onUpdateBudget(categoryId, parsed);
    }
    setEditingCategoryId(null);
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-xs">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="font-semibold text-slate-800 flex items-center gap-2">
            <Settings2 size={16} className="text-slate-500" />
            Limites Mensais (Orçamento)
          </h3>
          <p className="text-xs text-slate-400 mt-0.5">
            Defina limites para suas saídas por categoria
          </p>
        </div>
      </div>

      <div className="space-y-4">
        {outgoingCategories.map(cat => {
          // Find budget or default to 0
          const budget = budgets.find(b => b.categoryId === cat.id);
          const limitAmount = budget ? budget.amount : 0;
          const spentAmount = spentByCategory[cat.id] || 0;
          const percentage = limitAmount > 0 ? (spentAmount / limitAmount) * 100 : 0;
          const isOverBudget = spentAmount > limitAmount && limitAmount > 0;
          const isEditing = editingCategoryId === cat.id;

          return (
            <div key={cat.id} className="p-3 bg-slate-50/50 rounded-xl border border-slate-100/50 hover:border-slate-200/60 transition-all">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2.5">
                  <div
                    className="p-1.5 rounded-lg text-white"
                    style={{ backgroundColor: cat.color }}
                  >
                    <CategoryIcon name={cat.icon} size={14} />
                  </div>
                  <div>
                    <span className="text-sm font-medium text-slate-700">{cat.name}</span>
                    {limitAmount > 0 && (
                      <span className="text-[10px] ml-2 text-slate-400">
                        {percentage.toFixed(0)}% consumido
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-1.5 text-right">
                  {isEditing ? (
                    <div className="flex items-center gap-1">
                      <span className="text-xs text-slate-400 font-semibold">R$</span>
                      <input
                        type="number"
                        className="w-16 px-1.5 py-0.5 text-xs bg-white border border-slate-200 rounded-md focus:outline-hidden focus:ring-1 focus:ring-slate-300 font-semibold text-slate-700"
                        value={editValue}
                        onChange={(e) => setEditValue(e.target.value)}
                        autoFocus
                      />
                      <button
                        onClick={() => handleSaveBudget(cat.id)}
                        className="p-1 bg-emerald-100 rounded text-emerald-700 hover:bg-emerald-200 cursor-pointer"
                      >
                        <Check size={12} />
                      </button>
                      <button
                        onClick={() => setEditingCategoryId(null)}
                        className="p-1 bg-rose-100 rounded text-rose-700 hover:bg-rose-200 cursor-pointer"
                      >
                        <X size={12} />
                      </button>
                    </div>
                  ) : (
                    <div className="flex items-center gap-1.5 group">
                      <div className="text-xs font-semibold text-slate-700">
                        {limitAmount > 0 ? (
                          <>
                            <span className="text-slate-400 font-normal">Limite:</span> {formatCurrency(limitAmount)}
                          </>
                        ) : (
                          <span className="text-slate-400 text-[11px] font-normal italic">Sem limite</span>
                        )}
                      </div>
                      <button
                        onClick={() => handleStartEdit(cat.id, limitAmount)}
                        className="p-1 text-slate-300 hover:text-slate-500 rounded hover:bg-slate-100 cursor-pointer transition-colors"
                        title="Definir limite"
                      >
                        <Edit2 size={11} />
                      </button>
                    </div>
                  )}
                </div>
              </div>

              {/* Progress and status indicators */}
              <div className="space-y-1">
                {/* Spent detail */}
                <div className="flex justify-between text-[11px] text-slate-500 font-medium">
                  <span>Gasto: {formatCurrency(spentAmount)}</span>
                  {limitAmount > 0 && (
                    <span className={isOverBudget ? 'text-red-500 font-semibold flex items-center gap-0.5' : 'text-slate-400'}>
                      {isOverBudget ? (
                        <>
                          <ShieldAlert size={10} />
                          Excedeu {formatCurrency(spentAmount - limitAmount)}
                        </>
                      ) : (
                        `Disponível: ${formatCurrency(limitAmount - spentAmount)}`
                      )}
                    </span>
                  )}
                </div>

                {/* Progress bar */}
                {limitAmount > 0 ? (
                  <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${
                        isOverBudget
                          ? 'bg-red-500'
                          : percentage > 85
                          ? 'bg-amber-500'
                          : 'bg-emerald-500'
                      }`}
                      style={{ width: `${Math.min(percentage, 100)}%` }}
                    />
                  </div>
                ) : (
                  <div className="w-full h-1 bg-slate-100/50 rounded-full" />
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
