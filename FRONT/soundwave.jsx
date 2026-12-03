import React, { useState, useEffect, useRef } from "react";
import {
  Play,
  Pause,
  TrendingUp,
  User,
  Users,
  Radio,
  Star,
  BookOpen,
  ListMusic,
  Monitor,
  Calendar,
  ChevronRight,
  Headphones,
  Mic2,
  Lightbulb,
  Volume2,
  SkipBack,
  SkipForward,
  Shuffle,
  Repeat,
  Search,
  Bell,
  Moon,
  Sun,
  LogOut,
  Link,
  Loader2,
  AlertCircle,
  X,
  History,
  Library,
} from "lucide-react";
import LivestreamPlayer from "./src/livestream.jsx";
import { TopBar } from "./src/topbar.jsx";
import TrendingView from "./src/trending.jsx";
import AlbumsView from "./src/albums.jsx";
import SongsView from "./src/songs.jsx";
import GenresView from "./src/genres.jsx";
import ArtistsView from "./src/artists.jsx";
import FavouritesView from "./src/favourites.jsx";
import HistoryView from "./src/history.jsx";
import PlaylistsView from "./src/playlists.jsx";
import PlaylistMenuButton from "./src/playlistMenu.jsx";
import { loadYouTubeIframeApi, searchYoutubeTrack, formatTime } from "./youtube.js";

const navRecommend = [
  { key: "now-playing", icon: Play, label: "Now Playing" },
  { key: "trending", icon: TrendingUp, label: "Trending" },
  { key: "artist", icon: User, label: "Artist & Album Artist" },
  { key: "genres", icon: Users, label: "Genres" },
  { key: "live", icon: Radio, label: "Live Streaming" },
];

const navLibrary = [
  { icon: Star, label: "Favourites", key: "favourites" },
  { icon: Library, label: "My Playlists", key: "playlists" },
  { icon: BookOpen, label: "Album", key: "albums" },
  { icon: ListMusic, label: "Playlist", key: "songs" },
  { icon: History, label: "Search History", key: "history" },
  { icon: Monitor, label: "My Computer" },
  { icon: Calendar, label: "Years" },
];

const initialRecentPlay = [
  { title: "Wise Woman", artist: "Jason Mraz", duration: "2:48", color: "#3b3b3b" },
  { title: "Better Days", artist: "One Republic", duration: "3:15", color: "#8a7f6e" },
  { title: "Break Up Song", artist: "Little Mix", duration: "3:24", color: "#1a1a1a" },
  { title: "Everybody Wants To Rule", artist: "Johnny Orlando", duration: "2:36", color: "#e2a37a" },
  { title: "Boxes", artist: "Goo Goo Dolls", duration: "4:21", color: "#c9c9c9" },
];

const topArtists = ["#2b2036", "#22314f", "#3b2f28", "#4a3b4d", "#22282f", "#5c4a42"];

const genres = [
  { label: "Indie Pop", color: "linear-gradient(135deg,#1c1c1c,#3a3a3a)" },
  { label: "", color: "linear-gradient(135deg,#f3c6e8,#a7c7f0)" },
  { label: "", color: "linear-gradient(135deg,#2a63c9,#7fb0e8)" },
  { label: "", color: "linear-gradient(135deg,#f7c9d8,#f0e6f7)" },
  { label: "", color: "linear-gradient(135deg,#4fd0d8,#2a8fc9)" },
  { label: "", color: "linear-gradient(135deg,#e8895a,#2a2a4a)" },
];

const initialQueue = [
  { n: "01", title: "I Wanna Be Yo..", artist: "Maneskin", duration: "4:08", fav: false, color: "#6a3fa0" },
  { n: "02", title: "Fix You", artist: "Coldplay", duration: "4:57", fav: false, color: "#1a2740" },
  { n: "03", title: "Perfect", artist: "One Direction", duration: "3:16", fav: false, color: "#0f2a4a" },
  { n: "04", title: "Jumpman", artist: "Drake & Future", duration: "3:54", fav: true, color: "#1a1a2e" },
  { n: "05", title: "Cool For The S..", artist: "Demi Lovato", duration: "2:32", fav: false, color: "#3d6b8a" },
  { n: "06", title: "Trap Queen", artist: "Fetty Wap", duration: "1:35", fav: true, color: "#5a5a3d" },
  { n: "07", title: "Photograph", artist: "Ed Sheeran", duration: "5:12", fav: true, color: "#7a5040" },
  { n: "08", title: "Confident", artist: "Demi Lovato", duration: "5:01", fav: false, color: "#8a8a8a" },
  { n: "09", title: "Thinking Out L..", artist: "Ed Sheeran", duration: "4:32", fav: false, color: "#4a1f1a" },
];

function NavItem({ icon: Icon, label, active, onClick, isDark }) {
  return (
    <div
      onClick={onClick}
      className={`flex items-center gap-3 px-3 py-2.5 rounded-xl cursor-pointer transition-colors text-[14px] ${
        active
          ? "text-[#ff4d8d] font-semibold"
          : isDark
          ? "text-slate-400 hover:text-slate-300 font-medium"
          : "text-slate-400 hover:text-slate-600 font-medium"
      }`}
    >
      <Icon size={18} strokeWidth={2} />
      <span>{label}</span>
    </div>
  );
}

// Number of bars in the hero soundwave
const WAVE_BAR_COUNT = 28;

// Deterministic starting shape (used before playback starts / while idle)
function baseWaveHeights() {
  return Array.from({ length: WAVE_BAR_COUNT }, (_, i) => 8 + ((i * 37) % 34));
}

