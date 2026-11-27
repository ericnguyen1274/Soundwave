import React from "react";
import { Search, RotateCcw, Trash2, X } from "lucide-react";
import { TopBar } from "./topbar.jsx";

function formatSearchedAt(ts) {
  if (!ts) return "—";
  const d = new Date(ts);
  const now = new Date();
  const sameDay = d.toDateString() === now.toDateString();
  return sameDay
    ? d.toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit" })
    : d.toLocaleDateString(undefined, { month: "short", day: "numeric" });
}

export default function HistoryView({ isDark, topBarProps, searchHistory, onSearchAgain, onRemoveHistoryItem, onClearHistory }) {
  const items = searchHistory || [];

  return (
    <div className="h-full min-h-0 overflow-y-auto px-8 py-7">
      <TopBar isDark={isDark} {...topBarProps} />

      <div className="flex items-center justify-between mb-1">
        <h1 className={`text-2xl font-extrabold ${isDark ? "text-white" : "text-slate-800"}`}>Search History</h1>
        {items.length > 0 && (
          <button
            onClick={onClearHistory}
            className="text-xs font-semibold text-slate-400 hover:text-[#ff4d8d] flex items-center gap-1 transition-colors"
          >
            <Trash2 size={13} /> Clear all
          </button>
        )}
      </div>
      <p className="text-sm text-slate-400 mb-6">
        {items.length ? `${items.length} recent search${items.length > 1 ? "es" : ""}.` : "What you search for shows up here."}
      </p>

      {items.length === 0 ? (
        <div
          className={`rounded-2xl border border-dashed py-16 flex flex-col items-center gap-2 ${
            isDark ? "border-[#2a2a45] text-slate-500" : "border-slate-200 text-slate-400"
          }`}
        >
          <Search size={28} className="opacity-40" />
          <p className="text-sm">No searches yet.</p>
        </div>
      ) : (
        <table className="w-full border-collapse">
          <thead>
            <tr className={`text-[11px] uppercase tracking-wide text-slate-400 border-b ${isDark ? "border-[#2a2a45]" : "border-slate-100"}`}>
              <th className="text-left font-semibold py-2 w-10">#</th>
              <th className="text-left font-semibold py-2">Query</th>
              <th className="text-left font-semibold py-2 w-28">Results</th>
              <th className="text-left font-semibold py-2 w-24">Searched</th>
              <th className="w-16 py-2"></th>
            </tr>
          </thead>
          <tbody>
            {items.map((h, i) => (
              <tr
                key={`${h.query}-${h.searchedAt}`}
                className={`border-b transition-colors ${isDark ? "border-[#2a2a45] hover:bg-[#2a2a45]" : "border-slate-50 hover:bg-slate-50"} last:border-0`}
              >
                <td className="py-2.5 text-xs text-slate-400 align-middle">{String(i + 1).padStart(2, "0")}</td>
                <td className="py-2.5 align-middle">
                  <button
                    onClick={() => onSearchAgain(h.query)}
                    className={`text-sm font-semibold text-left truncate transition-colors ${
                      isDark ? "text-slate-100 hover:text-[#ff4d8d]" : "text-slate-800 hover:text-[#ff4d8d]"
                    }`}
                  >
                    {h.query}
                  </button>
                </td>
                <td className="py-2.5 text-xs text-slate-400 align-middle">
                  {h.resultsCount > 0 ? `${h.resultsCount} found` : "No results"}
                </td>
                <td className="py-2.5 text-xs text-slate-400 align-middle">{formatSearchedAt(h.searchedAt)}</td>
                <td className="py-2.5 align-middle">
                  <div className="flex items-center justify-end gap-3">
                    <button
                      onClick={() => onSearchAgain(h.query)}
                      className="text-slate-400 hover:text-[#ff4d8d] transition-colors"
                      title="Search again"
                    >
                      <RotateCcw size={14} />
                    </button>
                    <button
                      onClick={() => onRemoveHistoryItem(h.query)}
                      className="text-slate-400 hover:text-red-400 transition-colors"
                      title="Remove"
                    >
                      <X size={14} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}