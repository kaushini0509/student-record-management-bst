import React from 'react';
import { Route, Play, Pause, RotateCcw, ArrowRight } from 'lucide-react';

const TRAVERSALS = [
  {
    key: 'inorder',
    label: 'Inorder',
    order: 'Left → Root → Right',
    desc: 'Outputs students in ascending order of USN.'
  },
  {
    key: 'preorder',
    label: 'Preorder',
    order: 'Root → Left → Right',
    desc: 'Visits each parent before its left and right subtrees.'
  },
  {
    key: 'postorder',
    label: 'Postorder',
    order: 'Left → Right → Root',
    desc: 'Visits children completely before visiting their parent.'
  }
];

export default function TraversalCard({
  activeTraversal,
  traversalSequence,
  traversalStepIndex,
  isPlaying,
  isEmpty,
  onRunTraversal,
  onTogglePlay,
  onResetPlayback,
  onSelectStep
}) {
  const activeMeta = TRAVERSALS.find((t) => t.key === activeTraversal) || TRAVERSALS[0];

  return (
    <section
      id="tree-traversal"
      className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden flex flex-col"
    >
      <div className="px-5 py-3.5 bg-gradient-to-r from-[#0F2342] to-[#1A3761] text-white flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-emerald-500/20 border border-emerald-400/30 flex items-center justify-center">
            <Route className="w-4 h-4 text-emerald-300" />
          </div>
          <div>
            <h2 className="text-sm font-bold tracking-tight">Tree Traversal</h2>
            <p className="text-[11px] text-slate-300">
              Inorder, Preorder &amp; Postorder with animated node playback
            </p>
          </div>
        </div>
      </div>

      <div className="p-5 flex-1 flex flex-col gap-4">
        {/* Three traversal buttons */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
          {TRAVERSALS.map((t) => {
            const active = activeTraversal === t.key;
            return (
              <button
                key={t.key}
                type="button"
                onClick={() => onRunTraversal(t.key)}
                disabled={isEmpty}
                className={`text-left rounded-xl p-2.5 border transition cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed ${
                  active
                    ? 'bg-[#0B192C] text-white border-[#0B192C] shadow-xs'
                    : 'bg-slate-50 hover:bg-blue-50/70 text-[#0B192C] border-slate-200 hover:border-blue-200'
                }`}
              >
                <span className="block text-xs font-bold">{t.label}</span>
                <span
                  className={`block mt-0.5 text-[10px] font-mono ${
                    active ? 'text-emerald-300' : 'text-slate-500'
                  }`}
                >
                  {t.order}
                </span>
              </button>
            );
          })}
        </div>

        {/* Active traversal playback */}
        {isEmpty ? (
          <div className="mt-auto rounded-xl bg-slate-50 border border-dashed border-slate-200 p-4 text-xs text-slate-500 text-center">
            Insert student records into the BST to run and animate Inorder, Preorder, or Postorder traversals.
          </div>
        ) : (
          <div className="flex-1 flex flex-col gap-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="text-xs">
                <span className="font-bold text-[#0B192C]">{activeMeta.label}:</span>{' '}
                <span className="text-slate-500">{activeMeta.desc}</span>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={onTogglePlay}
                  className="px-2.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold flex items-center gap-1 transition cursor-pointer"
                >
                  {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                  {isPlaying ? 'Pause' : 'Animate'}
                </button>
                <button
                  type="button"
                  onClick={onResetPlayback}
                  className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-600 transition cursor-pointer"
                  title="Clear traversal highlight"
                  aria-label="Clear traversal highlight"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <div className="rounded-xl bg-[#F8FAFE] border border-slate-200 p-3 flex flex-wrap items-center gap-1.5 max-h-40 overflow-y-auto">
              {traversalSequence.map((node, idx) => {
                const isCurrent = idx === traversalStepIndex;
                const isVisited = traversalStepIndex >= 0 && idx < traversalStepIndex;
                return (
                  <React.Fragment key={`${activeTraversal}-${node.nodeId}`}>
                    <button
                      type="button"
                      onClick={() => onSelectStep(idx)}
                      title={`${node.name} • CGPA ${node.cgpa.toFixed(2)}`}
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-xs font-mono font-bold transition cursor-pointer ${
                        isCurrent
                          ? 'bg-emerald-600 text-white border-emerald-700 scale-105 shadow-sm'
                          : isVisited
                          ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                          : 'bg-white text-[#0B192C] border-slate-200 hover:border-blue-300'
                      }`}
                    >
                      <span
                        className={`text-[9px] px-1 rounded ${
                          isCurrent
                            ? 'bg-white/25 text-white'
                            : 'bg-slate-100 text-slate-500'
                        }`}
                      >
                        {idx + 1}
                      </span>
                      {node.usn}
                    </button>
                    {idx < traversalSequence.length - 1 && (
                      <ArrowRight className="w-3 h-3 text-slate-300 shrink-0" />
                    )}
                  </React.Fragment>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
