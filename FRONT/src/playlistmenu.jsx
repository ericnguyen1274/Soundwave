import { useState, useRef, useEffect } from "react";
import { ListPlus, Plus, Check } from "lucide-react";

export default function PlaylistMenuButton({ track, playlists, onAddToPlaylist, onCreatePlaylist, isDark }) {
  const [open, setOpen] = useState(false);
  const [newName, setNewName] = useState("");
  const ref = useRef(null);

  useEffect(() => {
    function handleClickOutside(e) {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    }
    if (open) document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [open]);

  const isInPlaylist = (pl) => pl.tracks.some((t) => t.title === track.title);

  const handleCreate = () => {
    const name = newName.trim();
    if (!name) return;
    onCreatePlaylist(name, track);
    setNewName("");
    setOpen(false);
  };

  return (
    <div ref={ref} className="relative flex-shrink-0" onClick={(e) => e.stopPropagation()}>
      <button
        onClick={() => setOpen((o) => !o)}
        className="w-5 h-5 flex items-center justify-center text-slate-400 hover:text-[#ff4d8d]"
        title="Thêm vào playlist"
      >
        <ListPlus size={15} />
      </button>

      {open && (
        <div
          className={`absolute right-0 top-6 w-56 rounded-xl shadow-xl z-30 p-2 ${
            isDark ? "bg-[#2a2a45] border border-[#343456]" : "bg-white border border-slate-100"
          }`}
        >
          <p className="text-[10px] font-semibold uppercase px-2 py-1 text-slate-400">Thêm vào playlist</p>

          <div className="max-h-40 overflow-y-auto">
            {playlists.length === 0 && <p className="text-xs text-slate-400 px-2 py-2">Chưa có playlist nào.</p>}
            {playlists.map((pl) => {
              const added = isInPlaylist(pl);
              return (
                <button
                  key={pl.id}
                  onClick={() => onAddToPlaylist(pl.id, track)}
                  className={`w-full flex items-center justify-between gap-2 px-2 py-1.5 rounded-lg text-xs text-left ${
                    isDark ? "hover:bg-[#343456] text-slate-200" : "hover:bg-slate-50 text-slate-700"
                  }`}
                >
                  <span className="truncate">{pl.name}</span>
                  {added && <Check size={13} className="text-[#ff4d8d] flex-shrink-0" />}
                </button>
              );
            })}
          </div>

          <div className={`flex items-center gap-1 mt-1 pt-1 border-t ${isDark ? "border-[#343456]" : "border-slate-100"}`}>
            <input
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleCreate()}
              placeholder="Tạo playlist mới..."
              className={`flex-1 bg-transparent outline-none text-xs px-2 py-1.5 ${
                isDark ? "text-slate-200 placeholder:text-slate-500" : "text-slate-700 placeholder:text-slate-400"
              }`}
            />
            <button onClick={handleCreate} className="w-6 h-6 flex items-center justify-center text-[#ff4d8d] flex-shrink-0">
              <Plus size={15} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}