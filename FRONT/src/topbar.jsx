import { Search, Bell, X, Loader2, AlertCircle } from "lucide-react";

export function TopBar({
  isDark,
  searchQuery,
  onSearchChange,
  onSearchSubmit,
  searching,
  searchResults,
  searchError,
  onSelectResult,
  onCloseResults,
}) {
  const showDropdown = searching || searchError || (searchResults && searchResults.length > 0);

  return (
    <div className="relative mb-6 flex-shrink-0">
      <div className="flex items-center justify-between">
        <div className={`relative flex items-center gap-2 ${isDark ? "bg-[#2a2a45]" : "bg-slate-100"} rounded-full px-4 py-2 w-72`}>
          <Search size={16} className="text-slate-400 flex-shrink-0" />
          <input
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && onSearchSubmit(searchQuery)}
            placeholder="Search songs, artists, streams..."
            className={`bg-transparent outline-none text-sm ${isDark ? "text-slate-300 placeholder:text-slate-500" : "text-slate-500 placeholder:text-slate-400"} w-full`}
          />
          {searchQuery && (
            <button
              onClick={() => {
                onSearchChange("");
                onCloseResults();
              }}
              className="flex-shrink-0 text-slate-400 hover:text-slate-600"
            >
              <X size={14} />
            </button>
          )}
        </div>
        <div className="flex items-center gap-4">
          <Bell size={18} className="text-slate-400" />
          <div className="w-9 h-9 rounded-full bg-gradient-to-br from-orange-200 to-pink-200" />
        </div>
      </div>

      {showDropdown && (
        <div
          className={`absolute left-0 top-[calc(100%+8px)] w-96 max-h-80 overflow-y-auto rounded-2xl shadow-xl z-30 ${
            isDark ? "bg-[#1f1f38] border border-[#2a2a45]" : "bg-white border border-slate-100"
          }`}
        >
          {searching && (
            <div className="flex items-center gap-2 px-4 py-4 text-sm text-slate-400">
              <Loader2 size={14} className="animate-spin" /> Đang tìm trên YouTube...
            </div>
          )}
          {!searching && searchError && (
            <div className="flex items-start gap-2 px-4 py-3 text-sm text-red-400">
              <AlertCircle size={14} className="mt-0.5 flex-shrink-0" />
              <span>{searchError}</span>
            </div>
          )}
          {!searching &&
            !searchError &&
            searchResults.map((r) => (
              <div
                key={r.videoId}
                onClick={() => onSelectResult(r)}
                className={`flex items-center gap-3 px-4 py-2.5 cursor-pointer ${
                  isDark ? "hover:bg-[#2a2a45]" : "hover:bg-slate-50"
                }`}
              >
                {r.thumbnail ? (
                  <img src={r.thumbnail} alt="" className="w-9 h-9 rounded-lg object-cover flex-shrink-0" />
                ) : (
                  <div className="w-9 h-9 rounded-lg bg-slate-300 flex-shrink-0" />
                )}
                <div className="min-w-0">
                  <p className={`text-[13px] font-semibold truncate ${isDark ? "text-slate-100" : "text-slate-800"}`}>
                    {r.title}
                  </p>
                  <p className="text-[11px] text-slate-400 truncate">{r.channelTitle}</p>
                </div>
              </div>
            ))}
        </div>
      )}
    </div>
  );
}