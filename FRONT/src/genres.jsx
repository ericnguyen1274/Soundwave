import React, { useState } from "react";
import { Play, Pause, Loader2, ChevronLeft, ChevronRight, Disc3, Flame, Guitar, Globe2, Piano, Star } from "lucide-react";
import { TopBar } from "./topbar.jsx";
import PlaylistMenuButton from "./playlistmenu.jsx";

const GENRES = [
  {
    key: "pop",
    label: "Pop",
    tagline: "Hooks built to stick",
    icon: Disc3,
    gradient: "linear-gradient(135deg,#ff8fc0,#7c4de0)",
    tracks: [
      { title: "Levitating", artist: "Dua Lipa", duration: "3:23", color: "#7c2f6a" },
      { title: "Blinding Lights", artist: "The Weeknd", duration: "3:20", color: "#5a1f3d" },
      { title: "Watermelon Sugar", artist: "Harry Styles", duration: "2:54", color: "#c9556f" },
      { title: "Good 4 U", artist: "Olivia Rodrigo", duration: "2:58", color: "#8a3a5a" },
      { title: "As It Was", artist: "Harry Styles", duration: "2:47", color: "#a83c6b" },
      { title: "Cruel Summer", artist: "Taylor Swift", duration: "2:58", color: "#6e2f52" },
    ],
  },
  {
    key: "hiphop",
    label: "Hip-Hop",
    tagline: "Bars, bass, and beats",
    icon: Flame,
    gradient: "linear-gradient(135deg,#2a2a2a,#5b3df0)",
    tracks: [
      { title: "Jumpman", artist: "Drake & Future", duration: "3:54", color: "#1a1a2e" },
      { title: "Trap Queen", artist: "Fetty Wap", duration: "1:35", color: "#5a5a3d" },
      { title: "God's Plan", artist: "Drake", duration: "3:18", color: "#232323" },
      { title: "Sicko Mode", artist: "Travis Scott", duration: "5:12", color: "#3a2a4a" },
      { title: "HUMBLE.", artist: "Kendrick Lamar", duration: "2:57", color: "#292929" },
      { title: "Mo Bamba", artist: "Sheck Wes", duration: "3:03", color: "#402f2f" },
    ],
  },
  {
    key: "rock",
    label: "Rock",
    tagline: "Guitars turned way up",
    icon: Guitar,
    gradient: "linear-gradient(135deg,#e8895a,#2a2a4a)",
    tracks: [
      { title: "I Wanna Be Your Slave", artist: "Maneskin", duration: "4:08", color: "#6a3fa0" },
      { title: "Fix You", artist: "Coldplay", duration: "4:57", color: "#1a2740" },
      { title: "Do I Wanna Know?", artist: "Arctic Monkeys", duration: "4:32", color: "#2a2a2a" },
      { title: "Mr. Brightside", artist: "The Killers", duration: "3:42", color: "#3a1f1f" },
      { title: "Believer", artist: "Imagine Dragons", duration: "3:24", color: "#402020" },
      { title: "Zombie", artist: "The Cranberries", duration: "5:06", color: "#33402a" },
    ],
  },
  {
    key: "us-uk",
    label: "US-UK",
    tagline: "Charts from both sides",
    icon: Globe2,
    gradient: "linear-gradient(135deg,#2a63c9,#7fb0e8)",
    tracks: [
      { title: "Perfect", artist: "One Direction", duration: "3:16", color: "#0f2a4a" },
      { title: "Photograph", artist: "Ed Sheeran", duration: "5:12", color: "#7a5040" },
      { title: "Thinking Out Loud", artist: "Ed Sheeran", duration: "4:32", color: "#4a1f1a" },
      { title: "Better Days", artist: "One Republic", duration: "3:15", color: "#8a7f6e" },
      { title: "Confident", artist: "Demi Lovato", duration: "5:01", color: "#8a8a8a" },
      { title: "Everybody Wants To Rule", artist: "Johnny Orlando", duration: "2:36", color: "#e2a37a" },
    ],
  },
  {
    key: "latin",
    label: "Latin",
    tagline: "Ritmo that moves the room",
    icon: Piano,
    gradient: "linear-gradient(135deg,#f7c9d8,#4fd0d8)",
    tracks: [
      { title: "Despacito", artist: "Luis Fonsi", duration: "3:47", color: "#a83c6b" },
      { title: "Ojos Asi", artist: "Shakira", duration: "4:07", color: "#c9556f" },
      { title: "Danza Kuduro", artist: "Don Omar", duration: "3:24", color: "#7c2f6a" },
      { title: "La Bicicleta", artist: "Carlos Vives", duration: "4:03", color: "#5a1f3d" },
      { title: "Vivir Mi Vida", artist: "Marc Anthony", duration: "4:02", color: "#6e2f52" },
      { title: "Chantaje", artist: "Shakira", duration: "3:22", color: "#8a3a5a" },
    ],
  },
];

