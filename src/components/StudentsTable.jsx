import React from 'react';
import { Table2, Search, Trash2, ArrowUpNarrowWide, Snowflake, Unlock } from 'lucide-react';

export default function StudentsTable({
  students,
  highlightedUsn,
  frozenUsn,
  onSearchUsn,
  onDeleteUsn,
  onFreezeUsn,
  onUnfreezeUsn
}) {
  return (
    <section
      id="display-all-students"
      className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden"
    >
      <div className="px-5 py-4 bg-white border-b border-slate-200/80 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-[#0B192C] text-white flex items-center justify-center">
            <Table2 className="w-4 h-4" />
          </div>
          <div>
            <h2 className="text-base font-bold text-[#0B192C] tracking-tight">
              Display All Students
            </h2>
            <p className="text-xs text-slate-500">
              Generated directly via BST Inorder Traversal (<span className="font-mono text-slate-700">Left → Root → Right</span>) — no separate sorting used
            </p>
          </div>
        </div>
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 border border-blue-200 text-blue-800 text-xs font-semibold">
          <ArrowUpNarrowWide className="w-3.5 h-3.5" />
          {students.length} Record{students.length === 1 ? '' : 's'} (Ascending USN)
        </span>
      </div>

      {students.length === 0 ? (
        <div className="px-6 py-12 text-center">
          <p className="text-sm font-semibold text-slate-700">
            No student records in the database yet.
          </p>
          <p className="mt-1 text-xs text-slate-400">
            Records inserted through the form above will automatically appear here in ascending USN order via inorder traversal.
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200/80 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                <th className="py-3 px-5">USN</th>
                <th className="py-3 px-5">Student Name</th>
                <th className="py-3 px-5">CGPA</th>
                <th className="py-3 px-5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {students.map((student) => {
                const isHighlighted = highlightedUsn === student.usn;
                return (
                  <tr
                    key={student.nodeId}
                    className={`transition ${
                      isHighlighted
                        ? 'bg-blue-50/90'
                        : 'hover:bg-slate-50/80'
                    }`}
                  >
                    <td className="py-3 px-5 font-mono font-bold text-[#0B192C] tabular-nums whitespace-nowrap">
                      <span className="inline-flex items-center gap-2">
                        {student.usn}
                        {student.isRoot && (
                          <span className="px-1.5 py-0.5 rounded bg-amber-100 text-amber-800 border border-amber-200 text-[10px] font-sans font-bold uppercase">
                            Root
                          </span>
                        )}
                        {student.isFrozen && (
                          <span className="px-1.5 py-0.5 rounded bg-cyan-100 text-cyan-800 border border-cyan-300 text-[10px] font-sans font-bold uppercase inline-flex items-center gap-0.5">
                            <Snowflake className="w-2.5 h-2.5" />
                            Frozen
                          </span>
                        )}
                      </span>
                    </td>
                    <td className="py-3 px-5 font-medium text-slate-800">
                      {student.name}
                    </td>
                    <td className="py-3 px-5 font-mono font-semibold text-slate-700 tabular-nums whitespace-nowrap">
                      <span
                        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold border ${
                          student.cgpa >= 8.5
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                            : student.cgpa >= 6.5
                            ? 'bg-blue-50 text-blue-700 border-blue-200'
                            : 'bg-slate-100 text-slate-700 border-slate-200'
                        }`}
                      >
                        {student.cgpa.toFixed(2)}
                      </span>
                    </td>
                    <td className="py-3 px-5 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => onSearchUsn(student.usn)}
                          className="px-2.5 py-1.5 rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-700 text-xs font-semibold inline-flex items-center gap-1 transition cursor-pointer"
                          title={`Search and highlight USN ${student.usn}`}
                        >
                          <Search className="w-3 h-3" />
                          Search
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            student.isFrozen
                              ? onUnfreezeUsn(student.usn)
                              : onFreezeUsn(student.usn)
                          }
                          disabled={!student.isFrozen && frozenUsn !== null && frozenUsn !== student.usn}
                          className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1 transition cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
                            student.isFrozen
                              ? 'bg-cyan-600 hover:bg-cyan-700 text-white'
                              : 'bg-cyan-50 hover:bg-cyan-100 text-cyan-800'
                          }`}
                          title={
                            student.isFrozen
                              ? `Unfreeze USN ${student.usn}`
                              : frozenUsn !== null
                              ? `Only 1 node can be frozen at a time (USN ${frozenUsn} is frozen)`
                              : `Freeze USN ${student.usn}`
                          }
                        >
                          {student.isFrozen ? (
                            <>
                              <Unlock className="w-3 h-3" />
                              Unfreeze
                            </>
                          ) : (
                            <>
                              <Snowflake className="w-3 h-3" />
                              Freeze
                            </>
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteUsn(student.usn)}
                          className="px-2.5 py-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-semibold inline-flex items-center gap-1 transition cursor-pointer"
                          title={`Delete USN ${student.usn}`}
                        >
                          <Trash2 className="w-3 h-3" />
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