function NowPlayingView({
  isDark,
  recentPlay,
  queue,
  currentTrack,
  isPlaying,
  resolvingTitle,
  onPlayTrack,
  topBarProps,
  favourites,
  onToggleFavourite,
  playlists,
  onAddToPlaylist,
  onCreatePlaylist,
}) {
  const toggleFav = (e, track) => {
    e.stopPropagation();
    onToggleFavourite(track);
  };

  const heroTitle = currentTrack?.title || "I Wanna Be Your Slave";
  const heroArtist = currentTrack?.artist || "Maneskin";
  const heroThumbnail = currentTrack?.thumbnail || null;

  // --- Animated "reacting to the beat" soundwave -------------------------
  // The YouTube iframe API doesn't expose raw audio frequency data, so this
  // fakes a believable reactive wave: while playing, bar heights are nudged
  // toward new random targets on a short tick so the wave keeps moving
  // instead of just pulsing in place. While paused it settles back down.
  const [waveHeights, setWaveHeights] = useState(baseWaveHeights);

  useEffect(() => {
    if (!isPlaying) return;
    const tick = () => {
      setWaveHeights((prev) =>
        prev.map((h, i) => {
          const target = 6 + Math.round(Math.random() * 34);
          // ease toward the new target so it doesn't feel like static noise
          return Math.round(h + (target - h) * (0.4 + (i % 3) * 0.1));
        })
      );
    };
    const id = setInterval(tick, 140);
    return () => clearInterval(id);
  }, [isPlaying]);

  useEffect(() => {
    if (!isPlaying) {
      const id = setTimeout(() => setWaveHeights(baseWaveHeights()), 200);
      return () => clearTimeout(id);
    }
  }, [isPlaying]);

  return (
    <div className="grid grid-cols-[1fr_300px] gap-0 h-full min-h-0 overflow-hidden">
      <main className="px-8 py-7 h-full min-h-0 overflow-y-auto">
        <TopBar isDark={isDark} {...topBarProps} />

        <div
          onClick={() => currentTrack && onPlayTrack(currentTrack)}
          className="relative rounded-[24px] px-9 py-8 overflow-hidden mb-9 h-[230px] flex items-center flex-shrink-0 cursor-pointer bg-gradient-to-r from-[#8b5cf6] via-[#7c4de0] to-[#5b3df0]"
        >
          {/* Real video-poster background, cross-faded in behind the text once we
              have a thumbnail. Falls back to the plain gradient otherwise. */}
          {heroThumbnail && (
            <>
              <div
                className="absolute inset-0 bg-cover bg-center transition-opacity duration-500"
                style={{ backgroundImage: `url(${heroThumbnail})`, opacity: 0.55 }}
              />
              {/* Left-to-right fade so the title/artist text stays readable
                  over whatever the poster looks like. */}
              <div
                className="absolute inset-0"
                style={{
                  background:
                    "linear-gradient(90deg, rgba(91,61,240,0.98) 0%, rgba(91,61,240,0.9) 32%, rgba(91,61,240,0.35) 62%, rgba(91,61,240,0.05) 100%)",
                }}
              />
            </>
          )}

          <div className="relative z-10 max-w-[55%]">
            <h1 className="text-white text-3xl font-extrabold leading-tight mb-1 line-clamp-2">{heroTitle}</h1>
            <p className="text-white/70 text-sm mb-6">— {heroArtist}</p>
            <div className="flex items-end gap-[3px] h-10">
              {waveHeights.map((h, i) => (
                <span
                  key={i}
                  className="w-[6px] rounded-sm bg-white/70 transition-[height] duration-150 ease-out"
                  style={{
                    height: `${h}px`,
                    opacity: i % 3 === 0 ? 0.9 : 0.45,
                  }}
                />
              ))}
            </div>
          </div>

          {/* Real poster art, shown as a proper image (not just a color wash)
              on the right side, in the same arch silhouette the design used. */}
          <div className="absolute right-8 bottom-0 top-0 flex items-end">
            <div className="w-[230px] h-[230px] rounded-t-full overflow-hidden bg-gradient-to-b from-orange-200 to-orange-100">
              {heroThumbnail && (
                <img src={heroThumbnail} alt={heroTitle} className="w-full h-full object-cover" />
              )}
            </div>
          </div>

          <button className="absolute top-6 right-6 w-9 h-9 rounded-full bg-white/20 backdrop-blur flex items-center justify-center text-white">
            <Headphones size={16} />
          </button>
          <button className="absolute right-16 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white/20 backdrop-blur flex items-center justify-center text-white">
            <Mic2 size={16} />
          </button>
          <button className="absolute right-8 top-[38%] w-9 h-9 rounded-full bg-white flex items-center justify-center text-[#7c4de0]">
            <Lightbulb size={16} />
          </button>
        </div>

        <div className="grid grid-cols-[1fr_1.2fr] gap-10">
          <div>
            <h2 className={`text-lg font-bold ${isDark ? "text-white" : "text-slate-800"} mb-4`}>Recent Play</h2>
            <div className="flex flex-col">
              {recentPlay.map((s) => {
                const isCurrent = currentTrack?.title === s.title;
                const isResolving = resolvingTitle === s.title;
                return (
                  <div
                    key={s.title}
                    onClick={() => onPlayTrack(s)}
                    className={`flex items-center gap-3 py-2.5 border-b ${
                      isDark ? "border-[#2a2a45] hover:bg-[#2a2a45]" : "border-slate-50 hover:bg-slate-50"
                    } last:border-0 cursor-pointer rounded-lg px-1 -mx-1`}
                  >
                    <div className="relative w-10 h-10 rounded-lg flex-shrink-0 flex items-center justify-center overflow-hidden" style={{ background: s.color }}>
                      {s.thumbnail ? (
                        <img src={s.thumbnail} alt="" className="absolute inset-0 w-full h-full object-cover" />
                      ) : null}
                      {isResolving ? (
                        <Loader2 size={14} className="text-white animate-spin relative z-10" />
                      ) : isCurrent && isPlaying ? (
                        <Pause size={14} className="text-white relative z-10" />
                      ) : isCurrent ? (
                        <Play size={14} className="text-white fill-white relative z-10" />
                      ) : null}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className={`text-sm font-semibold truncate ${isCurrent ? "text-[#ff4d8d]" : isDark ? "text-slate-100" : "text-slate-800"}`}>
                        {s.title}
                      </p>
                      <p className="text-xs text-slate-400">{s.artist}</p>
                    </div>
                    <span className="text-xs text-slate-400">{s.duration}</span>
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
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-4">
              <h2 className={`text-lg font-bold ${isDark ? "text-white" : "text-slate-800"}`}>Top Artist</h2>
              <button className="text-xs font-semibold text-[#7c4de0] flex items-center gap-1">
                See All <ChevronRight size={14} />
              </button>
            </div>
            <div className="flex gap-3 mb-7">
              {topArtists.map((c, i) => (
                <div key={i} className="w-12 h-12 rounded-full ring-2 ring-white shadow flex-shrink-0 cursor-pointer" style={{ background: c }} />
              ))}
            </div>

            <div className="flex items-center justify-between mb-4">
              <h2 className={`text-lg font-bold ${isDark ? "text-white" : "text-slate-800"}`}>Discover Genre</h2>
              <button className="text-xs font-semibold text-[#7c4de0] flex items-center gap-1">
                See All <ChevronRight size={14} />
              </button>
            </div>
            <div className="grid grid-cols-3 gap-3">
              {genres.map((g, i) => (
                <div
                  key={i}
                  className="aspect-square rounded-2xl relative overflow-hidden flex items-end p-3 cursor-pointer"
                  style={{ background: g.color }}
                >
                  {g.label && (
                    <span className="text-white text-sm font-semibold flex items-center gap-1">
                      {g.label} <ChevronRight size={14} />
                    </span>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </main>

      <aside className={`border-l ${isDark ? "border-[#2a2a45]" : "border-slate-100"} px-6 py-7 flex flex-col h-full min-h-0 overflow-hidden`}>
        <div className="flex items-center justify-between mb-5 flex-shrink-0">
          <h2 className={`text-lg font-bold ${isDark ? "text-white" : "text-slate-800"}`}>Playing Tracks</h2>
          <ChevronRight size={16} className="text-slate-400" />
        </div>
        <div className="flex text-[11px] text-slate-400 font-semibold uppercase px-1 mb-2 flex-shrink-0">
          <span className="w-6">#</span>
          <span className="flex-1">Now Playing</span>
          <span>Duration</span>
        </div>
        <div className="flex flex-col overflow-y-auto -mx-1 flex-1 min-h-0">
          {queue.map((t) => {
            const isCurrent = currentTrack?.title === t.title;
            const isResolving = resolvingTitle === t.title;
            return (
              <div
                key={t.n}
                onClick={() => onPlayTrack(t)}
                className={`flex items-center gap-2 py-2 px-1 rounded-lg cursor-pointer ${
                  isCurrent ? (isDark ? "bg-[#2a1a3e]/60" : "bg-pink-50/60") : isDark ? "hover:bg-[#2a2a45]" : "hover:bg-slate-50"
                }`}
              >
                <span className="w-6 text-xs text-slate-400 flex items-center">
                  {isResolving ? (
                    <Loader2 size={12} className="text-[#ff4d8d] animate-spin" />
                  ) : isCurrent && isPlaying ? (
                    <Pause size={12} className="text-[#ff4d8d] fill-[#ff4d8d]" />
                  ) : isCurrent ? (
                    <Play size={12} className="text-[#ff4d8d] fill-[#ff4d8d]" />
                  ) : (
                    t.n
                  )}
                </span>
                <div className="w-9 h-9 rounded-lg flex-shrink-0 overflow-hidden" style={{ background: t.color }}>
                  {t.thumbnail && <img src={t.thumbnail} alt="" className="w-full h-full object-cover" />}
                </div>
                <div className="flex-1 min-w-0">
                  <p className={`text-[13px] font-semibold truncate ${isCurrent ? "text-[#ff4d8d]" : isDark ? "text-slate-100" : "text-slate-800"}`}>
                    {t.title}
                  </p>
                  <p className="text-[11px] text-slate-400">{t.artist}</p>
                </div>
                <span className="text-xs text-slate-400 w-9 text-right">{t.duration}</span>
                <button onClick={(e) => toggleFav(e, t)} className="w-5 flex-shrink-0">
                  <Star size={14} className={favourites?.[t.title] ? "fill-amber-400 text-amber-400" : "text-slate-300"} />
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
      </aside>
    </div>
  );
}

function LiveView({ isDark, topBarProps }) {
  const [streamUrl, setStreamUrl] = useState("");
  const [inputUrl, setInputUrl] = useState("");

  const handleConnect = () => {
    setStreamUrl(inputUrl.trim());
  };

  return (
    <div className="h-full min-h-0 overflow-hidden flex flex-col">
      <div className="px-8 py-7 flex flex-col min-h-0 flex-1 overflow-hidden">
        <TopBar isDark={isDark} {...topBarProps} />

        {/* HLS URL Input */}
        <div className="flex items-center gap-3 mb-5 flex-shrink-0">
          <div className={`flex-1 flex items-center gap-2 ${isDark ? "bg-[#2a2a45]" : "bg-slate-100"} rounded-full px-4 py-2.5`}>
            <Link size={16} className="text-slate-400 flex-shrink-0" />
            <input
              value={inputUrl}
              onChange={(e) => setInputUrl(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleConnect()}
              placeholder="Enter HLS stream URL (e.g. https://example.com/stream.m3u8)"
              className={`bg-transparent outline-none text-sm ${
                isDark ? "text-slate-300 placeholder:text-slate-500" : "text-slate-600 placeholder:text-slate-400"
              } w-full`}
            />
          </div>
          <button
            onClick={handleConnect}
            disabled={!inputUrl.trim()}
            className="px-5 py-2.5 rounded-full bg-[#ff4d8d] text-white text-sm font-semibold disabled:opacity-50 disabled:cursor-not-allowed hover:bg-[#e03d7a] transition-colors flex-shrink-0"
          >
            Ready to Watch ?
          </button>
        </div>

        {/* Video player */}
        <div className="flex-1 min-h-0 rounded-[24px] overflow-hidden">
          <LivestreamPlayer streamUrl={streamUrl} />
        </div>
      </div>
    </div>
  );
}

function PlayerBar({
  view,
  isDark,
  currentTrack,
  isPlaying,
  onTogglePlay,
  currentTime,
  duration,
  onSeek,
  volume,
  onVolumeChange,
  onSkip,
  playerError,
}) {
  const progressRef = useRef(null);
  const volumeRef = useRef(null);
  const draggingRef = useRef({ progress: false, volume: false });

  const getFraction = (e, el) => {
    if (!el) return 0;
    const rect = el.getBoundingClientRect();
    return Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
  };

  const handleProgressStart = (e) => {
    if (view === "live" || !duration) return;
    draggingRef.current.progress = true;
    const fraction = getFraction(e, progressRef.current);
    onSeek(fraction);
  };

  const handleVolumeStart = (e) => {
    draggingRef.current.volume = true;
    const fraction = getFraction(e, volumeRef.current);
    onVolumeChange(fraction);
  };

  const handleGlobalMove = (e) => {
    if (draggingRef.current.progress && duration) {
      const fraction = getFraction(e, progressRef.current);
      onSeek(fraction);
    }
    if (draggingRef.current.volume) {
      const fraction = getFraction(e, volumeRef.current);
      onVolumeChange(fraction);
    }
  };

  const handleGlobalUp = () => {
    draggingRef.current.progress = false;
    draggingRef.current.volume = false;
  };

  // Attach global mouse move/up listeners when dragging
  useEffect(() => {
    if (draggingRef.current.progress || draggingRef.current.volume) {
      window.addEventListener("mousemove", handleGlobalMove);
      window.addEventListener("mouseup", handleGlobalUp);
      return () => {
        window.removeEventListener("mousemove", handleGlobalMove);
        window.removeEventListener("mouseup", handleGlobalUp);
      };
    }
  }, [draggingRef.current.progress, draggingRef.current.volume, duration]);

  const title = view === "live" ? "Skylar Vox — Live" : currentTrack?.title || "Chưa phát bài nào";
  const subtitle = view === "live" ? "Acoustic covers till midnight" : currentTrack?.artist || "Bấm vào 1 bài hát để phát";
  const progressPct = view === "live" ? 100 : duration ? (currentTime / duration) * 100 : 0;

  return (
    <div className={`border-t ${isDark ? "border-[#2a2a45] bg-[#1a1a2e]" : "border-slate-100 bg-white"} px-8 py-4 flex items-center gap-6 flex-shrink-0 relative`}>
      {playerError && view !== "live" && (
        <div className="absolute -top-9 left-8 right-8 flex items-center gap-2 text-xs text-red-400 bg-red-50 dark:bg-red-950/40 px-3 py-1.5 rounded-lg">
          <AlertCircle size={12} className="flex-shrink-0" />
          <span className="truncate">{playerError}</span>
        </div>
      )}

      <div className="flex items-center gap-3 w-56 flex-shrink-0">
        {currentTrack?.thumbnail ? (
          <img src={currentTrack.thumbnail} alt="" className="w-11 h-11 rounded-lg object-cover flex-shrink-0" />
        ) : (
          <div className="w-11 h-11 rounded-lg flex-shrink-0" style={{ background: currentTrack?.color || "#6a3fa0" }} />
        )}
        <div className="min-w-0">
          <p className={`text-sm font-semibold ${isDark ? "text-white" : "text-slate-800"} truncate`}>{title}</p>
          <p className="text-xs text-slate-400 truncate">{subtitle}</p>
        </div>
      </div>

      <div className="flex-1 flex flex-col items-center gap-1 min-w-0">
        <div className={`flex items-center gap-5 ${isDark ? "text-slate-400" : "text-slate-500"}`}>
          <Shuffle size={16} className="cursor-pointer hover:text-[#ff4d8d]" />
          <SkipBack size={18} className="cursor-pointer hover:text-[#ff4d8d]" onClick={() => onSkip(-1)} />
          <button
            onClick={onTogglePlay}
            disabled={view !== "live" && !currentTrack}
            className="w-9 h-9 rounded-full bg-[#ff4d8d] flex items-center justify-center text-white disabled:opacity-40 disabled:cursor-not-allowed"
          >
            {isPlaying ? <Pause size={16} className="fill-white" /> : <Play size={16} className="fill-white ml-0.5" />}
          </button>
          <SkipForward size={18} className="cursor-pointer hover:text-[#ff4d8d]" onClick={() => onSkip(1)} />
          <Repeat size={16} className="cursor-pointer hover:text-[#ff4d8d]" />
        </div>
        <div className="flex items-center gap-2 w-full max-w-md">
          <span className="text-[11px] text-slate-400 w-8 text-right">{view === "live" ? "LIVE" : formatTime(currentTime)}</span>
          <div
            ref={progressRef}
            onMouseDown={view === "live" ? undefined : handleProgressStart}
            className={`flex-1 h-1.5 rounded-full ${isDark ? "bg-[#2a2a45]" : "bg-slate-100"} relative overflow-hidden ${
              view === "live" ? "" : "cursor-pointer"
            } group`}
          >
            <div className="absolute left-0 top-0 h-full rounded-full bg-[#ff4d8d] group-hover:bg-[#ff2d7a] transition-colors" style={{ width: `${progressPct}%` }} />
            <div
              className={`absolute top-1/2 -translate-y-1/2 w-3 h-3 rounded-full bg-white shadow-md border-2 border-[#ff4d8d] ${
                draggingRef.current.progress ? "scale-100" : "scale-0"
              } group-hover:scale-100 transition-transform`}
              style={{ left: `calc(${progressPct}% - 6px)` }}
            />
          </div>
          <span className="text-[11px] text-slate-400 w-8">{view === "live" ? "" : formatTime(duration)}</span>
        </div>
      </div>

      <div className="flex items-center gap-2 w-40 justify-end flex-shrink-0">
        <Volume2 size={16} className="text-slate-400" />
        <div
          ref={volumeRef}
          onMouseDown={handleVolumeStart}
          className={`w-20 h-1.5 rounded-full ${isDark ? "bg-[#2a2a45]" : "bg-slate-100"} relative overflow-hidden cursor-pointer group`}
        >
          <div className="absolute left-0 top-0 h-full rounded-full bg-[#ff4d8d] group-hover:bg-[#ff2d7a] transition-colors" style={{ width: `${volume}%` }} />
          <div
            className={`absolute top-1/2 -translate-y-1/2 w-3 h-3 rounded-full bg-white shadow-md border-2 border-[#ff4d8d] ${
              draggingRef.current.volume ? "scale-100" : "scale-0"
            } group-hover:scale-100 transition-transform`}
            style={{ left: `calc(${volume}% - 6px)` }}
          />
        </div>
      </div>
    </div>
  );
}

function readMigratedStorage(key) {
  const saved = window.localStorage.getItem(key);
  if (saved !== null) return saved;

  const legacyKey = key.replace(/^soundwave_/, "melodicity_");
  const legacySaved = window.localStorage.getItem(legacyKey);
  if (legacySaved !== null) {
    window.localStorage.setItem(key, legacySaved);
    window.localStorage.removeItem(legacyKey);
  }
  return legacySaved;
}

export default function Soundwave({ currentUser, onLogout }) {
  const [view, setView] = useState("now-playing");
  const [theme, setTheme] = useState("light");
  const isDark = theme === "dark";
  const toggleTheme = () => setTheme((prev) => (prev === "light" ? "dark" : "light"));

  // --- Track lists (state vi can cache videoId sau khi tim thay tren YouTube) ---
  const [recentPlay, setRecentPlay] = useState(initialRecentPlay);
  const [queue, setQueue] = useState(initialQueue);

  // --- Favourites (shared across every view, keyed by track title, persisted to localStorage) ---
  const favouritesStorageKey = currentUser ? `soundwave_favourites_${currentUser.id}` : "soundwave_favourites_guest";

  const [favourites, setFavourites] = useState(() => {
    if (typeof window === "undefined") return {};
    try {
      const saved = readMigratedStorage(favouritesStorageKey);
      if (saved) return JSON.parse(saved);
      // fallback: seed from initialQueue
      return Object.fromEntries(
        initialQueue.filter((t) => t.fav).map((t) => [t.title, { ...t, addedAt: Date.now() }])
      );
    } catch {
      return {};
    }
  });

  useEffect(() => {
    if (typeof window === "undefined") return;
    window.localStorage.setItem(favouritesStorageKey, JSON.stringify(favourites));
  }, [favourites, favouritesStorageKey]);

  function toggleFavourite(track) {
    if (!track) return;
    setFavourites((f) => {
      const next = { ...f };
      if (next[track.title]) {
        delete next[track.title];
      } else {
        next[track.title] = { ...track, addedAt: Date.now() };
      }
      return next;
    });
  }

  // --- Playlists rieng cua user (nhieu playlist, moi cai chua nhieu bai) ---
  // Luu vao localStorage de khong mat khi F5 - moi user tren cung 1 may co
  // playlist rieng vi key gan theo user id.
  const playlistsStorageKey = currentUser ? `soundwave_playlists_${currentUser.id}` : "soundwave_playlists_guest";

  const [playlists, setPlaylists] = useState(() => {
    if (typeof window === "undefined") return [];
    try {
      const saved = readMigratedStorage(playlistsStorageKey);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    if (typeof window === "undefined") return;
    window.localStorage.setItem(playlistsStorageKey, JSON.stringify(playlists));
  }, [playlists, playlistsStorageKey]);

  function createPlaylist(name, initialTrack) {
    const trimmed = name.trim();
    if (!trimmed) return null;
    const id =
      typeof crypto !== "undefined" && crypto.randomUUID
        ? crypto.randomUUID()
        : `pl_${Date.now()}_${Math.random().toString(36).slice(2)}`;
    setPlaylists((p) => [
      ...p,
      { id, name: trimmed, tracks: initialTrack ? [initialTrack] : [], createdAt: Date.now() },
    ]);
    return id;
  }

  function addTrackToPlaylist(playlistId, track) {
    if (!track) return;
    setPlaylists((p) =>
      p.map((pl) =>
        pl.id === playlistId && !pl.tracks.some((t) => t.title === track.title)
          ? { ...pl, tracks: [...pl.tracks, track] }
          : pl
      )
    );
  }

  function removeTrackFromPlaylist(playlistId, trackTitle) {
    setPlaylists((p) =>
      p.map((pl) => (pl.id === playlistId ? { ...pl, tracks: pl.tracks.filter((t) => t.title !== trackTitle) } : pl))
    );
  }

  function renamePlaylist(playlistId, name) {
    const trimmed = name.trim();
    if (!trimmed) return;
    setPlaylists((p) => p.map((pl) => (pl.id === playlistId ? { ...pl, name: trimmed } : pl)));
  }

  function deletePlaylist(playlistId) {
    setPlaylists((p) => p.filter((pl) => pl.id !== playlistId));
  }

  // --- Search history (most recent first, capped) ---
  const [searchHistory, setSearchHistory] = useState([]);

  function recordSearchHistory(query, resultsCount) {
    setSearchHistory((h) => {
      const filtered = h.filter((item) => item.query.toLowerCase() !== query.toLowerCase());
      return [{ query, resultsCount, searchedAt: Date.now() }, ...filtered].slice(0, 50);
    });
  }

  // --- Playback state ---
  const [currentTrack, setCurrentTrack] = useState(null);
  const [currentIndex, setCurrentIndex] = useState(-1);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(70);
  const [resolvingTitle, setResolvingTitle] = useState(null);
  const [playerError, setPlayerError] = useState("");

  const playerRef = useRef(null);
  const pollRef = useRef(null);
  const handleSkipRef = useRef(null);

  // --- Search state ---
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState([]);
  const [searching, setSearching] = useState(false);
  const [searchError, setSearchError] = useState("");

  // Khoi tao YouTube IFrame Player mot lan duy nhat (an di, chi giu tieng)
  useEffect(() => {
    let cancelled = false;
    loadYouTubeIframeApi().then((YT) => {
      if (cancelled) return;
      playerRef.current = new YT.Player("yt-audio-player", {
        height: "2",
        width: "2",
        playerVars: { autoplay: 0, controls: 0, disablekb: 1 },
        events: {
          onReady: (e) => {
            e.target.setVolume(volume);
          },
          onStateChange: (e) => {
            const YTState = window.YT.PlayerState;
            if (e.data === YTState.PLAYING) {
              setIsPlaying(true);
              setPlayerError("");
            } else if (e.data === YTState.PAUSED) {
              setIsPlaying(false);
            } else if (e.data === YTState.ENDED) {
              setIsPlaying(false);
              if (handleSkipRef.current) handleSkipRef.current(1);
            }
          },
          onError: () => {
            setIsPlaying(false);
            setPlayerError("Video này không phát được (bị chặn/riêng tư). Thử bài khác xem sao.");
          },
        },
      });
    });

    pollRef.current = setInterval(() => {
      const p = playerRef.current;
      if (p && p.getCurrentTime && p.getDuration) {
        const d = p.getDuration();
        if (d && isFinite(d)) {
          setCurrentTime(p.getCurrentTime());
          setDuration(d);
        }
      }
    }, 500);

    return () => {
      cancelled = true;
      if (pollRef.current) clearInterval(pollRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function playTrack(track) {
    setPlayerError("");
    setCurrentTrack(track);
    setCurrentTime(0);
    setDuration(0);

    const idx = queue.findIndex((q) => q.title === track.title);
    setCurrentIndex(idx);

    let videoId = track.videoId;

    if (!videoId) {
      setResolvingTitle(track.title);
      try {
        const results = await searchYoutubeTrack(`${track.title} ${track.artist} official audio`, 1);
        if (!results.length) {
          setPlayerError(`Không tìm thấy "${track.title}" trên YouTube.`);
          setResolvingTitle(null);
          return;
        }
        videoId = results[0].videoId;
        const thumbnail = results[0].thumbnail;

        setQueue((q) => q.map((item) => (item.title === track.title ? { ...item, videoId, thumbnail } : item)));
        setRecentPlay((r) => r.map((item) => (item.title === track.title ? { ...item, videoId, thumbnail } : item)));
        setCurrentTrack((prev) => (prev && prev.title === track.title ? { ...prev, videoId, thumbnail } : prev));
      } catch (e) {
        setPlayerError(e.message || "Lỗi tìm kiếm YouTube.");
        setResolvingTitle(null);
        return;
      }
      setResolvingTitle(null);
    }

    if (playerRef.current && playerRef.current.loadVideoById) {
      playerRef.current.loadVideoById(videoId);
    }
  }

  function handleTogglePlay() {
    const p = playerRef.current;
    if (!p || !currentTrack) return;
    const state = p.getPlayerState ? p.getPlayerState() : null;
    if (state === 1) p.pauseVideo();
    else p.playVideo();
  }

  function handleSkip(direction) {
    if (!queue.length) return;
    let idx = currentIndex;
    if (idx === -1) idx = direction > 0 ? -1 : 1;
    const next = (idx + direction + queue.length) % queue.length;
    playTrack(queue[next]);
  }
  handleSkipRef.current = handleSkip;

  function handleSeek(fraction) {
    const p = playerRef.current;
    if (!p || !duration) return;
    p.seekTo(fraction * duration, true);
    setCurrentTime(fraction * duration);
  }

  function handleVolumeChange(fraction) {
    const vol = Math.round(fraction * 100);
    setVolume(vol);
    if (playerRef.current) playerRef.current.setVolume(vol);
  }

  async function handleSearchSubmit(query) {
    if (!query.trim()) return;
    setSearchError("");
    setSearching(true);
    setSearchResults([]);
    try {
      const results = await searchYoutubeTrack(query, 8);
      setSearchResults(results);
      recordSearchHistory(query, results.length);
    } catch (e) {
      setSearchError(e.message || "Lỗi tìm kiếm YouTube.");
      recordSearchHistory(query, 0);
    } finally {
      setSearching(false);
    }
  }

  function handleSelectSearchResult(result) {
    playTrack({
      title: result.title,
      artist: result.channelTitle,
      color: "#6a3fa0",
      videoId: result.videoId,
      thumbnail: result.thumbnail,
    });
    setSearchResults([]);
    setSearchQuery("");
  }

  // Re-run a query straight from the Search History table
  function handleSearchAgain(query) {
    setSearchQuery(query);
    handleSearchSubmit(query);
  }

  function handleRemoveHistoryItem(query) {
    setSearchHistory((h) => h.filter((item) => item.query !== query));
  }

  function handleClearHistory() {
    setSearchHistory([]);
  }

  const topBarProps = {
    searchQuery,
    onSearchChange: setSearchQuery,
    onSearchSubmit: handleSearchSubmit,
    searching,
    searchResults,
    searchError,
    onSelectResult: handleSelectSearchResult,
    onCloseResults: () => {
      setSearchResults([]);
      setSearchError("");
    },
  };

  return (
    <div className={`h-screen w-full ${isDark ? "bg-[#0f0f1a]" : "bg-[#eef1fb]"} flex p-0 overflow-hidden`}>
      {/* YouTube player - an di, chi phat am thanh, khong hien video */}
      <div style={{ position: "fixed", width: 2, height: 2, left: -9999, top: -9999, overflow: "hidden", opacity: 0, pointerEvents: "none" }}>
        <div id="yt-audio-player" />
      </div>

      <div className={`w-full h-full ${isDark ? "bg-[#1a1a2e]" : "bg-[#fbfbfe]"} shadow-[0_20px_60px_-15px_rgba(30,20,90,0.15)] overflow-hidden grid grid-cols-[220px_1fr]`}>
        {/* Sidebar */}
        <aside className={`border-r ${isDark ? "border-[#2a2a45]" : "border-slate-100"} px-5 py-7 flex flex-col h-full min-h-0 overflow-y-auto`}>
          <div className="flex items-center gap-2 mb-9 px-1 flex-shrink-0">
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#7c5cff] to-[#4b2fd6] flex items-center justify-center text-white text-xs flex-shrink-0">
              ✦
            </div>
            <span className={`font-bold text-lg ${isDark ? "text-white" : "text-slate-800"}`}>
              Sound<span className="text-[#5b3df0]">wave</span>
            </span>
          </div>

          <p className="text-[11px] font-semibold tracking-wide text-slate-400 uppercase mb-2 px-3 flex-shrink-0">Recommend</p>
          <div className="flex flex-col gap-0.5 relative mb-7 flex-shrink-0">
            {navRecommend.map((item) => (
              <div key={item.key} className="relative">
                {view === item.key && (
                  <span className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-6 rounded-full bg-[#ff4d8d]" />
                )}
                <NavItem
                  icon={item.icon}
                  label={item.label}
                  active={view === item.key}
                  isDark={isDark}
                  onClick={() => (item.key ? setView(item.key) : null)}
                />
                {item.key === "live" && view === "live" && (
                  <span className="absolute right-2 top-1/2 -translate-y-1/2 text-[9px] font-bold bg-[#ff2d55] text-white px-1.5 py-0.5 rounded-full">LIVE</span>
                )}
              </div>
            ))}
          </div>

          <p className="text-[11px] font-semibold tracking-wide text-slate-400 uppercase mb-2 px-3 flex-shrink-0">My Library</p>
          <div className="flex flex-col gap-0.5 relative mb-7 flex-shrink-0">
            {navLibrary.map((item) => (
              <div key={item.label} className="relative">
                {item.key && view === item.key && (
                  <span className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-6 rounded-full bg-[#ff4d8d]" />
                )}
                <NavItem
                  icon={item.icon}
                  label={item.label}
                  active={item.key ? view === item.key : false}
                  isDark={isDark}
                  onClick={() => (item.key ? setView(item.key) : null)}
                />
              </div>
            ))}
          </div>

          <div className="mt-auto flex-shrink-0">
            <p className="text-[11px] font-semibold tracking-wide text-slate-400 uppercase mb-2 px-3">My Account</p>

            {currentUser && (
              <div className={`flex items-center gap-2 px-3 py-2 rounded-xl mb-2 ${isDark ? "bg-[#2a2a45]" : "bg-slate-100"}`}>
                <div className="w-7 h-7 rounded-full bg-gradient-to-br from-[#7c5cff] to-[#4b2fd6] flex items-center justify-center text-white text-[11px] font-bold flex-shrink-0">
                  {currentUser.name?.[0]?.toUpperCase() || "?"}
                </div>
                <div className="min-w-0 flex-1">
                  <p className={`text-xs font-semibold truncate ${isDark ? "text-slate-100" : "text-slate-800"}`}>{currentUser.name}</p>
                  <p className="text-[10px] text-slate-400 truncate">{currentUser.email}</p>
                </div>
              </div>
            )}

            <button
              onClick={toggleTheme}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-xl cursor-pointer transition-colors text-[14px] w-full ${
                isDark ? "text-amber-400 hover:text-amber-300 font-semibold" : "text-slate-400 hover:text-slate-600 font-medium"
              }`}
            >
              {isDark ? <Sun size={18} strokeWidth={2} /> : <Moon size={18} strokeWidth={2} />}
              <span>{isDark ? "Light Mode" : "Dark Mode"}</span>
            </button>

            {onLogout && (
              <button
                onClick={onLogout}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-xl cursor-pointer transition-colors text-[14px] w-full ${
                  isDark ? "text-slate-400 hover:text-red-400 font-medium" : "text-slate-400 hover:text-red-500 font-medium"
                }`}
              >
                <LogOut size={18} strokeWidth={2} />
                <span>Đăng xuất</span>
              </button>
            )}
          </div>
        </aside>

        {/* Content area */}
        <div className="grid grid-rows-[1fr_auto] h-full min-h-0 overflow-hidden">
          <div className="min-h-0 overflow-hidden">
            {view === "live" ? (
              <LiveView isDark={isDark} topBarProps={topBarProps} />
            ) : view === "trending" ? (
              <TrendingView
                isDark={isDark}
                topBarProps={topBarProps}
                currentTrack={currentTrack}
                isPlaying={isPlaying}
                resolvingTitle={resolvingTitle}
                onPlayTrack={playTrack}
                favourites={favourites}
                onToggleFavourite={toggleFavourite}
                playlists={playlists}
                onAddToPlaylist={addTrackToPlaylist}
                onCreatePlaylist={createPlaylist}
              />
            ) : view === "artist" ? (
              <ArtistsView
                isDark={isDark}
                topBarProps={topBarProps}
                currentTrack={currentTrack}
                isPlaying={isPlaying}
                resolvingTitle={resolvingTitle}
                onPlayTrack={playTrack}
                favourites={favourites}
                onToggleFavourite={toggleFavourite}
                playlists={playlists}
                onAddToPlaylist={addTrackToPlaylist}
                onCreatePlaylist={createPlaylist}
              />
            ) : view === "genres" ? (
              <GenresView
                isDark={isDark}
                topBarProps={topBarProps}
                currentTrack={currentTrack}
                isPlaying={isPlaying}
                resolvingTitle={resolvingTitle}
                onPlayTrack={playTrack}
                favourites={favourites}
                onToggleFavourite={toggleFavourite}
                playlists={playlists}
                onAddToPlaylist={addTrackToPlaylist}
                onCreatePlaylist={createPlaylist}
              />
            ) : view === "albums" ? (
              <AlbumsView
                isDark={isDark}
                topBarProps={topBarProps}
                currentTrack={currentTrack}
                isPlaying={isPlaying}
                resolvingTitle={resolvingTitle}
                onPlayTrack={playTrack}
                favourites={favourites}
                onToggleFavourite={toggleFavourite}
                playlists={playlists}
                onAddToPlaylist={addTrackToPlaylist}
                onCreatePlaylist={createPlaylist}
              />
            ) : view === "songs" ? (
              <SongsView
                isDark={isDark}
                topBarProps={topBarProps}
                currentTrack={currentTrack}
                isPlaying={isPlaying}
                resolvingTitle={resolvingTitle}
                onPlayTrack={playTrack}
                favourites={favourites}
                onToggleFavourite={toggleFavourite}
                playlists={playlists}
                onAddToPlaylist={addTrackToPlaylist}
                onCreatePlaylist={createPlaylist}
              />
            ) : view === "favourites" ? (
              <FavouritesView
                isDark={isDark}
                topBarProps={topBarProps}
                currentTrack={currentTrack}
                isPlaying={isPlaying}
                resolvingTitle={resolvingTitle}
                onPlayTrack={playTrack}
                favourites={favourites}
                onToggleFavourite={toggleFavourite}
                playlists={playlists}
                onAddToPlaylist={addTrackToPlaylist}
                onCreatePlaylist={createPlaylist}
              />
            ) : view === "playlists" ? (
              <PlaylistsView
                isDark={isDark}
                topBarProps={topBarProps}
                currentTrack={currentTrack}
                isPlaying={isPlaying}
                resolvingTitle={resolvingTitle}
                onPlayTrack={playTrack}
                favourites={favourites}
                onToggleFavourite={toggleFavourite}
                playlists={playlists}
                onCreatePlaylist={createPlaylist}
                onDeletePlaylist={deletePlaylist}
                onRenamePlaylist={renamePlaylist}
                onRemoveTrackFromPlaylist={removeTrackFromPlaylist}
                onAddToPlaylist={addTrackToPlaylist}
              />
            ) : view === "history" ? (
              <HistoryView
                isDark={isDark}
                topBarProps={topBarProps}
                searchHistory={searchHistory}
                onSearchAgain={handleSearchAgain}
                onRemoveHistoryItem={handleRemoveHistoryItem}
                onClearHistory={handleClearHistory}
              />
            ) : (
              <NowPlayingView
                isDark={isDark}
                recentPlay={recentPlay}
                queue={queue}
                currentTrack={currentTrack}
                isPlaying={isPlaying}
                resolvingTitle={resolvingTitle}
                onPlayTrack={playTrack}
                topBarProps={topBarProps}
                favourites={favourites}
                onToggleFavourite={toggleFavourite}
                playlists={playlists}
                onAddToPlaylist={addTrackToPlaylist}
                onCreatePlaylist={createPlaylist}
              />
            )}
          </div>
          <PlayerBar
            view={view}
            isDark={isDark}
            currentTrack={currentTrack}
            isPlaying={isPlaying}
            onTogglePlay={handleTogglePlay}
            currentTime={currentTime}
            duration={duration}
            onSeek={handleSeek}
            volume={volume}
            onVolumeChange={handleVolumeChange}
            onSkip={handleSkip}
            playerError={playerError}
          />
        </div>
      </div>
    </div>
  );
}