function GenreCard({ genre, onOpen, isDark }) {
  const Icon = genre.icon;
  return (
    <div
      onClick={() => onOpen(genre)}
      className="relative rounded-[22px] h-40 p-5 flex flex-col justify-between cursor-pointer overflow-hidden group"
      style={{ background: genre.gradient }}
    >
      <Icon size={22} className="text-white/80" />
      <div>
        <p className="text-white text-xl font-extrabold leading-tight">{genre.label}</p>
        <p className="text-white/70 text-xs mt-0.5">{genre.tagline}</p>
      </div>
      <div className="absolute -right-4 -bottom-6 w-28 h-28 rounded-full bg-white/10 group-hover:scale-110 transition-transform" />
    </div>
  );
}

function GenreDetail({ genre, isDark, currentTrack, isPlaying, resolvingTitle, onPlayTrack, onBack, favourites, onToggleFavourite, playlists, onAddToPlaylist, onCreatePlaylist }) {
  const Icon = genre.icon;
  return (
    <div>
      <button
        onClick={onBack}
        className={`flex items-center gap-1 text-sm font-semibold mb-5 ${isDark ? "text-slate-300 hover:text-white" : "text-slate-500 hover:text-slate-800"}`}
      >
        <ChevronLeft size={16} /> All Genres
      </button>

      <div
        className="relative rounded-[24px] px-8 py-9 mb-8 overflow-hidden flex items-end h-[160px]"
        style={{ background: genre.gradient }}
      >
        <Icon size={40} className="text-white/30 absolute right-8 top-8" />
        <div className="relative z-10">
          <p className="text-white/70 text-xs font-semibold uppercase tracking-wide mb-1">Genre</p>
          <h1 className="text-white text-3xl font-extrabold">{genre.label}</h1>
        </div>
      </div>

      <div className="flex flex-col">
        {genre.tracks.map((t, i) => {
          const isCurrent = currentTrack?.title === t.title;
          const isResolving = resolvingTitle === t.title;
          return (
            <div
              key={t.title}
              onClick={() => onPlayTrack(t)}
              className={`flex items-center gap-4 py-3 border-b ${
                isDark ? "border-[#2a2a45] hover:bg-[#2a2a45]" : "border-slate-50 hover:bg-slate-50"
              } last:border-0 cursor-pointer rounded-lg px-2 -mx-2`}
            >
              <span className="w-5 text-xs text-slate-400">{String(i + 1).padStart(2, "0")}</span>
              <div className="w-11 h-11 rounded-lg flex-shrink-0 flex items-center justify-center" style={{ background: t.color }}>
                {isResolving ? (
                  <Loader2 size={14} className="text-white animate-spin" />
                ) : isCurrent && isPlaying ? (
                  <Pause size={14} className="text-white" />
                ) : isCurrent ? (
                  <Play size={14} className="text-white fill-white" />
                ) : null}
              </div>
              <div className="flex-1 min-w-0">
                <p className={`text-sm font-semibold truncate ${isCurrent ? "text-[#ff4d8d]" : isDark ? "text-slate-100" : "text-slate-800"}`}>
                  {t.title}
                </p>
                <p className="text-xs text-slate-400">{t.artist}</p>
              </div>
              <span className="text-xs text-slate-400">{t.duration}</span>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onToggleFavourite(t);
                }}
                className="w-5 flex-shrink-0 flex items-center justify-center"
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
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default function GenresView({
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
  const [activeGenre, setActiveGenre] = useState(null);

  return (
    <div className="h-full min-h-0 overflow-y-auto px-8 py-7">
      <TopBar isDark={isDark} {...topBarProps} />

      {activeGenre ? (
<GenreDetail
            genre={activeGenre}
            isDark={isDark}
            currentTrack={currentTrack}
            isPlaying={isPlaying}
            resolvingTitle={resolvingTitle}
            onPlayTrack={onPlayTrack}
            onBack={() => setActiveGenre(null)}
            favourites={favourites}
            onToggleFavourite={onToggleFavourite}
            playlists={playlists}
            onAddToPlaylist={onAddToPlaylist}
            onCreatePlaylist={onCreatePlaylist}
          />
      ) : (
        <>
          <div className="flex items-center justify-between mb-1">
            <h1 className={`text-2xl font-extrabold ${isDark ? "text-white" : "text-slate-800"}`}>Genres</h1>
          </div>
          <p className="text-sm text-slate-400 mb-6">Pick a mood, we'll queue it up.</p>

          <div className="grid grid-cols-3 gap-4">
            {GENRES.map((g) => (
              <GenreCard key={g.key} genre={g} onOpen={setActiveGenre} isDark={isDark} />
            ))}
          </div>
        </>
      )}
    </div>
  );
}