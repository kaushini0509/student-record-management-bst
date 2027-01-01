import React, { useState } from 'react';
import {
  UserPlus,
  Search,
  Trash2,
  AlertCircle,
  CheckCircle2,
  ArrowRight,
  GitFork,
  Snowflake,
  Unlock
} from 'lucide-react';
import { validateUsn, validateStudentName, validateCgpa } from '../bst/validation.js';

export function InsertStudentCard({ onInsert, lastInsertResult }) {
  const [usn, setUsn] = useState('');
  const [name, setName] = useState('');
  const [cgpa, setCgpa] = useState('');
  const [errors, setErrors] = useState({});

  const handleSubmit = (e) => {
    e.preventDefault();
    const nextErrors = {};

    const usnCheck = validateUsn(usn, 'USN');
    if (!usnCheck.valid) nextErrors.usn = usnCheck.error;

    const nameCheck = validateStudentName(name);
    if (!nameCheck.valid) nextErrors.name = nameCheck.error;

    const cgpaCheck = validateCgpa(cgpa);
    if (!cgpaCheck.valid) nextErrors.cgpa = cgpaCheck.error;

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    const result = onInsert(usnCheck.value, nameCheck.value, cgpaCheck.value);
    if (result?.success) {
      setUsn('');
      setName('');
      setCgpa('');
    } else if (result?.reason === 'duplicate') {
      setErrors({ usn: `USN ${usnCheck.value} already exists in the BST.` });
    }
  };

  return (
    <section
      id="insert-student"
      className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden"
    >
      <div className="px-5 py-3.5 bg-[#0B192C] text-white flex items-center gap-2.5">
        <div className="w-8 h-8 rounded-lg bg-blue-500/20 border border-blue-400/30 flex items-center justify-center">
          <UserPlus className="w-4 h-4 text-blue-300" />
        </div>
        <div>
          <h2 className="text-sm font-bold tracking-tight">Insert Student</h2>
          <p className="text-[11px] text-slate-300">
            Dynamically allocate &amp; insert a new BST node
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} noValidate className="p-5 space-y-3.5">
        <div>
          <label
            htmlFor="insert-usn"
            className="block text-xs font-semibold text-slate-700 mb-1"
          >
            USN <span className="text-slate-400 font-normal">(Positive Integer)</span>
          </label>
          <input
            id="insert-usn"
            type="text"
            inputMode="numeric"
            placeholder="Enter unique positive integer USN"
            value={usn}
            onChange={(e) => {
              setUsn(e.target.value);
              if (errors.usn) setErrors((prev) => ({ ...prev, usn: undefined }));
            }}
            className={`w-full rounded-xl border px-3.5 py-2 text-sm font-mono bg-slate-50/70 focus:bg-white focus:outline-none focus:ring-2 transition ${
              errors.usn
                ? 'border-rose-400 focus:ring-rose-200'
                : 'border-slate-200 focus:border-blue-500 focus:ring-blue-100'
            }`}
          />
          {errors.usn && (
            <p className="mt-1 text-[11px] font-medium text-rose-600 flex items-center gap-1">
              <AlertCircle className="w-3 h-3 shrink-0" />
              {errors.usn}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="insert-name"
            className="block text-xs font-semibold text-slate-700 mb-1"
          >
            Student Name
          </label>
          <input
            id="insert-name"
            type="text"
            placeholder="Enter full student name"
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              if (errors.name) setErrors((prev) => ({ ...prev, name: undefined }));
            }}
            className={`w-full rounded-xl border px-3.5 py-2 text-sm bg-slate-50/70 focus:bg-white focus:outline-none focus:ring-2 transition ${
              errors.name
                ? 'border-rose-400 focus:ring-rose-200'
                : 'border-slate-200 focus:border-blue-500 focus:ring-blue-100'
            }`}
          />
          {errors.name && (
            <p className="mt-1 text-[11px] font-medium text-rose-600 flex items-center gap-1">
              <AlertCircle className="w-3 h-3 shrink-0" />
              {errors.name}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="insert-cgpa"
            className="block text-xs font-semibold text-slate-700 mb-1"
          >
            CGPA <span className="text-slate-400 font-normal">(0.00 – 10.00)</span>
          </label>
          <input
            id="insert-cgpa"
            type="text"
            inputMode="decimal"
            placeholder="Enter CGPA between 0 and 10"
            value={cgpa}
            onChange={(e) => {
              setCgpa(e.target.value);
              if (errors.cgpa) setErrors((prev) => ({ ...prev, cgpa: undefined }));
            }}
            className={`w-full rounded-xl border px-3.5 py-2 text-sm font-mono bg-slate-50/70 focus:bg-white focus:outline-none focus:ring-2 transition ${
              errors.cgpa
                ? 'border-rose-400 focus:ring-rose-200'
                : 'border-slate-200 focus:border-blue-500 focus:ring-blue-100'
            }`}
          />
          {errors.cgpa && (
            <p className="mt-1 text-[11px] font-medium text-rose-600 flex items-center gap-1">
              <AlertCircle className="w-3 h-3 shrink-0" />
              {errors.cgpa}
            </p>
          )}
        </div>

        <button
          type="submit"
          className="w-full py-2.5 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 active:scale-[0.99] text-white text-sm font-semibold shadow-sm shadow-blue-600/20 flex items-center justify-center gap-2 transition cursor-pointer"
        >
          <UserPlus className="w-4 h-4" />
          Insert Student
        </button>

        {lastInsertResult && lastInsertResult.success && (
          <div className="rounded-xl bg-emerald-50 border border-emerald-200/80 p-3 text-xs text-emerald-900 bst-panel-fade">
            <div className="flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
              <div className="min-w-0">
                <p className="font-semibold leading-snug">{lastInsertResult.message}</p>
                <p className="mt-1 text-[11px] font-mono text-emerald-700 flex items-center flex-wrap gap-1">
                  <span>Path:</span>
                  {lastInsertResult.path.map((u, idx) => (
                    <React.Fragment key={`${u}-${idx}`}>
                      <span className="px-1.5 py-0.5 rounded bg-white border border-emerald-200">
                        {u}
                      </span>
                      {idx < lastInsertResult.path.length - 1 && (
                        <ArrowRight className="w-3 h-3 text-emerald-500" />
                      )}
                    </React.Fragment>
                  ))}
                  <span className="ml-1 text-emerald-600">
                    ({lastInsertResult.comparisons} comp)
                  </span>
                </p>
              </div>
            </div>
          </div>
        )}

        {lastInsertResult && !lastInsertResult.success && lastInsertResult.reason === 'frozen' && (
          <div className="rounded-xl bg-cyan-50 border border-cyan-300 p-3 text-xs text-cyan-950 bst-panel-fade">
            <div className="flex items-start gap-2">
              <Snowflake className="w-4 h-4 text-cyan-700 shrink-0 mt-0.5" />
              <div className="min-w-0">
                <p className="font-bold text-cyan-900">Insertion Blocked (Frozen Node)</p>
                <p className="mt-0.5 leading-snug">{lastInsertResult.message}</p>
                <p className="mt-1 text-[11px] font-mono text-cyan-800 flex items-center flex-wrap gap-1">
                  <span>Stopped at:</span>
                  {lastInsertResult.path.map((u, idx) => (
                    <React.Fragment key={`${u}-${idx}`}>
                      <span
                        className={`px-1.5 py-0.5 rounded border ${
                          u === lastInsertResult.frozenUsn
                            ? 'bg-cyan-600 text-white border-cyan-600 font-bold'
                            : 'bg-white border-cyan-200'
                        }`}
                      >
                        {u}
                      </span>
                      {idx < lastInsertResult.path.length - 1 && (
                        <ArrowRight className="w-3 h-3 text-cyan-500" />
                      )}
                    </React.Fragment>
                  ))}
                </p>
              </div>
            </div>
          </div>
        )}
      </form>
    </section>
  );
}

export function SearchDeleteCard({
  activeTab,
  setActiveTab,
  onSearch,
  onDelete,
  onFreeze,
  onUnfreeze,
  frozenUsn,
  frozenName,
  searchResult,
  deleteResult,
  freezeResult
}) {
  const [searchUsn, setSearchUsn] = useState('');
  const [deleteUsn, setDeleteUsn] = useState('');
  const [freezeUsn, setFreezeUsn] = useState('');
  const [searchError, setSearchError] = useState('');
  const [deleteError, setDeleteError] = useState('');
  const [freezeError, setFreezeError] = useState('');

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const check = validateUsn(searchUsn, 'USN');
    if (!check.valid) {
      setSearchError(check.error);
      return;
    }
    setSearchError('');
    onSearch(check.value);
  };

  const handleDeleteSubmit = (e) => {
    e.preventDefault();
    const check = validateUsn(deleteUsn, 'USN');
    if (!check.valid) {
      setDeleteError(check.error);
      return;
    }
    setDeleteError('');
    const result = onDelete(check.value);
    if (result?.deleted) {
      setDeleteUsn('');
    }
  };

  const handleFreezeSubmit = (e) => {
    e.preventDefault();
    const check = validateUsn(freezeUsn, 'USN');
    if (!check.valid) {
      setFreezeError(check.error);
      return;
    }
    setFreezeError('');
    const result = onFreeze(check.value);
    if (result?.success) {
      setFreezeUsn('');
    }
  };

  return (
    <section
      id="search-delete-student"
      className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden"
    >
      {/* Tabs */}
      <div className="grid grid-cols-3 bg-slate-100/90 p-1 border-b border-slate-200/80 gap-0.5">
        <button
          type="button"
          onClick={() => setActiveTab('search')}
          className={`py-2 px-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1 transition cursor-pointer ${
            activeTab === 'search'
              ? 'bg-[#0B192C] text-white shadow-xs'
              : 'text-slate-600 hover:text-[#0B192C]'
          }`}
        >
          <Search className="w-3.5 h-3.5" />
          Search
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('delete')}
          className={`py-2 px-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1 transition cursor-pointer ${
            activeTab === 'delete'
              ? 'bg-[#0B192C] text-white shadow-xs'
              : 'text-slate-600 hover:text-[#0B192C]'
          }`}
        >
          <Trash2 className="w-3.5 h-3.5" />
          Delete
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('freeze')}
          className={`py-2 px-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1 transition cursor-pointer ${
            activeTab === 'freeze'
              ? 'bg-cyan-700 text-white shadow-xs'
              : 'text-slate-600 hover:text-cyan-800'
          }`}
        >
          <Snowflake className="w-3.5 h-3.5" />
          Freeze
        </button>
      </div>

      <div className="p-5">
        {activeTab === 'search' ? (
          <div className="space-y-3.5 bst-panel-fade">
            <form onSubmit={handleSearchSubmit} noValidate className="space-y-3">
              <div>
                <label
                  htmlFor="search-usn"
                  className="block text-xs font-semibold text-slate-700 mb-1"
                >
                  Search by USN
                </label>
                <div className="flex gap-2">
                  <input
                    id="search-usn"
                    type="text"
                    inputMode="numeric"
                    placeholder="Enter USN to search"
                    value={searchUsn}
                    onChange={(e) => {
                      setSearchUsn(e.target.value);
                      if (searchError) setSearchError('');
                    }}
                    className={`flex-1 min-w-0 rounded-xl border px-3.5 py-2 text-sm font-mono bg-slate-50/70 focus:bg-white focus:outline-none focus:ring-2 transition ${
                      searchError
                        ? 'border-rose-400 focus:ring-rose-200'
                        : 'border-slate-200 focus:border-blue-500 focus:ring-blue-100'
                    }`}
                  />
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-xl bg-[#0B192C] hover:bg-[#163156] text-white text-sm font-semibold flex items-center gap-1.5 transition shrink-0 cursor-pointer"
                  >
                    <Search className="w-4 h-4" />
                    Search
                  </button>
                </div>
                {searchError && (
                  <p className="mt-1 text-[11px] font-medium text-rose-600 flex items-center gap-1">
                    <AlertCircle className="w-3 h-3 shrink-0" />
                    {searchError}
                  </p>
                )}
              </div>
            </form>

            {searchResult ? (
              searchResult.found ? (
                <div className="rounded-xl bg-blue-50 border border-blue-200 p-3.5 text-xs bst-panel-fade">
                  <div className="flex items-center justify-between gap-2 pb-2 mb-2 border-b border-blue-200/70">
                    <span className="inline-flex items-center gap-1 font-bold text-blue-900">
                      <CheckCircle2 className="w-4 h-4 text-blue-600" />
                      Student Found
                    </span>
                    <span className="px-2 py-0.5 rounded-full bg-blue-600 text-white font-mono text-[10px] font-bold">
                      {searchResult.comparisons} comparison{searchResult.comparisons === 1 ? '' : 's'}
                    </span>
                  </div>
                  <dl className="grid grid-cols-2 gap-y-1.5 text-blue-950">
                    <dt className="text-blue-700 font-medium">USN</dt>
                    <dd className="font-mono font-bold text-right">{searchResult.node.usn}</dd>
                    <dt className="text-blue-700 font-medium">Student Name</dt>
                    <dd className="font-semibold text-right truncate" title={searchResult.node.name}>
                      {searchResult.node.name}
                    </dd>
                    <dt className="text-blue-700 font-medium">CGPA</dt>
                    <dd className="font-mono font-bold text-right tabular-nums">
                      {searchResult.node.cgpa.toFixed(2)}
                    </dd>
                  </dl>
                  <div className="mt-2.5 pt-2 border-t border-blue-200/70 flex items-center flex-wrap gap-1 text-[11px] font-mono text-blue-800">
                    <span className="font-semibold">Traversal:</span>
                    {searchResult.path.map((u, idx) => (
                      <React.Fragment key={`${u}-${idx}`}>
                        <span
                          className={`px-1.5 py-0.5 rounded border ${
                            u === searchResult.node.usn
                              ? 'bg-blue-600 text-white border-blue-600 font-bold'
                              : 'bg-white border-blue-200'
                          }`}
                        >
                          {u}
                        </span>
                        {idx < searchResult.path.length - 1 && (
                          <ArrowRight className="w-3 h-3 text-blue-400" />
                        )}
                      </React.Fragment>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="rounded-xl bg-amber-50 border border-amber-200 p-3.5 text-xs text-amber-900 bst-panel-fade">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 font-bold">
                      <AlertCircle className="w-4 h-4 text-amber-600" />
                      Student not found
                    </span>
                    <span className="px-2 py-0.5 rounded-full bg-amber-200/80 text-amber-950 font-mono text-[10px] font-bold">
                      {searchResult.comparisons} comparison{searchResult.comparisons === 1 ? '' : 's'}
                    </span>
                  </div>
                  <p className="mt-1 text-[11px] text-amber-800">
                    No student with USN <span className="font-mono font-bold">{searchResult.targetUsn}</span> exists in the BST.
                  </p>
                </div>
              )
            ) : (
              <p className="text-[11px] text-slate-400 bg-slate-50 border border-dashed border-slate-200 rounded-xl px-3 py-2.5">
                Searches traverse left (&lt;) or right (&gt;) from the root node and highlight the matched node in the SVG tree.
              </p>
            )}
          </div>
        ) : activeTab === 'delete' ? (
          <div className="space-y-3.5 bst-panel-fade">
            <form onSubmit={handleDeleteSubmit} noValidate className="space-y-3">
              <div>
                <label
                  htmlFor="delete-usn"
                  className="block text-xs font-semibold text-slate-700 mb-1"
                >
                  Delete by USN
                </label>
                <div className="flex gap-2">
                  <input
                    id="delete-usn"
                    type="text"
                    inputMode="numeric"
                    placeholder="Enter USN to delete"
                    value={deleteUsn}
                    onChange={(e) => {
                      setDeleteUsn(e.target.value);
                      if (deleteError) setDeleteError('');
                    }}
                    className={`flex-1 min-w-0 rounded-xl border px-3.5 py-2 text-sm font-mono bg-slate-50/70 focus:bg-white focus:outline-none focus:ring-2 transition ${
                      deleteError
                        ? 'border-rose-400 focus:ring-rose-200'
                        : 'border-slate-200 focus:border-rose-500 focus:ring-rose-100'
                    }`}
                  />
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-sm font-semibold flex items-center gap-1.5 transition shrink-0 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                    Delete
                  </button>
                </div>
                {deleteError && (
                  <p className="mt-1 text-[11px] font-medium text-rose-600 flex items-center gap-1">
                    <AlertCircle className="w-3 h-3 shrink-0" />
                    {deleteError}
                  </p>
                )}
              </div>
            </form>

            {deleteResult ? (
              deleteResult.deleted ? (
                <div className="rounded-xl bg-slate-50 border border-slate-200 p-3.5 text-xs bst-panel-fade">
                  <div className="flex items-center gap-1.5 font-bold text-[#0B192C]">
                    <GitFork className="w-4 h-4 text-rose-600" />
                    <span>{deleteResult.caseLabel}</span>
                    {deleteResult.wasRoot && (
                      <span className="ml-auto px-1.5 py-0.5 rounded bg-amber-100 text-amber-800 text-[10px] font-bold">
                        Root Node
                      </span>
                    )}
                  </div>
                  <p className="mt-1.5 text-slate-600 leading-relaxed">
                    {deleteResult.message}
                  </p>
                </div>
              ) : (
                <div className="rounded-xl bg-amber-50 border border-amber-200 p-3 text-xs text-amber-900 flex items-center gap-2 bst-panel-fade">
                  <AlertCircle className="w-4 h-4 text-amber-600 shrink-0" />
                  <span className="font-semibold">{deleteResult.message}</span>
                </div>
              )
            ) : (
              <div className="text-[11px] text-slate-500 bg-slate-50 border border-dashed border-slate-200 rounded-xl px-3 py-2.5 space-y-1">
                <p className="font-semibold text-slate-700">Handles all 3 BST deletion cases:</p>
                <p>• Case 1: Leaf Node — removed directly</p>
                <p>• Case 2: One Child — promoted into parent link</p>
                <p>• Case 3: Two Children — replaced by inorder successor</p>
              </div>
            )}
          </div>
        ) : (
          <div className="space-y-3.5 bst-panel-fade">
            {frozenUsn !== null ? (
              <div className="rounded-xl bg-cyan-50 border border-cyan-300 p-3.5 text-xs space-y-2.5">
                <div className="flex items-start gap-2">
                  <Snowflake className="w-4 h-4 text-cyan-700 shrink-0 mt-0.5" />
                  <div className="min-w-0">
                    <p className="font-bold text-cyan-950">
                      1 Node Currently Frozen (Max Reached)
                    </p>
                    <p className="mt-0.5 text-cyan-800 leading-snug">
                      USN <span className="font-mono font-bold">{frozenUsn}</span> ({frozenName}) is locked. Further insertions to this node or its subtree are blocked.
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onUnfreeze(frozenUsn)}
                  className="w-full py-2 px-3 rounded-xl bg-cyan-700 hover:bg-cyan-800 text-white text-xs font-semibold flex items-center justify-center gap-1.5 transition cursor-pointer"
                >
                  <Unlock className="w-3.5 h-3.5" />
                  Unfreeze USN {frozenUsn}
                </button>
              </div>
            ) : (
              <form onSubmit={handleFreezeSubmit} noValidate className="space-y-3">
                <div>
                  <label
                    htmlFor="freeze-usn"
                    className="block text-xs font-semibold text-slate-700 mb-1"
                  >
                    Freeze a Node by USN <span className="text-slate-400 font-normal">(Max 1 node)</span>
                  </label>
                  <div className="flex gap-2">
                    <input
                      id="freeze-usn"
                      type="text"
                      inputMode="numeric"
                      placeholder="Enter USN to freeze"
                      value={freezeUsn}
                      onChange={(e) => {
                        setFreezeUsn(e.target.value);
                        if (freezeError) setFreezeError('');
                      }}
                      className={`flex-1 min-w-0 rounded-xl border px-3.5 py-2 text-sm font-mono bg-slate-50/70 focus:bg-white focus:outline-none focus:ring-2 transition ${
                        freezeError
                          ? 'border-rose-400 focus:ring-rose-200'
                          : 'border-slate-200 focus:border-cyan-500 focus:ring-cyan-100'
                      }`}
                    />
                    <button
                      type="submit"
                      className="px-4 py-2 rounded-xl bg-cyan-700 hover:bg-cyan-800 text-white text-sm font-semibold flex items-center gap-1.5 transition shrink-0 cursor-pointer"
                    >
                      <Snowflake className="w-4 h-4" />
                      Freeze
                    </button>
                  </div>
                  {freezeError && (
                    <p className="mt-1 text-[11px] font-medium text-rose-600 flex items-center gap-1">
                      <AlertCircle className="w-3 h-3 shrink-0" />
                      {freezeError}
                    </p>
                  )}
                </div>
              </form>
            )}

            {freezeResult && (
              <div
                className={`rounded-xl border p-3 text-xs flex items-start gap-2 bst-panel-fade ${
                  freezeResult.success
                    ? 'bg-cyan-50/70 border-cyan-200 text-cyan-950'
                    : 'bg-amber-50 border-amber-200 text-amber-900'
                }`}
              >
                {freezeResult.success ? (
                  <CheckCircle2 className="w-4 h-4 text-cyan-700 shrink-0 mt-0.5" />
                ) : (
                  <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                )}
                <span className="leading-snug">{freezeResult.message}</span>
              </div>
            )}

            {!freezeResult && frozenUsn === null && (
              <p className="text-[11px] text-slate-500 bg-slate-50 border border-dashed border-slate-200 rounded-xl px-3 py-2.5 leading-relaxed">
                Freezing locks <span className="font-semibold text-slate-700">1 node</span> in the BST so no further insertions (direct children or descendants) can pass through or attach to it. Unfreeze anytime to resume insertions.
              </p>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
