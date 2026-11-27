import { useState } from "react";
import { Play, Pause, Loader2, ChevronLeft, Trash2, ListMusic, Pencil, Check, X, Star } from "lucide-react";
import { TopBar } from "./topbar.jsx";
import PlaylistMenuButton from "./playlistmenu.jsx";

export default function PlaylistsView({
  isDark,
  topBarProps,
  onPlayTrack,
  currentTrack,
  isPlaying,
  resolvingTitle,
  favourites,
  onToggleFavourite,
  playlists,
  onCreatePlaylist,
  onDeletePlaylist,
  onRenamePlaylist,
  onRemoveTrackFromPlaylist,
  onAddToPlaylist,
}) {
  const [selectedId, setSelectedId] = useState(null);
  const [newName, setNewName] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [editName, setEditName] = useState("");

  const selected = playlists.find((p) => p.id === selectedId);

  const handleCreate = () => {
    const name = newName.trim();
    if (!name) return;
    onCreatePlaylist(name);
    setNewName("");
  };

  const startEdit = (pl) => {
    setEditingId(pl.id);
    setEditName(pl.name);
  };

  const saveEdit = (id) => {
    const name = editName.trim();
    if (name) onRenamePlaylist(id, name);
    setEditingId(null);
  };

  return (
    <div className="h-full min-h-0 overflow-hidden">
      <main className="px-8 py-7 h-full min-h-0 overflow-y-auto">
        <TopBar isDark={isDark} {...topBarProps} />

        {!selected ? (
          <>
            <h1 className={`text-xl font-bold mb-6 ${isDark ? "text-white" : "text-slate-800"}`}>My Playlists</h1>

            <div className="flex items-center gap-2 mb-6">
              <input
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleCreate()}
                placeholder="Tên playlist mới..."
                className={`flex-1 rounded-full px-4 py-2.5 text-sm outline-none ${
                  isDark ? "bg-[#2a2a45] text-slate-200 placeholder:text-slate-500" : "bg-slate-100 text-slate-700 placeholder:text-slate-400"
                }`}
              />
              <button
                onClick={handleCreate}
                disabled={!newName.trim()}
                className="px-5 py-2.5 rounded-full bg-[#ff4d8d] text-white text-sm font-semibold disabled:opacity-50 disabled:cursor-not-allowed hover:bg-[#e03d7a] transition-colors flex-shrink-0"
              >
                Tạo playlist
              </button>
            </div>

            {playlists.length === 0 ? (
              <p className="text-sm text-slate-400 text-center py-12">
                Chưa có playlist nào. Bấm nút <ListMusic size={13} className="inline align-text-bottom" /> ở bất kỳ bài
                hát nào (Recent Play, Playing Tracks, Trending...) để tạo playlist mới ngay tại đó.
              </p>
            ) : (
              <div className="grid grid-cols-4 gap-5">
                {playlists.map((pl) => (
                  <div
                    key={pl.id}
                    onClick={() => setSelectedId(pl.id)}
                    className={`rounded-2xl overflow-hidden cursor-pointer group ${isDark ? "bg-[#20203a]" : "bg-slate-50"}`}
                  >
                    <div className="aspect-square relative flex items-center justify-center bg-gradient-to-br from-[#7c4de0] to-[#5b3df0] overflow-hidden">
                      {pl.tracks[0]?.thumbnail ? (
                        <img
                          src={pl.tracks[0].thumbnail}
                          alt=""
                          className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                      ) : (
                        <ListMusic size={32} className="text-white/60" />
                      )}
                    </div>
                    <div className="p-3">
                      <p className={`text-sm font-semibold truncate ${isDark ? "text-slate-100" : "text-slate-800"}`}>{pl.name}</p>
                      <p className="text-xs text-slate-400">{pl.tracks.length} bài</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </>
        ) : (
          <>
            <button
              onClick={() => setSelectedId(null)}
              className={`flex items-center gap-1 text-sm font-semibold mb-5 ${isDark ? "text-slate-300" : "text-slate-600"}`}
            >
              <ChevronLeft size={16} /> My Playlists
            </button>

            <div className="flex items-center justify-between mb-6">
              {editingId === selected.id ? (
                <div className="flex items-center gap-2">
                  <input
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && saveEdit(selected.id)}
                    autoFocus
                    className={`text-xl font-bold rounded-lg px-2 py-1 outline-none ${
                      isDark ? "bg-[#2a2a45] text-white" : "bg-slate-100 text-slate-800"
                    }`}
                  />
                  <button onClick={() => saveEdit(selected.id)} className="text-emerald-500">
                    <Check size={18} />
                  </button>
                  <button onClick={() => setEditingId(null)} className="text-slate-400">
                    <X size={18} />
                  </button>
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <h1 className={`text-xl font-bold ${isDark ? "text-white" : "text-slate-800"}`}>{selected.name}</h1>
                  <button onClick={() => startEdit(selected)} className="text-slate-400 hover:text-[#ff4d8d]">
                    <Pencil size={15} />
                  </button>
                </div>
              )}

              <button
                onClick={() => {
                  onDeletePlaylist(selected.id);
                  setSelectedId(null);
                }}
                className="flex items-center gap-1 text-xs font-semibold text-red-400 hover:text-red-500"
              >
                <Trash2 size={14} /> Xoá playlist
              </button>
            </div>

            {selected.tracks.length === 0 ? (
              <p className="text-sm text-slate-400 text-center py-12">Playlist đang trống.</p>
            ) : (
              <div className="flex flex-col">
                {selected.tracks.map((t, i) => {
                  const isCurrent = currentTrack?.title === t.title;
                  const isResolving = resolvingTitle === t.title;
                  return (
                    <div
                      key={t.title}
                      onClick={() => onPlayTrack(t)}
                      className={`flex items-center gap-4 py-3 px-2 -mx-2 rounded-xl cursor-pointer border-b ${
                        isDark ? "border-[#2a2a45] hover:bg-[#2a2a45]" : "border-slate-50 hover:bg-slate-50"
                      } last:border-0`}
                    >
                      <span
                        className={`w-6 text-sm font-bold text-center flex-shrink-0 ${
                          isCurrent ? "text-[#ff4d8d]" : isDark ? "text-slate-500" : "text-slate-400"
                        }`}
                      >
                        {i + 1}
                      </span>
                      <div className="w-11 h-11 rounded-lg flex-shrink-0 overflow-hidden" style={{ background: t.color || "#6a3fa0" }}>
                        {t.thumbnail && <img src={t.thumbnail} alt="" className="w-full h-full object-cover" />}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p
                          className={`text-sm font-semibold truncate ${
                            isCurrent ? "text-[#ff4d8d]" : isDark ? "text-slate-100" : "text-slate-800"
                          }`}
                        >
                          {t.title}
                        </p>
                        <p className="text-xs text-slate-400 truncate">{t.artist}</p>
                      </div>
                      {isResolving ? (
                        <Loader2 size={14} className="animate-spin text-slate-400 flex-shrink-0" />
                      ) : isCurrent && isPlaying ? (
                        <Pause size={14} className="text-[#ff4d8d] flex-shrink-0" />
                      ) : isCurrent ? (
                        <Play size={14} className="text-[#ff4d8d] fill-[#ff4d8d] flex-shrink-0" />
                      ) : null}
<button
                        onClick={(e) => {
                          e.stopPropagation();
                          onToggleFavourite(t);
                        }}
                        className="w-5 flex-shrink-0 flex items-center justify-center"
                        title="Add to favourites"
                      >
                        <Star
                          size={14}
                          className={favourites?.[t.title] ? "fill-amber-400 text-amber-400" : "text-slate-300"}
                        />
                      </button>
                      <PlaylistMenuButton
                        track={t}
                        playlists={playlists}
                        onAddToPlaylist={onAddToPlaylist}
                        onCreatePlaylist={onCreatePlaylist}
                        isDark={isDark}
                      />
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onRemoveTrackFromPlaylist(selected.id, t.title);
                        }}
                        className="text-slate-400 hover:text-red-400 flex-shrink-0"
                        title="Xoá khỏi playlist"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </>
        )}
      </main>
    </div>
  );
}