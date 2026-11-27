import React from "react";
import { Play, Pause, Loader2, Star, Heart } from "lucide-react";
import { TopBar } from "./topbar.jsx";
import PlaylistMenuButton from "./playlistmenu.jsx";

export default function FavouritesView({
  isDark,
  topBarProps,
  currentTrack,
  isPlaying,
  resolvingTitle,
  onPlayTrack,
  favourites,
  onToggleFavourite,
  playlists,
  onAddToPlaylist,
  onCreatePlaylist,
}) {
  const items = Object.values(favourites).sort((a, b) => (b.addedAt || 0) - (a.addedAt || 0));

  const toggleFav = (e, track) => {
    e.stopPropagation();
    onToggleFavourite(track);
  };

  return (
    <div className="h-full min-h-0 overflow-hidden">
      <main className="px-8 py-7 h-full min-h-0 overflow-y-auto">
        <TopBar isDark={isDark} {...topBarProps} />

        <div className="flex items-center justify-between mb-1">
          <h1 className={`text-2xl font-extrabold ${isDark ? "text-white" : "text-slate-800"}`}>
            <span className="flex items-center gap-2">
              <Heart size={22} className="text-[#ff4d8d] fill-[#ff4d8d]" />
              Favourites
            </span>
          </h1>
        </div>
        <p className="text-sm text-slate-400 mb-6">
          {items.length ? `${items.length} saved track${items.length > 1 ? "s" : ""}.` : "Star a track to save it here."}
        </p>

        {items.length === 0 ? (
          <div
            className={`rounded-2xl border border-dashed py-16 flex flex-col items-center gap-2 ${
              isDark ? "border-[#2a2a45] text-slate-500" : "border-slate-200 text-slate-400"
            }`}
          >
            <Star size={28} className="opacity-40" />
            <p className="text-sm">No favourites yet.</p>
          </div>
        ) : (
          <div className="flex flex-col">
            {items.map((t, i) => {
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
                  <div
                    className="w-11 h-11 rounded-lg flex-shrink-0 overflow-hidden flex items-center justify-center"
                    style={{ background: t.color || "#6a3fa0" }}
                  >
                    {t.thumbnail ? (
                      <img src={t.thumbnail} alt="" className="w-full h-full object-cover" />
                    ) : isResolving ? (
                      <Loader2 size={14} className="text-white animate-spin" />
                    ) : isCurrent && isPlaying ? (
                      <Pause size={14} className="text-white" />
                    ) : isCurrent ? (
                      <Play size={14} className="text-white fill-white" />
                    ) : null}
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
                  <span className="text-xs text-slate-400 w-10 text-right flex-shrink-0">{t.duration}</span>
                  <button onClick={(e) => toggleFav(e, t)} className="w-6 flex-shrink-0 flex items-center justify-center" title="Remove from favourites">
                    <Star
                      size={15}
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
                </div>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}

