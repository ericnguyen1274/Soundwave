import { useState, useMemo } from "react";
import { Play, Pause, Loader2, Search, ArrowUpDown, Star } from "lucide-react";
import { TopBar } from "./topbar.jsx";
import PlaylistMenuButton from "./playlistmenu.jsx";

const allSongs = [
  { title: "I Wanna Be Yo..", artist: "Maneskin", album: "Teatro d'ira", duration: "4:08", color: "#6a3fa0" },
  { title: "Fix You", artist: "Coldplay", album: "A Head Full of Dreams", duration: "4:57", color: "#1a2740" },
  { title: "Perfect", artist: "One Direction", album: "Made In The A.M.", duration: "3:16", color: "#0f2a4a" },
  { title: "Jumpman", artist: "Drake & Future", album: "What A Time To Be Alive", duration: "3:54", color: "#1a1a2e" },
  { title: "Cool For The S..", artist: "Demi Lovato", album: "Confident", duration: "2:32", color: "#3d6b8a" },
  { title: "Trap Queen", artist: "Fetty Wap", album: "658", duration: "1:35", color: "#5a5a3d" },
  { title: "Photograph", artist: "Ed Sheeran", album: "÷ (Divide)", duration: "5:12", color: "#7a5040" },
  { title: "Confident", artist: "Demi Lovato", album: "Confident", duration: "5:01", color: "#8a8a8a" },
  { title: "Thinking Out L..", artist: "Ed Sheeran", album: "÷ (Divide)", duration: "4:32", color: "#4a1f1a" },
  { title: "Wise Woman", artist: "Jason Mraz", album: "Know.", duration: "2:48", color: "#3b3b3b" },
  { title: "Better Days", artist: "One Republic", album: "Oh My My", duration: "3:15", color: "#8a7f6e" },
  { title: "Break Up Song", artist: "Little Mix", album: "Glory Days", duration: "3:24", color: "#1a1a1a" },
  { title: "Everybody Wants To Rule", artist: "Johnny Orlando", album: "Better Days", duration: "2:36", color: "#e2a37a" },
  { title: "Boxes", artist: "Goo Goo Dolls", album: "Miracle Pill", duration: "4:21", color: "#c9c9c9" },
];

function durationToSeconds(d) {
  const [m, s] = d.split(":").map(Number);
  return m * 60 + s;
}

export default function SongsView({
  isDark,
  topBarProps,
  onPlayTrack,
  currentTrack,
  isPlaying,
  resolvingTitle,
  favourites,
  onToggleFavourite,
  playlists,
  onAddToPlaylist,
  onCreatePlaylist,
}) {
  const [filter, setFilter] = useState("");
  const [sortBy, setSortBy] = useState("title"); // "title" | "duration"

  const filtered = useMemo(() => {
    const q = filter.trim().toLowerCase();
    let list = allSongs.filter((s) => !q || s.title.toLowerCase().includes(q) || s.artist.toLowerCase().includes(q));
    list = [...list].sort((a, b) =>
      sortBy === "duration" ? durationToSeconds(a.duration) - durationToSeconds(b.duration) : a.title.localeCompare(b.title)
    );
    return list;
  }, [filter, sortBy]);

  return (
    <div className="h-full min-h-0 overflow-hidden">
      <main className="px-8 py-7 h-full min-h-0 overflow-y-auto">
        <TopBar isDark={isDark} {...topBarProps} />

        <div className="flex items-center justify-between mb-5">
          <h1 className={`text-xl font-bold ${isDark ? "text-white" : "text-slate-800"}`}>All Songs</h1>
          <div className={`flex items-center gap-2 rounded-full px-3 py-1.5 ${isDark ? "bg-[#2a2a45]" : "bg-slate-100"}`}>
            <Search size={14} className="text-slate-400" />
            <input
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              placeholder="Lọc theo tên/nghệ sĩ..."
              className={`bg-transparent outline-none text-xs w-40 ${
                isDark ? "text-slate-300 placeholder:text-slate-500" : "text-slate-600 placeholder:text-slate-400"
              }`}
            />
          </div>
        </div>

        <div className="flex items-center text-[11px] text-slate-400 font-semibold uppercase px-2 mb-2">
          <span className="w-8">#</span>
          <button
            onClick={() => setSortBy("title")}
            className={`flex-1 flex items-center gap-1 text-left ${sortBy === "title" ? "text-[#ff4d8d]" : ""}`}
          >
            Title <ArrowUpDown size={11} />
          </button>
          <span className="w-40">Album</span>
          <button
            onClick={() => setSortBy("duration")}
            className={`w-16 text-right flex items-center justify-end gap-1 ${sortBy === "duration" ? "text-[#ff4d8d]" : ""}`}
          >
            Time <ArrowUpDown size={11} />
          </button>
        </div>

        <div className="flex flex-col">
          {filtered.map((s, i) => {
            const isCurrent = currentTrack?.title === s.title;
            const isResolving = resolvingTitle === s.title;
            return (
              <div
                key={s.title}
                onClick={() => onPlayTrack(s)}
                className={`flex items-center gap-3 py-2.5 px-2 -mx-2 rounded-xl cursor-pointer border-b ${
                  isDark ? "border-[#2a2a45] hover:bg-[#2a2a45]" : "border-slate-50 hover:bg-slate-50"
                } last:border-0`}
              >
                <span className="w-8 text-xs text-slate-400">{i + 1}</span>
                <div className="w-9 h-9 rounded-lg flex-shrink-0 flex items-center justify-center" style={{ background: s.color }}>
                  {isResolving ? (
                    <Loader2 size={12} className="text-white animate-spin" />
                  ) : isCurrent && isPlaying ? (
                    <Pause size={12} className="text-white" />
                  ) : isCurrent ? (
                    <Play size={12} className="text-white fill-white" />
                  ) : null}
                </div>
                <div className="flex-1 min-w-0">
                  <p className={`text-sm font-semibold truncate ${isCurrent ? "text-[#ff4d8d]" : isDark ? "text-slate-100" : "text-slate-800"}`}>
                    {s.title}
                  </p>
                  <p className="text-xs text-slate-400 truncate">{s.artist}</p>
                </div>
                <span className="w-40 text-xs text-slate-400 truncate">{s.album}</span>
                <span className="w-16 text-xs text-slate-400 text-right flex-shrink-0">{s.duration}</span>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onToggleFavourite(s);
                  }}
                  className="w-5 flex-shrink-0 flex items-center justify-center"
                >
                  <Star size={14} className={favourites?.[s.title] ? "fill-amber-400 text-amber-400" : "text-slate-300"} />
                </button>
                <PlaylistMenuButton
                  track={s}
                  playlists={playlists}
                  onAddToPlaylist={onAddToPlaylist}
                  onCreatePlaylist={onCreatePlaylist}
                  isDark={isDark}
                />
              </div>
            );
          })}
          {filtered.length === 0 && <p className="text-sm text-slate-400 text-center py-8">Không tìm thấy bài nào.</p>}
        </div>
      </main>
    </div>
  );
}