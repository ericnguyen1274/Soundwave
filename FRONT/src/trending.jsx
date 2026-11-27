import { useState, useEffect, useCallback, useRef } from "react";
import { Play, Pause, Loader2, Flame, AlertCircle, Eye, Star } from "lucide-react";
import { TopBar } from "./Topbar.jsx";
import PlaylistMenuButton from "./playlistmenu.jsx";
import { fetchTrendingMusic, formatTime } from "../youtube.js";

const TABS = [
  { key: "vn", label: "Viet Nam", regions: ["VN"] },
  { key: "fr", label: "France", regions: ["FR"] },
  { key: "usuk", label: "US - UK", regions: ["US", "GB"] },
  { key: "de", label: "Germany", regions: ["DE"] },
  { key: "latin", label: "Latino", regions: ["MX", "BR", "AR", "CO"] },
];

function formatViews(n) {
  if (n >= 1_000_000_000) return (n / 1_000_000_000).toFixed(1) + "B";
  if (n >= 1_000_000) return (n / 1_000_000).toFixed(1) + "M";
  if (n >= 1_000) return (n / 1_000).toFixed(1) + "K";
  return String(n);
}

export default function TrendingView({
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
  const [activeTab, setActiveTab] = useState("vn");
  const [tracks, setTracks] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const cacheRef = useRef({});

  const load = useCallback(
    async (tabKey) => {
      if (cacheRef.current[tabKey]) {
        setTracks(cacheRef.current[tabKey]);
        return;
      }
      setLoading(true);
      setError("");
      try {
        const tab = TABS.find((t) => t.key === tabKey);
        const fetched = await fetchTrendingMusic(tab.regions, null, 20);
        const sliced = fetched.slice(0, 15);
        cacheRef.current[tabKey] = sliced;
        setTracks(sliced);
      } catch (e) {
        setError(e.message || "Fail to find.");
      } finally {
        setLoading(false);
      }
    },
    []
  );

  useEffect(() => {
    load(activeTab);
  }, [activeTab, load]);


  return (
    <div className="h-full min-h-0 overflow-hidden">
      <main className="px-8 py-7 h-full min-h-0 overflow-y-auto">
        <TopBar isDark={isDark} {...topBarProps} />

        <div className="flex items-center gap-2 mb-5">
          <Flame size={20} className="text-[#ff4d8d]" />
          <h1 className={`text-xl font-bold ${isDark ? "text-white" : "text-slate-800"}`}>Trending Now</h1>
        </div>

        <div className="flex items-center gap-2 mb-6 flex-wrap">
          {TABS.map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-colors ${
                activeTab === tab.key
                  ? "bg-[#ff4d8d] text-white"
                  : isDark
                  ? "bg-[#2a2a45] text-slate-400 hover:text-slate-200"
                  : "bg-slate-100 text-slate-500 hover:text-slate-700"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {loading && (
          <div className="flex items-center gap-2 text-sm text-slate-400 py-6">
            <Loader2 size={16} className="animate-spin" /> Đang tải trending từ YouTube...
          </div>
        )}

        {!loading && error && (
          <div className="flex items-start gap-2 text-sm text-red-400 py-6">
            <AlertCircle size={16} className="mt-0.5 flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {!loading && !error && (
          <div className="flex flex-col">
            {tracks.map((t, i) => {
              const isCurrent = currentTrack?.title === t.title;
              const isResolving = resolvingTitle === t.title;
              return (
                <div
                  key={t.videoId}
                  onClick={() =>
                    onPlayTrack({
                      title: t.title,
                      artist: t.channelTitle,
                      videoId: t.videoId,
                      thumbnail: t.thumbnail,
                      color: "#6a3fa0",
                    })
                  }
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
                  {t.thumbnail ? (
                    <img src={t.thumbnail} alt="" className="w-11 h-11 rounded-lg object-cover flex-shrink-0" />
                  ) : (
                    <div className="w-11 h-11 rounded-lg flex-shrink-0 bg-slate-300" />
                  )}
                  <div className="flex-1 min-w-0">
                    <p
                      className={`text-sm font-semibold truncate ${
                        isCurrent ? "text-[#ff4d8d]" : isDark ? "text-slate-100" : "text-slate-800"
                      }`}
                    >
                      {t.title}
                    </p>
                    <p className="text-xs text-slate-400 truncate">{t.channelTitle}</p>
                  </div>
                  <div className="flex items-center gap-1.5 w-20 flex-shrink-0 text-slate-400">
                    {isResolving ? (
                      <Loader2 size={12} className="animate-spin" />
                    ) : isCurrent && isPlaying ? (
                      <Pause size={12} className="text-[#ff4d8d]" />
                    ) : isCurrent ? (
                      <Play size={12} className="text-[#ff4d8d] fill-[#ff4d8d]" />
                    ) : (
                      <Eye size={12} />
                    )}
                    <span className="text-xs">{formatViews(t.viewCount)}</span>
                  </div>
                  <span className="text-xs text-slate-400 w-10 text-right flex-shrink-0">
                    {formatTime(t.durationSeconds)}
                  </span>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onToggleFavourite({
                        title: t.title,
                        artist: t.channelTitle,
                        videoId: t.videoId,
                        thumbnail: t.thumbnail,
                        color: "#6a3fa0",
                      });
                    }}
                    className="w-5 flex-shrink-0 flex items-center justify-center"
                  >
                    <Star
                      size={14}
                      className={favourites?.[t.title] ? "fill-amber-400 text-amber-400" : "text-slate-300"}
                    />
                  </button>
                  <PlaylistMenuButton
                    track={{
                      title: t.title,
                      artist: t.channelTitle,
                      videoId: t.videoId,
                      thumbnail: t.thumbnail,
                      color: "#6a3fa0",
                    }}
                    playlists={playlists}
                    onAddToPlaylist={onAddToPlaylist}
                    onCreatePlaylist={onCreatePlaylist}
                    isDark={isDark}
                  />
                </div>
              );
            })}
            {tracks.length === 0 && <p className="text-sm text-slate-400 text-center py-8">Không có dữ liệu.</p>}
          </div>
        )}
      </main>
    </div>
  );
}