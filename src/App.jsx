import React, { useMemo, useRef, useState, useEffect, useCallback } from 'react';
import {
  GraduationCap,
  Info,
  Trash2,
  CheckCircle2,
  AlertTriangle,
  AlertCircle,
  X,
  History
} from 'lucide-react';
import { StudentBST } from './bst/StudentBST.js';
import StatsBar from './components/StatsBar.jsx';
import { InsertStudentCard, SearchDeleteCard } from './components/StudentForms.jsx';
import BSTVisualizer from './components/BSTVisualizer.jsx';
import RangeSearchCard from './components/RangeSearchCard.jsx';
import TraversalCard from './components/TraversalCard.jsx';
import StudentsTable from './components/StudentsTable.jsx';

function formatTime(date) {
  return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
}

export default function App() {
  // Single actual BST instance — strictly starts EMPTY (root = null)
  const bstRef = useRef(new StudentBST());

  // Incrementing version triggers fresh reads from the actual BST
  const [treeVersion, setTreeVersion] = useState(0);

  // Active tab in Search/Delete card
  const [searchDeleteTab, setSearchDeleteTab] = useState('search');

  // Operation results & visual highlights
  const [lastInsertResult, setLastInsertResult] = useState(null);
  const [lastInsertedUsn, setLastInsertedUsn] = useState(null);
  const [searchResult, setSearchResult] = useState(null);
  const [lastSearchComparisons, setLastSearchComparisons] = useState(null);
  const [deleteResult, setDeleteResult] = useState(null);
  const [freezeResult, setFreezeResult] = useState(null);
  const [highlightedUsn, setHighlightedUsn] = useState(null);
  const [searchPath, setSearchPath] = useState([]);
  const [rangeResult, setRangeResult] = useState(null);

  // Traversal state
  const [activeTraversal, setActiveTraversal] = useState('inorder');
  const [traversalStepIndex, setTraversalStepIndex] = useState(-1);
  const [isPlayingTraversal, setIsPlayingTraversal] = useState(false);

  // Toast notifications
  const [toasts, setToasts] = useState([]);

  // Session operation log (starts empty)
  const [activityLog, setActivityLog] = useState([]);

  // Reset confirmation modal
  const [showResetModal, setShowResetModal] = useState(false);

  // Clear "newly inserted" pulse after animation completes
  useEffect(() => {
    if (lastInsertedUsn === null) return;
    const timer = setTimeout(() => setLastInsertedUsn(null), 1600);
    return () => clearTimeout(timer);
  }, [lastInsertedUsn]);

  const pushToast = useCallback((type, title, detail = '') => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setToasts((prev) => [...prev.slice(-3), { id, type, title, detail }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4800);
  }, []);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const logActivity = useCallback((type, summary) => {
    setActivityLog((prev) => [
      { id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`, time: formatTime(new Date()), type, summary },
      ...prev.slice(0, 14)
    ]);
  }, []);

  // Derive ALL displayed data directly from the live StudentBST instance
  const stats = useMemo(() => {
    void treeVersion;
    return bstRef.current.getStats();
  }, [treeVersion]);

  const layout = useMemo(() => {
    void treeVersion;
    return bstRef.current.computeLayout();
  }, [treeVersion]);

  const inorderStudents = useMemo(() => {
    void treeVersion;
    return bstRef.current.inorderTraversal();
  }, [treeVersion]);

  const traversalSequence = useMemo(() => {
    void treeVersion;
    if (activeTraversal === 'preorder') return bstRef.current.preorderTraversal();
    if (activeTraversal === 'postorder') return bstRef.current.postorderTraversal();
    return bstRef.current.inorderTraversal();
  }, [treeVersion, activeTraversal]);

  // Playback timer for animated traversal
  useEffect(() => {
    if (!isPlayingTraversal) return;
    if (traversalSequence.length === 0) {
      setIsPlayingTraversal(false);
      setTraversalStepIndex(-1);
      return;
    }

    const timer = setTimeout(() => {
      setTraversalStepIndex((prev) => {
        if (prev + 1 >= traversalSequence.length) {
          setIsPlayingTraversal(false);
          return prev;
        }
        return prev + 1;
      });
    }, 680);

    return () => clearTimeout(timer);
  }, [isPlayingTraversal, traversalStepIndex, traversalSequence.length]);

  // Map visited traversal step numbers for SVG badges
  const traversalVisitedOrder = useMemo(() => {
    const map = {};
    if (traversalStepIndex < 0) return map;
    for (let i = 0; i <= traversalStepIndex && i < traversalSequence.length; i++) {
      map[traversalSequence[i].usn] = i + 1;
    }
    return map;
  }, [traversalSequence, traversalStepIndex]);

  const traversalHighlightUsn =
    traversalStepIndex >= 0 && traversalStepIndex < traversalSequence.length
      ? traversalSequence[traversalStepIndex].usn
      : null;

  const rangeMatchUsns = useMemo(
    () => (rangeResult ? rangeResult.matches.map((m) => m.usn) : []),
    [rangeResult]
  );

  const hasActiveHighlight =
    highlightedUsn !== null ||
    searchPath.length > 0 ||
    rangeMatchUsns.length > 0 ||
    traversalStepIndex >= 0;

  const clearAllHighlights = useCallback(() => {
    setHighlightedUsn(null);
    setSearchPath([]);
    setRangeResult(null);
    setTraversalStepIndex(-1);
    setIsPlayingTraversal(false);
  }, []);

  // Handlers operating strictly on the real BST
  const handleInsert = (usn, name, cgpa) => {
    const result = bstRef.current.insert(usn, name, cgpa);
    setLastInsertResult(result);

    if (!result.success) {
      if (result.reason === 'frozen') {
        setIsPlayingTraversal(false);
        setTraversalStepIndex(-1);
        setRangeResult(null);
        setHighlightedUsn(result.frozenUsn);
        setSearchPath(result.path);
        pushToast('warning', 'Insertion Blocked — Node Frozen', result.message);
        logActivity('BLOCKED', `Insert USN ${usn} blocked by frozen node USN ${result.frozenUsn}`);
      } else {
        pushToast('error', 'Duplicate USN Rejected', result.message);
        logActivity('REJECTED', `Duplicate USN ${usn} rejected (${result.comparisons} comp)`);
      }
      return result;
    }

    // Stop any running traversal playback when tree structure changes
    setIsPlayingTraversal(false);
    setTraversalStepIndex(-1);
    setHighlightedUsn(null);
    setSearchPath(result.path);
    setLastInsertedUsn(usn);
    setRangeResult(null);
    setTreeVersion((v) => v + 1);

    pushToast('success', 'Student Inserted', result.message);
    logActivity('INSERT', result.message);
    return result;
  };

  const handleSearch = useCallback(
    (usn) => {
      const result = bstRef.current.search(usn);
      const enriched = { ...result, targetUsn: usn };
      setSearchResult(enriched);
      setLastSearchComparisons(result.comparisons);
      setSearchDeleteTab('search');
      setRangeResult(null);
      setIsPlayingTraversal(false);
      setTraversalStepIndex(-1);

      if (result.found) {
        setHighlightedUsn(result.node.usn);
        setSearchPath(result.path);
        pushToast(
          'success',
          `Student Found (USN ${result.node.usn})`,
          `${result.node.name} • CGPA ${result.node.cgpa.toFixed(2)} • ${result.comparisons} comparison${result.comparisons === 1 ? '' : 's'}`
        );
        logActivity(
          'SEARCH',
          `Found USN ${usn} (${result.node.name}) in ${result.comparisons} comparison${result.comparisons === 1 ? '' : 's'}`
        );
      } else {
        setHighlightedUsn(null);
        setSearchPath(result.path);
        pushToast(
          'warning',
          'Student not found',
          `No record with USN ${usn} after ${result.comparisons} comparison${result.comparisons === 1 ? '' : 's'}.`
        );
        logActivity(
          'SEARCH',
          `USN ${usn} not found (${result.comparisons} comparison${result.comparisons === 1 ? '' : 's'})`
        );
      }
      return enriched;
    },
    [pushToast, logActivity]
  );

  const handleDelete = useCallback(
    (usn) => {
      const result = bstRef.current.delete(usn);
      setDeleteResult(result);
      setSearchDeleteTab('delete');
      setIsPlayingTraversal(false);
      setTraversalStepIndex(-1);

      if (!result.deleted) {
        if (result.reason === 'frozen' || result.reason === 'frozen_successor') {
          setHighlightedUsn(result.frozenUsn);
          pushToast('warning', 'Deletion Blocked — Node Frozen', result.message);
          logActivity('BLOCKED', result.message);
        } else {
          pushToast('warning', 'Student not found. Nothing deleted.', `USN ${usn} does not exist in the BST.`);
          logActivity('DELETE', `USN ${usn} not found. Nothing deleted.`);
        }
        return result;
      }

      setHighlightedUsn(null);
      setSearchPath([]);
      setRangeResult(null);
      if (searchResult?.found && searchResult.node.usn === usn) {
        setSearchResult(null);
      }
      setTreeVersion((v) => v + 1);

      pushToast('success', result.caseLabel, result.message);
      logActivity('DELETE', result.message);
      return result;
    },
    [pushToast, logActivity, searchResult]
  );

  const handleRangeSearch = (lower, upper) => {
    const result = bstRef.current.rangeSearch(lower, upper);
    setRangeResult(result);
    setHighlightedUsn(null);
    setSearchPath([]);
    setIsPlayingTraversal(false);
    setTraversalStepIndex(-1);

    if (result.matches.length === 0) {
      pushToast(
        'warning',
        'No Students in Range',
        `0 records between ${lower} and ${upper} (${result.prunedSubtrees} subtree${result.prunedSubtrees === 1 ? '' : 's'} pruned).`
      );
    } else {
      pushToast(
        'success',
        `Found ${result.matches.length} Student${result.matches.length === 1 ? '' : 's'} in Range`,
        `Range [${lower}, ${upper}] • Visited ${result.visitedCount}, pruned ${result.prunedSubtrees} subtree${result.prunedSubtrees === 1 ? '' : 's'}.`
      );
    }
    logActivity(
      'RANGE',
      `Range [${lower}, ${upper}]: ${result.matches.length} match(es), ${result.visitedCount} visited, ${result.prunedSubtrees} pruned`
    );
  };

  const handleRunTraversal = (type) => {
    setActiveTraversal(type);
    setHighlightedUsn(null);
    setSearchPath([]);
    setRangeResult(null);

    if (bstRef.current.isEmpty()) return;

    setTraversalStepIndex(0);
    setIsPlayingTraversal(true);

    const label = type === 'inorder' ? 'Inorder' : type === 'preorder' ? 'Preorder' : 'Postorder';
    logActivity('TRAVERSAL', `Started ${label} traversal animation across ${stats.totalNodes} node(s)`);
  };

  const handleTogglePlayTraversal = () => {
    if (traversalSequence.length === 0) return;
    if (isPlayingTraversal) {
      setIsPlayingTraversal(false);
    } else {
      if (traversalStepIndex < 0 || traversalStepIndex >= traversalSequence.length - 1) {
        setTraversalStepIndex(0);
      }
      setIsPlayingTraversal(true);
    }
  };

  const handleResetPlayback = () => {
    setIsPlayingTraversal(false);
    setTraversalStepIndex(-1);
  };

  const handleFreeze = useCallback(
    (usn) => {
      const result = bstRef.current.freezeNode(usn);
      setFreezeResult(result);
      setSearchDeleteTab('freeze');

      if (!result.success) {
        pushToast('warning', 'Cannot Freeze Node', result.message);
        logActivity('BLOCKED', result.message);
        return result;
      }

      setHighlightedUsn(usn);
      setSearchPath([]);
      setRangeResult(null);
      setIsPlayingTraversal(false);
      setTraversalStepIndex(-1);
      setTreeVersion((v) => v + 1);

      pushToast('info', `Node USN ${usn} Frozen`, 'Further insertions to this node or its subtree are now blocked.');
      logActivity('FREEZE', result.message);
      return result;
    },
    [pushToast, logActivity]
  );

  const handleUnfreeze = useCallback(
    (usn) => {
      const result = bstRef.current.unfreezeNode(usn);
      setFreezeResult(result);

      if (!result.success) {
        pushToast('warning', 'Cannot Unfreeze Node', result.message);
        return result;
      }

      setTreeVersion((v) => v + 1);
      pushToast('success', `Node USN ${usn} Unfrozen`, 'Insertions to this node and its subtree are allowed again.');
      logActivity('UNFREEZE', result.message);
      return result;
    },
    [pushToast, logActivity]
  );

  const handleConfirmResetTree = () => {
    bstRef.current.clear();
    setTreeVersion((v) => v + 1);
    setLastInsertResult(null);
    setLastInsertedUsn(null);
    setSearchResult(null);
    setLastSearchComparisons(null);
    setDeleteResult(null);
    setFreezeResult(null);
    clearAllHighlights();
    setShowResetModal(false);
    pushToast('info', 'BST Cleared', 'All student records removed. The tree is now empty (root = null).');
    logActivity('RESET', 'Cleared all nodes. BST reset to empty state.');
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F2F6FC] text-[#0B192C]">
      {/* Toast Notifications */}
      <div
        className="fixed bottom-4 right-4 z-50 flex flex-col gap-2.5 w-[calc(100%-2rem)] max-w-sm pointer-events-none"
        aria-live="polite"
      >
        {toasts.map((toast) => {
          const styles =
            toast.type === 'success'
              ? 'bg-[#0B192C] border-emerald-500/50 text-white'
              : toast.type === 'error'
              ? 'bg-rose-950 border-rose-500/60 text-white'
              : toast.type === 'warning'
              ? 'bg-amber-950 border-amber-400/60 text-white'
              : 'bg-[#0B192C] border-blue-400/50 text-white';

          const Icon =
            toast.type === 'success'
              ? CheckCircle2
              : toast.type === 'error'
              ? AlertCircle
              : toast.type === 'warning'
              ? AlertTriangle
              : Info;

          const iconColor =
            toast.type === 'success'
              ? 'text-emerald-400'
              : toast.type === 'error'
              ? 'text-rose-400'
              : toast.type === 'warning'
              ? 'text-amber-300'
              : 'text-blue-400';

          return (
            <div
              key={toast.id}
              className={`pointer-events-auto bst-toast-enter rounded-xl border px-4 py-3 shadow-xl backdrop-blur-md flex items-start gap-2.5 ${styles}`}
            >
              <Icon className={`w-4.5 h-4.5 shrink-0 mt-0.5 ${iconColor}`} />
              <div className="flex-1 min-w-0">
                <p className="text-xs font-bold leading-snug">{toast.title}</p>
                {toast.detail && (
                  <p className="mt-0.5 text-[11px] text-slate-300 leading-relaxed">
                    {toast.detail}
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={() => dismissToast(toast.id)}
                className="p-0.5 rounded hover:bg-white/10 text-slate-400 hover:text-white cursor-pointer"
                aria-label="Dismiss notification"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          );
        })}
      </div>

      {/* University Dashboard Header */}
      <header className="bg-gradient-to-br from-[#071222] via-[#0B192C] to-[#132C52] text-white border-b border-white/10 shadow-md">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-5">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-blue-500 to-blue-700 border border-blue-300/30 shadow-lg shadow-blue-900/40 flex items-center justify-center shrink-0">
                <GraduationCap className="w-6.5 h-6.5 text-white" />
              </div>
              <div>
                <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight leading-tight">
                  Student Record Management System
                </h1>
                <p className="text-xs sm:text-sm text-blue-200 font-medium mt-0.5">
                  Binary Search Tree – Dynamic Student Database
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2.5">
              <span className="hidden md:inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white/10 border border-white/15 text-xs font-medium text-blue-100">
                <span
                  className={`w-2 h-2 rounded-full ${
                    stats.totalNodes === 0 ? 'bg-amber-400' : 'bg-emerald-400'
                  }`}
                />
                {stats.totalNodes === 0
                  ? 'Empty BST (root = null)'
                  : `Live BST Active (${stats.totalNodes} Node${stats.totalNodes === 1 ? '' : 's'})`}
              </span>
              <button
                type="button"
                disabled={stats.totalNodes === 0}
                onClick={() => setShowResetModal(true)}
                className="px-3 py-2 rounded-xl bg-white/10 hover:bg-rose-600/80 border border-white/15 hover:border-rose-400/50 text-xs font-semibold text-white transition flex items-center gap-1.5 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                title="Clear all records and reset BST"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Reset Tree
              </button>
            </div>
          </div>

          {/* Info Section explaining BST organization */}
          <div className="mt-4 rounded-xl bg-white/8 border border-white/12 px-4 py-2.5 flex items-start sm:items-center gap-2.5 text-xs text-slate-200">
            <Info className="w-4 h-4 text-blue-300 shrink-0 mt-0.5 sm:mt-0" />
            <p className="leading-relaxed">
              Student records are dynamically allocated as nodes and organized strictly by their unique positive integer{' '}
              <span className="font-mono font-semibold text-white">USN</span> using Binary Search Tree properties:{' '}
              <span className="font-mono font-semibold text-blue-200">
                Left Subtree USN &lt; Parent USN &lt; Right Subtree USN
              </span>
              . No sample data is preloaded — every record is inserted manually and processed on the live tree structure.
            </p>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-[1440px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
        {/* A. Dashboard Statistics */}
        <StatsBar stats={stats} lastSearchComparisons={lastSearchComparisons} />

        {/* B/C/D Forms + G Dynamic BST Visualization */}
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
          <div className="xl:col-span-4 space-y-5">
            <InsertStudentCard
              onInsert={handleInsert}
              lastInsertResult={lastInsertResult}
            />
            <SearchDeleteCard
              activeTab={searchDeleteTab}
              setActiveTab={setSearchDeleteTab}
              onSearch={handleSearch}
              onDelete={handleDelete}
              onFreeze={handleFreeze}
              onUnfreeze={handleUnfreeze}
              frozenUsn={stats.frozenUsn}
              frozenName={stats.frozenName}
              searchResult={searchResult}
              deleteResult={deleteResult}
              freezeResult={freezeResult}
            />
          </div>

          <div className="xl:col-span-8">
            <BSTVisualizer
              layout={layout}
              highlightedUsn={highlightedUsn}
              searchPath={searchPath}
              lastInsertedUsn={lastInsertedUsn}
              rangeMatchUsns={rangeMatchUsns}
              traversalHighlightUsn={traversalHighlightUsn}
              traversalVisitedOrder={traversalVisitedOrder}
              hasActiveHighlight={hasActiveHighlight}
              onClearHighlights={clearAllHighlights}
              onQuickSearch={handleSearch}
              onQuickDelete={handleDelete}
              onQuickFreeze={handleFreeze}
              onQuickUnfreeze={handleUnfreeze}
              frozenUsn={stats.frozenUsn}
            />
          </div>
        </div>

        {/* F. Range Search & H. Tree Traversal */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <RangeSearchCard
            onRangeSearch={handleRangeSearch}
            rangeResult={rangeResult}
            onClearRange={() => setRangeResult(null)}
            onSelectUsn={(usn) => handleSearch(usn)}
          />
          <TraversalCard
            activeTraversal={activeTraversal}
            traversalSequence={traversalSequence}
            traversalStepIndex={traversalStepIndex}
            isPlaying={isPlayingTraversal}
            isEmpty={stats.totalNodes === 0}
            onRunTraversal={handleRunTraversal}
            onTogglePlay={handleTogglePlayTraversal}
            onResetPlayback={handleResetPlayback}
            onSelectStep={(idx) => {
              setIsPlayingTraversal(false);
              setTraversalStepIndex(idx);
            }}
          />
        </div>

        {/* E. Display All Students (Inorder Traversal Table) */}
        <StudentsTable
          students={inorderStudents}
          highlightedUsn={highlightedUsn}
          frozenUsn={stats.frozenUsn}
          onSearchUsn={(usn) => handleSearch(usn)}
          onDeleteUsn={(usn) => handleDelete(usn)}
          onFreezeUsn={(usn) => handleFreeze(usn)}
          onUnfreezeUsn={(usn) => handleUnfreeze(usn)}
        />

        {/* Operation History Log (real runtime operations only) */}
        <section className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
          <div className="px-5 py-3 bg-slate-50 border-b border-slate-200/80 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs font-bold text-[#0B192C]">
              <History className="w-4 h-4 text-slate-500" />
              Operation Activity Log
            </div>
            {activityLog.length > 0 && (
              <button
                type="button"
                onClick={() => setActivityLog([])}
                className="text-[11px] font-medium text-slate-500 hover:text-rose-600 transition cursor-pointer"
              >
                Clear log
              </button>
            )}
          </div>
          {activityLog.length === 0 ? (
            <p className="px-5 py-4 text-xs text-slate-400">
              Operations you perform (Insert, Search, Delete, Range Search, Traversal) will be logged here in real time.
            </p>
          ) : (
            <ul className="divide-y divide-slate-100 max-h-44 overflow-y-auto text-xs">
              {activityLog.map((entry) => (
                <li key={entry.id} className="px-5 py-2.5 flex items-center gap-3">
                  <span className="font-mono text-[10px] text-slate-400 shrink-0 tabular-nums">
                    {entry.time}
                  </span>
                  <span
                    className={`px-1.5 py-0.5 rounded font-mono text-[10px] font-bold shrink-0 ${
                      entry.type === 'INSERT'
                        ? 'bg-emerald-50 text-emerald-700'
                        : entry.type === 'DELETE'
                        ? 'bg-rose-50 text-rose-700'
                        : entry.type === 'SEARCH'
                        ? 'bg-blue-50 text-blue-700'
                        : entry.type === 'RANGE'
                        ? 'bg-sky-50 text-sky-700'
                        : entry.type === 'REJECTED' || entry.type === 'BLOCKED'
                        ? 'bg-amber-50 text-amber-800'
                        : entry.type === 'FREEZE'
                        ? 'bg-cyan-100 text-cyan-800'
                        : entry.type === 'UNFREEZE'
                        ? 'bg-teal-50 text-teal-800'
                        : 'bg-slate-100 text-slate-700'
                    }`}
                  >
                    {entry.type}
                  </span>
                  <span className="text-slate-700 truncate">{entry.summary}</span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </main>

      {/* Footer */}
      <footer className="mt-6 border-t border-slate-200/80 bg-white">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
          <span>Student Record Management System Using Binary Search Tree (BST)</span>
          <span className="font-mono text-[11px] text-slate-400">
            StudentNode {'{'} usn, name, cgpa, left, right {'}'} • Dynamic In-Memory Tree
          </span>
        </div>
      </footer>

      {/* Reset Tree Confirmation Modal */}
      {showResetModal && (
        <div
          className="fixed inset-0 z-50 bg-[#071222]/60 backdrop-blur-xs flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="reset-modal-title"
        >
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-md w-full p-6 bst-panel-fade">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-rose-50 border border-rose-200 flex items-center justify-center shrink-0">
                <Trash2 className="w-5 h-5 text-rose-600" />
              </div>
              <div>
                <h3 id="reset-modal-title" className="text-base font-bold text-[#0B192C]">
                  Reset Binary Search Tree?
                </h3>
                <p className="mt-1 text-sm text-slate-600 leading-relaxed">
                  This will permanently remove all <span className="font-mono font-bold">{stats.totalNodes}</span> student node{stats.totalNodes === 1 ? '' : 's'} and reset the BST back to an empty tree (<span className="font-mono">root = null</span>).
                </p>
              </div>
            </div>
            <div className="mt-6 flex justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setShowResetModal(false)}
                className="px-4 py-2 rounded-xl border border-slate-200 hover:bg-slate-50 text-xs font-semibold text-slate-700 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmResetTree}
                className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-xs font-semibold text-white cursor-pointer"
              >
                Clear All Records
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
