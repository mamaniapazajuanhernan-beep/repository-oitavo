export type TransactionType = 'incoming' | 'outgoing';

export interface Category {
  id: string;
  name: string;
  icon: string;
  color: string; // Tailwind color class or hex, e.g. '#22c55e'
  type: TransactionType;
}

export interface Transaction {
  id: string;
  description: string;
  amount: number;
  date: string; // 'YYYY-MM-DD'
  categoryId: string;
  type: TransactionType;
  notes?: string;
  status?: 'pago' | 'pendente'; // paid vs pending status
  indispensable?: boolean; // indispensable/important payment
}

export interface Budget {
  id: string;
  categoryId: string;
  amount: number;
}
