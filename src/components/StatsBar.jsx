import React from 'react';
import { Users, Layers, Crown, CircleDot, Activity, Snowflake } from 'lucide-react';

export default function StatsBar({ stats, lastSearchComparisons }) {
  const cards = [
    {
      label: 'Total Students',
      value: stats.totalStudents,
      hint: stats.totalStudents === 0 ? 'Tree is empty' : `${stats.leafCount} leaf node${stats.leafCount === 1 ? '' : 's'}`,
      icon: Users,
      accent: 'text-blue-600 bg-blue-50 border-blue-100'
    },
    {
      label: 'Current BST Height',
      value: stats.height,
      hint: stats.height === 0 ? 'Empty tree = 0' : `${stats.height} level${stats.height === 1 ? '' : 's'} deep`,
      icon: Layers,
      accent: 'text-indigo-600 bg-indigo-50 border-indigo-100'
    },
    {
      label: 'Root USN',
      value: stats.rootUsn !== null ? stats.rootUsn : '—',
      hint: stats.rootName ? stats.rootName : 'No root node yet',
      icon: Crown,
      accent: 'text-amber-600 bg-amber-50 border-amber-100'
    },
    {
      label: 'Total Nodes',
      value: stats.totalNodes,
      hint: stats.totalNodes === 0 ? '0 allocated nodes' : 'Active dynamic nodes',
      icon: CircleDot,
      accent: 'text-navy-700 bg-slate-100 border-slate-200'
    },
    {
      label: 'Search Comparisons',
      value: lastSearchComparisons !== null ? lastSearchComparisons : '—',
      hint:
        lastSearchComparisons !== null
          ? 'Most recent search'
          : 'No search performed',
      icon: Activity,
      accent: 'text-emerald-600 bg-emerald-50 border-emerald-100'
    },
    {
      label: 'Frozen Node',
      value: stats.frozenUsn !== null ? stats.frozenUsn : '—',
      hint:
        stats.frozenUsn !== null
          ? `Locked: ${stats.frozenName}`
          : 'Max 1 node allowed',
      icon: Snowflake,
      accent:
        stats.frozenUsn !== null
          ? 'text-cyan-700 bg-cyan-100 border-cyan-300'
          : 'text-slate-500 bg-slate-100 border-slate-200'
    }
  ];

  return (
    <section
      aria-label="Dashboard Statistics"
      className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3.5"
    >
      {cards.map(({ label, value, hint, icon: Icon, accent }) => (
        <div
          key={label}
          className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-4 flex flex-col justify-between hover:border-blue-200 hover:shadow-sm transition"
        >
          <div className="flex items-start justify-between gap-2">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              {label}
            </span>
            <div
              className={`w-8 h-8 rounded-xl border flex items-center justify-center shrink-0 ${accent}`}
            >
              <Icon className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2.5">
            <div className="text-2xl font-extrabold text-[#0B192C] font-mono tabular-nums tracking-tight truncate">
              {value}
            </div>
            <p className="mt-0.5 text-[11px] text-slate-500 truncate" title={String(hint)}>
              {hint}
            </p>
          </div>
        </div>
      ))}
    </section>
  );
}
