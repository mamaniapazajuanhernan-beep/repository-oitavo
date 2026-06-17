import React, { useState, useEffect, useRef } from 'react';
import { Transaction, Category } from '../types';
import { DEFAULT_CATEGORIES, formatCurrency, getMonthYearLabel } from '../utils/finance';
import { BarChart3, PieChart, Info, ArrowUpRight, ArrowDownRight, TrendingUp } from 'lucide-react';
import { motion } from 'motion/react';

interface MonthlyChartsProps {
  transactions: Transaction[];
  selectedMonth: string; // 'YYYY-MM'
}

export default function MonthlyCharts({ transactions, selectedMonth }: MonthlyChartsProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [dimensions, setDimensions] = useState({ width: 500, height: 220 });
  const [activeChart, setActiveChart] = useState<'daily' | 'categories'>('daily');

  // Keep track of parent size changes for responsive SVG rendering
  useEffect(() => {
    if (!containerRef.current) return;
    
    const resizeObserver = new ResizeObserver((entries) => {
      if (!entries || entries.length === 0) return;
      const { width } = entries[0].contentRect;
      // Subtract margins/paddings if needed
      setDimensions({
        width: Math.max(width - 40, 280),
        height: 220
      });
    });

    resizeObserver.observe(containerRef.current);
    return () => resizeObserver.disconnect();
  }, []);

  // Filter current month transactions
  const monthTransactions = transactions.filter(t => t.date.startsWith(selectedMonth));

  const totalIn = monthTransactions.filter(t => t.type === 'incoming').reduce((s, t) => s + t.amount, 0);
  const totalOut = monthTransactions.filter(t => t.type === 'outgoing').reduce((s, t) => s + t.amount, 0);
  const balance = totalIn - totalOut;

  // --- PREPARE DATA 1: Daily Cashflow (Grouped by Day) ---
  const daysInMonth = 31; // Simplification, fits standard charts beautifully
  const dailyData: { day: number; incoming: number; outgoing: number }[] = Array.from({ length: daysInMonth }, (_, i) => ({
    day: i + 1,
    incoming: 0,
    outgoing: 0
  }));

  monthTransactions.forEach(t => {
    const day = parseInt(t.date.split('-')[2], 10);
    if (day >= 1 && day <= daysInMonth) {
      if (t.type === 'incoming') {
        dailyData[day - 1].incoming += t.amount;
      } else {
        dailyData[day - 1].outgoing += t.amount;
      }
    }
  });

  // Calculate highest daily value for scaling the SVG
  const maxDailyValue = Math.max(
    ...dailyData.map(d => Math.max(d.incoming, d.outgoing)),
    100 // Fallback minimum scale
  );

  // --- PREPARE DATA 2: Expenses by Category ---
  const outgoingCategories = DEFAULT_CATEGORIES.filter(c => c.type === 'outgoing');
  const catSums = outgoingCategories.map(cat => {
    const total = monthTransactions
      .filter(t => t.categoryId === cat.id && t.type === 'outgoing')
      .reduce((sum, t) => sum + t.amount, 0);
    return {
      ...cat,
      total
    };
  }).filter(c => c.total > 0)
    .sort((a, b) => b.total - a.total);

  const totalOutgoingGrouped = catSums.reduce((sum, c) => sum + c.total, 0);

  // --- PREPARE DATA 3: Smart Insights Generator ---
  const getInsights = () => {
    const insightsList = [];
    if (totalOut === 0) {
      insightsList.push({
        type: 'neutral',
        text: 'Nenhum gasto registrado neste mês ainda. Que tal cadastrar as despesas fixas?'
      });
    } else {
      const percentageSaved = totalIn > 0 ? ((totalIn - totalOut) / totalIn) * 100 : 0;
      if (percentageSaved > 20) {
        insightsList.push({
          type: 'positive',
          text: `Ótimo! Você economizou ${percentageSaved.toFixed(0)}% do seu orçamento neste mês!`
        });
      } else if (totalIn > 0 && percentageSaved >= 0 && percentageSaved <= 20) {
        insightsList.push({
          type: 'warning',
          text: `Atenção: Você economizou apenas ${percentageSaved.toFixed(0)}% das suas receitas. Considere rever gastos supérfluos.`
        });
      } else if (totalIn > 0 && totalOut > totalIn) {
        insightsList.push({
          type: 'critical',
          text: `Alerta Vermelho: Suas saídas excederam suas entradas em ${formatCurrency(totalOut - totalIn)}.`
        });
      }

      // Largest category
      if (catSums.length > 0) {
        const topCat = catSums[0];
        const topCatPercentage = (topCat.total / totalOut) * 100;
        insightsList.push({
          type: 'info',
          text: `A categoria de maior impacto é "${topCat.name}" com ${formatCurrency(topCat.total)} (${topCatPercentage.toFixed(0)}% do total).`
        });
      }
    }
    return insightsList;
  };

  const insights = getInsights();

  // Draw Line Chart paths
  const paddingX = 40;
  const paddingY = 20;
  const graphWidth = dimensions.width - paddingX * 2;
  const graphHeight = dimensions.height - paddingY * 2;

  // Build points for incoming line
  const buildLinePoints = (type: 'incoming' | 'outgoing') => {
    let cumulativeSum = 0;
    const points = dailyData.map((d) => {
      const val = type === 'incoming' ? d.incoming : d.outgoing;
      cumulativeSum += val;
      return cumulativeSum;
    });

    const maxCumulative = Math.max(...points, 100);
    
    return points.map((val, idx) => {
      const x = paddingX + (idx / (daysInMonth - 1)) * graphWidth;
      const y = paddingY + graphHeight - (val / maxCumulative) * graphHeight;
      return { x, y, val };
    });
  };

  const incomingPoints = buildLinePoints('incoming');
  const outgoingPoints = buildLinePoints('outgoing');

  const incomingPath = incomingPoints.length > 0 
    ? `M ${incomingPoints[0].x} ${incomingPoints[0].y} ` + incomingPoints.slice(1).map(p => `L ${p.x} ${p.y}`).join(' ')
    : '';

  const outgoingPath = outgoingPoints.length > 0
    ? `M ${outgoingPoints[0].x} ${outgoingPoints[0].y} ` + outgoingPoints.slice(1).map(p => `L ${p.x} ${p.y}`).join(' ')
    : '';

  const incomingAreaPath = incomingPoints.length > 0
    ? `${incomingPath} L ${incomingPoints[incomingPoints.length-1].x} ${paddingY + graphHeight} L ${incomingPoints[0].x} ${paddingY + graphHeight} Z`
    : '';

  const outgoingAreaPath = outgoingPoints.length > 0
    ? `${outgoingPath} L ${outgoingPoints[outgoingPoints.length-1].x} ${paddingY + graphHeight} L ${outgoingPoints[0].x} ${paddingY + graphHeight} Z`
    : '';

  return (
    <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-xs" ref={containerRef}>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h3 className="font-semibold text-slate-800 flex items-center gap-2">
            <TrendingUp size={18} className="text-slate-500" />
            Análise Mensal Detalhada
          </h3>
          <p className="text-xs text-slate-400 mt-0.5">
            Relatórios e distribuições de fluxos em {getMonthYearLabel(selectedMonth + '-01')}
          </p>
        </div>

        {/* Chart Selector Tabs */}
        <div className="flex bg-slate-50 p-1 rounded-xl self-start">
          <button
            onClick={() => setActiveChart('daily')}
            className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg transition-all cursor-pointer ${
              activeChart === 'daily'
                ? 'bg-white text-slate-800 shadow-xs border border-slate-100'
                : 'text-slate-500 hover:text-slate-700'
            }`}
          >
            <BarChart3 size={13} />
            Evolução Diária
          </button>
          <button
            onClick={() => setActiveChart('categories')}
            className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg transition-all cursor-pointer ${
              activeChart === 'categories'
                ? 'bg-white text-slate-800 shadow-xs border border-slate-100'
                : 'text-slate-500 hover:text-slate-700'
            }`}
          >
            <PieChart size={13} />
            Distribuição
          </button>
        </div>
      </div>

      {/* Render Chart */}
      <div className="mb-6 bg-slate-50/50 rounded-2xl p-4 border border-slate-100/50 flex flex-col items-center justify-center min-h-[250px]">
        {activeChart === 'daily' ? (
          <div className="w-full">
            <div className="flex justify-between items-center mb-4 px-2">
              <span className="text-xs font-semibold text-slate-500">Fluxo de Caixa Acumulado</span>
              <div className="flex items-center gap-3">
                <span className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-500">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                  Receitas
                </span>
                <span className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-500">
                  <span className="w-2.5 h-2.5 rounded-full bg-rose-500" />
                  Despesas
                </span>
              </div>
            </div>

            {monthTransactions.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-10 text-center">
                <p className="text-xs font-medium text-slate-400">Nenhuma movimentação registrada neste mês.</p>
              </div>
            ) : (
              <svg width={dimensions.width} height={dimensions.height} className="overflow-visible">
                {/* Grids / Lines */}
                <line x1={paddingX} y1={paddingY} x2={dimensions.width - paddingX} y2={paddingY} stroke="#f1f5f9" strokeDasharray="3 3" />
                <line x1={paddingX} y1={paddingY + graphHeight / 2} x2={dimensions.width - paddingX} y2={paddingY + graphHeight / 2} stroke="#f1f5f9" strokeDasharray="3 3" />
                <line x1={paddingX} y1={paddingY + graphHeight} x2={dimensions.width - paddingX} y2={paddingY + graphHeight} stroke="#e2e8f0" strokeWidth="1" />

                {/* Left indicators (amounts) */}
                <text x={paddingX - 8} y={paddingY + 4} textAnchor="end" className="text-[9px] fill-slate-400 font-medium">
                  {formatCurrency(Math.max(...incomingPoints.map(p => p.val), ...outgoingPoints.map(p => p.val), 100))}
                </text>
                <text x={paddingX - 8} y={paddingY + graphHeight / 2 + 4} textAnchor="end" className="text-[9px] fill-slate-400 font-medium">
                  {formatCurrency(Math.max(...incomingPoints.map(p => p.val), ...outgoingPoints.map(p => p.val), 100) / 2)}
                </text>
                <text x={paddingX - 8} y={paddingY + graphHeight + 4} textAnchor="end" className="text-[9px] fill-slate-400 font-medium">
                  R$ 0,00
                </text>

                {/* Definition for gradients */}
                <defs>
                  <linearGradient id="incomingGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#10b981" stopOpacity="0.15" />
                    <stop offset="100%" stopColor="#10b981" stopOpacity="0.01" />
                  </linearGradient>
                  <linearGradient id="outgoingGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#ef4444" stopOpacity="0.15" />
                    <stop offset="100%" stopColor="#ef4444" stopOpacity="0.01" />
                  </linearGradient>
                </defs>

                {/* Colored Areas */}
                {incomingAreaPath && <path d={incomingAreaPath} fill="url(#incomingGrad)" />}
                {outgoingAreaPath && <path d={outgoingAreaPath} fill="url(#outgoingGrad)" />}

                {/* Curved / Straight Lines */}
                {incomingPath && <path d={incomingPath} fill="none" stroke="#10b981" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />}
                {outgoingPath && <path d={outgoingPath} fill="none" stroke="#ef4444" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />}

                {/* Tooltips or Dots on current date, e.g. Day 17 */}
                {(() => {
                  const today = new Date();
                  const targetDay = today.getMonth() + 1 === parseInt(selectedMonth.split('-')[1], 10) ? today.getDate() : 15;
                  const idx = Math.min(targetDay - 1, daysInMonth - 1);
                  const pIn = incomingPoints[idx];
                  const pOut = outgoingPoints[idx];

                  return (
                    <>
                      {pIn && (
                        <circle cx={pIn.x} cy={pIn.y} r="4" fill="#10b981" stroke="#fff" strokeWidth="1.5" />
                      )}
                      {pOut && (
                        <circle cx={pOut.x} cy={pOut.y} r="4" fill="#ef4444" stroke="#fff" strokeWidth="1.5" />
                      )}
                    </>
                  );
                })()}

                {/* Day Labels at bottom */}
                <text x={paddingX} y={paddingY + graphHeight + 15} textAnchor="start" className="text-[9px] fill-slate-400 font-medium">Dia 1</text>
                <text x={paddingX + graphWidth / 2} y={paddingY + graphHeight + 15} textAnchor="middle" className="text-[9px] fill-slate-400 font-medium">Dia 15</text>
                <text x={paddingX + graphWidth} y={paddingY + graphHeight + 15} textAnchor="end" className="text-[9px] fill-slate-400 font-medium">Dia {daysInMonth}</text>
              </svg>
            )}
          </div>
        ) : (
          <div className="w-full">
            <span className="text-xs font-semibold text-slate-500 mb-4 block px-2">Despesas por Categoria</span>
            {catSums.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-10 text-center">
                <p className="text-xs font-medium text-slate-400">Nenhum gasto registrado neste mês.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center px-2">
                {/* Donut Chart / Pie Representation */}
                <div className="flex justify-center">
                  <svg width="150" height="150" viewBox="0 0 42 42" className="overflow-visible drop-shadow-xs">
                    <circle cx="21" cy="21" r="15.915" fill="transparent" stroke="#e2e8f0" strokeWidth="4" />
                    {(() => {
                      let currentPercent = 0;
                      return catSums.map((cat, idx) => {
                        const percent = (cat.total / totalOutgoingGrouped) * 100;
                        const dashArray = `${percent} ${100 - percent}`;
                        const dashOffset = 100 - currentPercent + 25; // start from top
                        currentPercent += percent;

                        return (
                          <circle
                            key={cat.id}
                            cx="21"
                            cy="21"
                            r="15.915"
                            fill="transparent"
                            stroke={cat.color}
                            strokeWidth="4.2"
                            strokeDasharray={dashArray}
                            strokeDashoffset={dashOffset}
                          />
                        );
                      });
                    })()}
                    <g className="text-center">
                      <text x="50%" y="47%" textAnchor="middle" className="text-[5px] fill-slate-800 font-semibold">Total Pago</text>
                      <text x="50%" y="61%" textAnchor="middle" className="text-[5.5px] fill-slate-700 font-extrabold">{formatCurrency(totalOutgoingGrouped).split(',')[0]}</text>
                    </g>
                  </svg>
                </div>

                {/* Table representation */}
                <div className="space-y-3.5 max-h-48 overflow-y-auto pr-1">
                  {catSums.map((cat) => {
                    const pct = (cat.total / totalOutgoingGrouped) * 100;
                    return (
                      <div key={cat.id} className="space-y-1">
                        <div className="flex justify-between items-center text-xs">
                          <span className="flex items-center gap-1.5 text-slate-600 font-medium">
                            <span className="w-2.5 h-2.5 rounded-xs" style={{ backgroundColor: cat.color }} />
                            {cat.name}
                          </span>
                          <span className="font-semibold text-slate-700">
                            {formatCurrency(cat.total)} <span className="text-[10px] text-slate-400">({pct.toFixed(0)}%)</span>
                          </span>
                        </div>
                        <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                          <div
                            className="h-full rounded-full"
                            style={{ width: `${pct}%`, backgroundColor: cat.color }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Insights Section */}
      <div className="border-t border-slate-100 pt-5">
        <h4 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2.5 flex items-center gap-1.5">
          <Info size={13} className="text-indigo-500" />
          Análise & Dicas Inteligentes
        </h4>
        <div className="space-y-2">
          {insights.map((insight, idx) => {
            const colors = {
              positive: 'bg-emerald-50 text-emerald-800 border-emerald-100/60',
              warning: 'bg-amber-50 text-amber-800 border-amber-100/60',
              critical: 'bg-rose-50 text-rose-800 border-rose-100/60',
              info: 'bg-blue-50 text-blue-800 border-blue-100/60',
              neutral: 'bg-slate-50 text-slate-600 border-slate-100'
            }[insight.type] || 'bg-slate-50 text-slate-600 border-slate-100';

            return (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: idx * 0.1 }}
                className={`p-3 rounded-xl text-xs font-medium border flex items-start gap-2.5 ${colors}`}
              >
                <div className="mt-0.5">
                  {insight.type === 'positive' && <ArrowUpRight size={14} className="text-emerald-500" />}
                  {insight.type === 'critical' && <ArrowDownRight size={14} className="text-rose-500" />}
                  {['warning', 'info', 'neutral'].includes(insight.type) && <Info size={14} className="text-slate-400" />}
                </div>
                <div>{insight.text}</div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
