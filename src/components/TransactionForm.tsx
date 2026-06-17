import React, { useState, useEffect } from 'react';
import { Transaction, Category, TransactionType } from '../types';
import { DEFAULT_CATEGORIES } from '../utils/finance';
import { PlusCircle, Check, X, Calendar, PenTool } from 'lucide-react';
import CategoryIcon from './CategoryIcon';

interface TransactionFormProps {
  onSave: (transaction: Omit<Transaction, 'id'> & { id?: string }) => void;
  editingTransaction: Transaction | null;
  onCancelEdit: () => void;
}

export default function TransactionForm({ onSave, editingTransaction, onCancelEdit }: TransactionFormProps) {
  const [type, setType] = useState<TransactionType>('outgoing');
  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState<string>('');
  const [date, setDate] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [notes, setNotes] = useState('');
  const [status, setStatus] = useState<'pago' | 'pendente'>('pago');
  const [indispensable, setIndispensable] = useState<boolean>(false);

  // Sync with editing transaction
  useEffect(() => {
    if (editingTransaction) {
      setType(editingTransaction.type);
      setDescription(editingTransaction.description);
      setAmount(editingTransaction.amount.toString());
      setDate(editingTransaction.date);
      setCategoryId(editingTransaction.categoryId);
      setNotes(editingTransaction.notes || '');
      setStatus(editingTransaction.status || 'pago');
      setIndispensable(editingTransaction.indispensable || false);
    } else {
      // Default to today in Brazilian format context
      const today = new Date();
      const year = today.getFullYear();
      const month = String(today.getMonth() + 1).padStart(2, '0');
      const day = String(today.getDate()).padStart(2, '0');
      
      setType('outgoing');
      setDescription('');
      setAmount('');
      setDate(`${year}-${month}-${day}`);
      setNotes('');
      setStatus('pago');
      setIndispensable(false);
      
      // Auto-select first category of selected type
      const defaultCat = DEFAULT_CATEGORIES.find(c => c.type === 'outgoing');
      setCategoryId(defaultCat ? defaultCat.id : '');
    }
  }, [editingTransaction]);

  // Adjust category when type changes
  const handleTypeChange = (newType: TransactionType) => {
    setType(newType);
    const firstCat = DEFAULT_CATEGORIES.find(c => c.type === newType);
    setCategoryId(firstCat ? firstCat.id : '');
  };

  const categories = DEFAULT_CATEGORIES.filter(c => c.type === type);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!description.trim() || !amount || !date || !categoryId) {
      return;
    }

    const parsedAmount = parseFloat(amount.replace(',', '.'));
    if (isNaN(parsedAmount) || parsedAmount <= 0) {
      return;
    }

    onSave({
      id: editingTransaction?.id,
      description: description.trim(),
      amount: parsedAmount,
      date,
      categoryId,
      type,
      notes: notes.trim() || undefined,
      status,
      indispensable: type === 'outgoing' ? indispensable : false
    });

    // Reset Form if not editing
    if (!editingTransaction) {
      setDescription('');
      setAmount('');
      setNotes('');
      setStatus('pago');
      setIndispensable(false);
      // Set to today again
      const today = new Date();
      setDate(`${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`);
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-xs">
      <div className="flex items-center justify-between mb-5">
        <h3 className="font-semibold text-slate-800 flex items-center gap-2">
          {editingTransaction ? (
            <>
              <PenTool size={18} className="text-amber-500" />
              Editar Lançamento
            </>
          ) : (
            <>
              <PlusCircle size={18} className="text-emerald-500" />
              Registrar Lançamento
            </>
          )}
        </h3>
        {editingTransaction && (
          <button
            onClick={onCancelEdit}
            className="text-xs text-slate-400 hover:text-slate-600 flex items-center gap-1 transition-colors"
          >
            <X size={14} />
            Cancelar
          </button>
        )}
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Toggle Type */}
        <div className="grid grid-cols-2 gap-2 p-1 bg-slate-50 rounded-xl">
          <button
            type="button"
            onClick={() => handleTypeChange('outgoing')}
            className={`py-2 px-3 text-sm font-medium rounded-lg transition-all ${
              type === 'outgoing'
                ? 'bg-rose-500 text-white shadow-xs'
                : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            Saída (Despesa)
          </button>
          <button
            type="button"
            onClick={() => handleTypeChange('incoming')}
            className={`py-2 px-3 text-sm font-medium rounded-lg transition-all ${
              type === 'incoming'
                ? 'bg-emerald-500 text-white shadow-xs'
                : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            Entrada (Receita)
          </button>
        </div>

        {/* Amount Description */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-medium text-slate-500 mb-1">
              Valor (R$)
            </label>
            <div className="relative">
              <span className="absolute left-3 top-2.5 text-xs font-semibold text-slate-400">R$</span>
              <input
                type="text"
                placeholder="0,00"
                value={amount}
                onChange={(e) => {
                  // Allow only numbers, comma, dot
                  const val = e.target.value.replace(/[^0-9.,]/g, '');
                  setAmount(val);
                }}
                required
                className="w-full pl-9 pr-3 py-2 text-sm bg-slate-50 border border-slate-100 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-slate-200 transition-all font-semibold text-slate-800"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-500 mb-1">
              Data
            </label>
            <div className="relative">
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                required
                className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-100 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-slate-200 transition-all text-slate-800"
              />
            </div>
          </div>
        </div>

        {/* Description Field */}
        <div>
          <label className="block text-xs font-medium text-slate-500 mb-1">
            Descrição
          </label>
          <input
            type="text"
            placeholder="Ex: Supermercado, Salário freelance"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            required
            maxLength={50}
            className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-100 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-slate-200 transition-all text-slate-800"
          />
        </div>

        {/* Category Picker */}
        <div>
          <label className="block text-xs font-medium text-slate-500 mb-1.5">
            Categoria
          </label>
          <div className="grid grid-cols-3 gap-2 max-h-36 overflow-y-auto pr-1">
            {categories.map((cat) => {
              const isSelected = categoryId === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setCategoryId(cat.id)}
                  style={{
                    backgroundColor: isSelected ? `${cat.color}15` : '',
                    borderColor: isSelected ? cat.color : '',
                  }}
                  className={`flex flex-col items-center justify-center p-2 rounded-xl border text-center transition-all cursor-pointer ${
                    isSelected
                      ? 'border-2 text-slate-800'
                      : 'border-slate-100 hover:border-slate-300 text-slate-600 bg-slate-50/50'
                  }`}
                >
                  <span
                    className="p-1 rounded-lg text-white mb-1"
                    style={{ backgroundColor: cat.color }}
                  >
                    <CategoryIcon name={cat.icon} size={14} />
                  </span>
                  <span className="text-[10px] font-medium leading-tight truncate w-full max-w-full">
                    {cat.name}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Situation / Status & Indispensável Flags */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 pt-1">
          <div>
            <label className="block text-xs font-medium text-slate-500 mb-1">
              Situação / Status
            </label>
            <div className="flex bg-slate-50 p-1 rounded-xl border border-slate-100 gap-1">
              <button
                type="button"
                onClick={() => setStatus('pago')}
                className={`flex-1 py-1 px-2 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                  status === 'pago'
                    ? type === 'incoming'
                      ? 'bg-emerald-500 text-white'
                      : 'bg-emerald-600 text-white'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                {type === 'incoming' ? 'Recebido' : 'Pago'}
              </button>
              <button
                type="button"
                onClick={() => setStatus('pendente')}
                className={`flex-1 py-1 px-2 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                  status === 'pendente'
                    ? 'bg-amber-500 text-white'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                Pendente
              </button>
            </div>
          </div>

          {type === 'outgoing' && (
            <div className="flex flex-col justify-end">
              <label className="flex items-center gap-2 p-2 rounded-xl bg-rose-50/40 border border-rose-100/40 cursor-pointer select-none hover:bg-rose-50 transition-all">
                <input
                  type="checkbox"
                  checked={indispensable}
                  onChange={(e) => setIndispensable(e.target.checked)}
                  className="rounded border-slate-300 text-rose-600 focus:ring-rose-500 h-4 w-4 cursor-pointer"
                />
                <div className="leading-tight">
                  <span className="text-xs font-bold text-rose-700 block">Indispensável / Essencial</span>
                  <span className="text-[9px] text-rose-500/80">Ex: Aluguel, Energia, Saúde</span>
                </div>
              </label>
            </div>
          )}
        </div>

        {/* Optional Notes */}
        <div>
          <label className="block text-xs font-medium text-slate-500 mb-1">
            Observações (Opcional)
          </label>
          <textarea
            rows={2}
            placeholder="Alguma nota importante sobre esta transação..."
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            className="w-full px-3 py-1.5 text-sm bg-slate-50 border border-slate-100 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-slate-200 transition-all text-slate-800 resize-none"
          />
        </div>

        {/* Submit */}
        <button
          type="submit"
          className={`w-full py-2.5 px-4 rounded-xl text-white font-medium text-sm transition-all focus:outline-hidden flex items-center justify-center gap-2 cursor-pointer ${
            type === 'incoming'
              ? 'bg-emerald-600 hover:bg-emerald-700 shadow-emerald-100 shadow-lg'
              : 'bg-rose-600 hover:bg-rose-700 shadow-rose-100 shadow-lg'
          }`}
        >
          {editingTransaction ? (
            <>
              <Check size={16} />
              Confirmar Edição
            </>
          ) : (
            <>
              <PlusCircle size={16} />
              Cadastrar Lançamento
            </>
          )}
        </button>
      </form>
    </div>
  );
}
