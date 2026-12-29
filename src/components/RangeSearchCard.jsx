import React, { useState } from 'react';
import { SlidersHorizontal, AlertCircle, Scissors, CheckCircle2, X } from 'lucide-react';
import { validateUsn } from '../bst/validation.js';

export default function RangeSearchCard({ onRangeSearch, rangeResult, onClearRange, onSelectUsn }) {
  const [lower, setLower] = useState('');
  const [upper, setUpper] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    const lowerCheck = validateUsn(lower, 'Lower USN');
    if (!lowerCheck.valid) {
      setError(lowerCheck.error);
      return;
    }
    const upperCheck = validateUsn(upper, 'Upper USN');
    if (!upperCheck.valid) {
      setError(upperCheck.error);
      return;
    }
    if (lowerCheck.value > upperCheck.value) {
      setError('Lower USN cannot be greater than Upper USN.');
      return;
    }
    setError('');
    onRangeSearch(lowerCheck.value, upperCheck.value);
  };

  return (
    <section
      id="range-search"
      className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden flex flex-col"
    >
      <div className="px-5 py-3.5 bg-gradient-to-r from-[#0F2342] to-[#1A3761] text-white flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-sky-500/20 border border-sky-400/30 flex items-center justify-center">
            <SlidersHorizontal className="w-4 h-4 text-sky-300" />
          </div>
          <div>
            <h2 className="text-sm font-bold tracking-tight">Range Search</h2>
            <p className="text-[11px] text-slate-300">
              Optimized pruned BST traversal within [Lower, Upper]
            </p>
          </div>
        </div>
        {rangeResult && (
          <button
            type="button"
            onClick={() => {
              onClearRange();
              setError('');
            }}
            className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-slate-200 transition cursor-pointer"
            title="Clear range results"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      <div className="p-5 flex-1 flex flex-col gap-4">
        <form onSubmit={handleSubmit} noValidate className="space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="range-lower"
                className="block text-xs font-semibold text-slate-700 mb-1"
              >
                Lower USN
              </label>
              <input
                id="range-lower"
                type="text"
                inputMode="numeric"
                placeholder="Min USN"
                value={lower}
                onChange={(e) => {
                  setLower(e.target.value);
                  if (error) setError('');
                }}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm font-mono bg-slate-50/70 focus:bg-white focus:border-sky-500 focus:ring-2 focus:ring-sky-100 focus:outline-none transition"
              />
            </div>
            <div>
              <label
                htmlFor="range-upper"
                className="block text-xs font-semibold text-slate-700 mb-1"
              >
                Upper USN
              </label>
              <input
                id="range-upper"
                type="text"
                inputMode="numeric"
                placeholder="Max USN"
                value={upper}
                onChange={(e) => {
                  setUpper(e.target.value);
                  if (error) setError('');
                }}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm font-mono bg-slate-50/70 focus:bg-white focus:border-sky-500 focus:ring-2 focus:ring-sky-100 focus:outline-none transition"
              />
            </div>
          </div>

          {error && (
            <p className="text-xs font-medium text-rose-600 flex items-center gap-1.5">
              <AlertCircle className="w-3.5 h-3.5 shrink-0" />
              {error}
            </p>
          )}

          <button
            type="submit"
            className="w-full py-2.5 px-4 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-sm font-semibold shadow-sm shadow-sky-600/20 flex items-center justify-center gap-2 transition cursor-pointer"
          >
            <SlidersHorizontal className="w-4 h-4" />
            Find Students in Range
          </button>
        </form>

        {rangeResult ? (
          <div className="space-y-3 bst-panel-fade">
            <div className="flex flex-wrap items-center gap-2 text-[11px] font-medium">
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-sky-50 border border-sky-200 text-sky-800 font-semibold">
                <CheckCircle2 className="w-3 h-3" />
                {rangeResult.matches.length} Match{rangeResult.matches.length === 1 ? '' : 'es'} in [{rangeResult.lower}, {rangeResult.upper}]
              </span>
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-slate-100 border border-slate-200 text-slate-700 font-mono">
                Visited: {rangeResult.visitedCount}
              </span>
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 font-mono">
                <Scissors className="w-3 h-3" />
                Pruned: {rangeResult.prunedSubtrees} subtree{rangeResult.prunedSubtrees === 1 ? '' : 's'}
              </span>
            </div>

            {rangeResult.matches.length === 0 ? (
              <div className="rounded-xl bg-amber-50 border border-amber-200 p-3 text-xs text-amber-900">
                No student records found between USN <span className="font-mono font-bold">{rangeResult.lower}</span> and <span className="font-mono font-bold">{rangeResult.upper}</span>.
              </div>
            ) : (
              <div className="overflow-x-auto rounded-xl border border-slate-200 max-h-48 overflow-y-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 text-slate-600 sticky top-0 border-b border-slate-200">
                    <tr>
                      <th className="py-2 px-3 font-semibold">USN</th>
                      <th className="py-2 px-3 font-semibold">Student Name</th>
                      <th className="py-2 px-3 font-semibold text-right">CGPA</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {rangeResult.matches.map((s) => (
                      <tr
                        key={s.nodeId}
                        onClick={() => onSelectUsn(s.usn)}
                        className="hover:bg-sky-50/70 transition cursor-pointer"
                        title="Click to highlight this node in the BST"
                      >
                        <td className="py-2 px-3 font-mono font-bold text-sky-700">{s.usn}</td>
                        <td className="py-2 px-3 text-slate-800 font-medium">{s.name}</td>
                        <td className="py-2 px-3 font-mono font-semibold text-right tabular-nums text-slate-700">
                          {s.cgpa.toFixed(2)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        ) : (
          <div className="mt-auto rounded-xl bg-slate-50 border border-dashed border-slate-200 p-3.5 text-xs text-slate-500 leading-relaxed">
            Skips entire left subtrees when <code className="font-mono text-[#0B192C]">lower ≥ node.usn</code> and right subtrees when <code className="font-mono text-[#0B192C]">upper ≤ node.usn</code>. Results appear naturally in ascending USN order.
          </div>
        )}
      </div>
    </section>
  );
}
