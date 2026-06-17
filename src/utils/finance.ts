import { Category, Transaction, Budget } from '../types';

export const DEFAULT_CATEGORIES: Category[] = [
  // Incoming
  { id: 'cat-salary', name: 'Salário', icon: 'Coins', color: '#10b981', type: 'incoming' },
  { id: 'cat-investment', name: 'Investimentos', icon: 'TrendingUp', color: '#06b6d4', type: 'incoming' },
  { id: 'cat-freelance', name: 'Freelance', icon: 'Briefcase', color: '#6366f1', type: 'incoming' },
  { id: 'cat-in-other', name: 'Outras Entradas', icon: 'PlusCircle', color: '#8b5cf6', type: 'incoming' },
  
  // Outgoing
  { id: 'cat-food', name: 'Alimentação', icon: 'Utensils', color: '#f59e0b', type: 'outgoing' },
  { id: 'cat-housing', name: 'Habitação', icon: 'Home', color: '#ef4444', type: 'outgoing' },
  { id: 'cat-transport', name: 'Transporte', icon: 'Car', color: '#3b82f6', type: 'outgoing' },
  { id: 'cat-leisure', name: 'Lazer', icon: 'Compass', color: '#ec4899', type: 'outgoing' },
  { id: 'cat-health', name: 'Saúde', icon: 'HeartPulse', color: '#14b8a6', type: 'outgoing' },
  { id: 'cat-education', name: 'Educação', icon: 'BookOpen', color: '#8b5cf6', type: 'outgoing' },
  { id: 'cat-out-other', name: 'Outros Gastos', icon: 'HelpCircle', color: '#6b7280', type: 'outgoing' }
];

export const DEFAULT_BUDGETS = (categories: Category[]): Budget[] => {
  return [
    { id: 'b1', categoryId: 'cat-food', amount: 800 },
    { id: 'b2', categoryId: 'cat-leisure', amount: 400 },
    { id: 'b3', categoryId: 'cat-transport', amount: 300 },
    { id: 'b4', categoryId: 'cat-housing', amount: 1500 }
  ];
};

// Generate initial transactions based on current date
export const getInitialTransactions = (): Transaction[] => {
  const now = new Date('2026-06-17T11:04:22-07:00');
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  
  const prevMonthObj = new Date(year, now.getMonth() - 1, 15);
  const prevYear = prevMonthObj.getFullYear();
  const prevMonth = String(prevMonthObj.getMonth() + 1).padStart(2, '0');

  return [
    // Current Month (June 2026)
    {
      id: 't-1',
      description: 'Salário Mensal',
      amount: 4500.00,
      date: `${year}-${month}-01`,
      categoryId: 'cat-salary',
      type: 'incoming',
      notes: 'Trabalho principal',
      status: 'pago'
    },
    {
      id: 't-2',
      description: 'Projeto Freelance web',
      amount: 1200.00,
      date: `${year}-${month}-12`,
      categoryId: 'cat-freelance',
      type: 'incoming',
      notes: 'Desenvolvimento de Landing Page',
      status: 'pago'
    },
    {
      id: 't-3',
      description: 'Aluguel do Apartamento',
      amount: 1400.00,
      date: `${year}-${month}-05`,
      categoryId: 'cat-housing',
      type: 'outgoing',
      status: 'pendente',
      indispensable: true,
      notes: 'Despesa fixa vital'
    },
    {
      id: 't-4',
      description: 'Supermercado Mensal',
      amount: 520.45,
      date: `${year}-${month}-03`,
      categoryId: 'cat-food',
      type: 'outgoing',
      status: 'pago',
      indispensable: true
    },
    {
      id: 't-5',
      description: 'Combustível Posto Ipiranga',
      amount: 180.00,
      date: `${year}-${month}-08`,
      categoryId: 'cat-transport',
      type: 'outgoing',
      status: 'pago'
    },
    {
      id: 't-6',
      description: 'Jantar Restaurante Italiano',
      amount: 145.00,
      date: `${year}-${month}-12`,
      categoryId: 'cat-leisure',
      type: 'outgoing',
      notes: 'Niver de namoro',
      status: 'pago'
    },
    {
      id: 't-7',
      description: 'Consulta Cardiologista',
      amount: 250.00,
      date: `${year}-${month}-14`,
      categoryId: 'cat-health',
      type: 'outgoing',
      status: 'pago',
      indispensable: true
    },
    {
      id: 't-8',
      description: 'Rendimento Poupança/CDB',
      amount: 45.80,
      date: `${year}-${month}-15`,
      categoryId: 'cat-investment',
      type: 'incoming',
      status: 'pago'
    },
    {
      id: 't-9',
      description: 'Cinema e Pipoca',
      amount: 68.00,
      date: `${year}-${month}-16`,
      categoryId: 'cat-leisure',
      type: 'outgoing',
      status: 'pago'
    },
    {
      id: 't-10',
      description: 'Fatura de Energia Elétrica',
      amount: 210.00,
      date: `${year}-${month}-20`,
      categoryId: 'cat-housing',
      type: 'outgoing',
      status: 'pendente',
      indispensable: true,
      notes: 'Vence dia 20'
    },

    // Previous Month (May 2026)
    {
      id: 't-101',
      description: 'Salário Mensal',
      amount: 4500.00,
      date: `${prevYear}-${prevMonth}-02`,
      categoryId: 'cat-salary',
      type: 'incoming'
    },
    {
      id: 't-102',
      description: 'Aluguel do Apartamento',
      amount: 1400.00,
      date: `${prevYear}-${prevMonth}-05`,
      categoryId: 'cat-housing',
      type: 'outgoing'
    },
    {
      id: 't-103',
      description: 'Supermercado Carrefour',
      amount: 610.20,
      date: `${prevYear}-${prevMonth}-10`,
      categoryId: 'cat-food',
      type: 'outgoing'
    },
    {
      id: 't-104',
      description: 'Uber e Metrô',
      amount: 85.50,
      date: `${prevYear}-${prevMonth}-20`,
      categoryId: 'cat-transport',
      type: 'outgoing'
    },
    {
      id: 't-105',
      description: 'Livros de Programação',
      amount: 156.00,
      date: `${prevYear}-${prevMonth}-18`,
      categoryId: 'cat-education',
      type: 'outgoing'
    },
    {
      id: 't-106',
      description: 'Show de Música',
      amount: 220.00,
      date: `${prevYear}-${prevMonth}-25`,
      categoryId: 'cat-leisure',
      type: 'outgoing'
    }
  ];
};

export function formatCurrency(value: number): string {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL'
  }).format(value);
}

export function getMonthYearLabel(dateStr: string): string {
  // 'YYYY-MM-DD' or 'YYYY-MM' -> 'Mês de YYYY' in Portuguese
  const parts = dateStr.split('-');
  const year = parts[0];
  const month = parseInt(parts[1], 10);
  const monthNames = [
    'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
    'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'
  ];
  return `${monthNames[month - 1]} de ${year}`;
}

export function getMonthKey(dateStr: string): string {
  // Returns 'YYYY-MM'
  return dateStr.substring(0, 7);
}
