import React, { useState } from "react";
import { Play, Pause, Loader2, ChevronLeft, Disc, Star } from "lucide-react";
import { TopBar } from "./topbar.jsx";
import PlaylistMenuButton from "./playlistmenu.jsx";

const ARTISTS = [
  {
    name: "Maneskin",
    color: "linear-gradient(135deg,#6a3fa0,#2b2036)",
    tracks: [{ title: "I Wanna Be Your Slave", artist: "Maneskin", duration: "4:08", color: "#6a3fa0" }],
    albums: [{ title: "Teatro d'ira", year: "2021", color: "#6a3fa0" }],
  },
  {
    name: "Coldplay",
    color: "linear-gradient(135deg,#22314f,#0f2a4a)",
    tracks: [{ title: "Fix You", artist: "Coldplay", duration: "4:57", color: "#1a2740" }],
    albums: [{ title: "X&Y", year: "2005", color: "#22314f" }],
  },
  {
    name: "One Direction",
    color: "linear-gradient(135deg,#0f2a4a,#2a63c9)",
    tracks: [{ title: "Perfect", artist: "One Direction", duration: "3:16", color: "#0f2a4a" }],
    albums: [{ title: "Four", year: "2014", color: "#0f2a4a" }],
  },
  {
    name: "Ed Sheeran",
    color: "linear-gradient(135deg,#7a5040,#4a1f1a)",
    tracks: [
      { title: "Photograph", artist: "Ed Sheeran", duration: "5:12", color: "#7a5040" },
      { title: "Thinking Out Loud", artist: "Ed Sheeran", duration: "4:32", color: "#4a1f1a" },
    ],
    albums: [
      { title: "x", year: "2014", color: "#7a5040" },
      { title: "÷", year: "2017", color: "#4a1f1a" },
    ],
  },
  {
    name: "Demi Lovato",
    color: "linear-gradient(135deg,#3d6b8a,#8a8a8a)",
    tracks: [
      { title: "Cool For The Summer", artist: "Demi Lovato", duration: "2:32", color: "#3d6b8a" },
      { title: "Confident", artist: "Demi Lovato", duration: "5:01", color: "#8a8a8a" },
    ],
    albums: [{ title: "Confident", year: "2015", color: "#8a8a8a" }],
  },
  {
    name: "Fetty Wap",
    color: "linear-gradient(135deg,#5a5a3d,#22282f)",
    tracks: [{ title: "Trap Queen", artist: "Fetty Wap", duration: "1:35", color: "#5a5a3d" }],
    albums: [{ title: "Fetty Wap", year: "2015", color: "#5a5a3d" }],
  },
  {
    name: "Drake & Future",
    color: "linear-gradient(135deg,#1a1a2e,#3b2f28)",
    tracks: [{ title: "Jumpman", artist: "Drake & Future", duration: "3:54", color: "#1a1a2e" }],
    albums: [{ title: "What A Time To Be Alive", year: "2015", color: "#1a1a2e" }],
  },
  {
    name: "Johnny Orlando",
    color: "linear-gradient(135deg,#e2a37a,#4a3b4d)",
    tracks: [{ title: "Everybody Wants To Rule", artist: "Johnny Orlando", duration: "2:36", color: "#e2a37a" }],
    albums: [{ title: "Better Days", year: "2019", color: "#e2a37a" }],
  },
];

function ArtistAvatar({ artist, size = 56 }) {
  return (
    <div
      className="rounded-full flex items-center justify-center text-white font-bold flex-shrink-0 ring-2 ring-white shadow"
      style={{ background: artist.color, width: size, height: size, fontSize: size * 0.32 }}
    >
      {artist.name[0]}
    </div>
  );
}

function ArtistCard({ artist, onOpen, isDark }) {
  return (
    <div onClick={() => onOpen(artist)} className="flex flex-col items-center gap-3 cursor-pointer group">
      <div className="group-hover:scale-105 transition-transform">
        <ArtistAvatar artist={artist} size={96} />
      </div>
      <div className="text-center">
        <p className={`text-sm font-semibold ${isDark ? "text-slate-100" : "text-slate-800"}`}>{artist.name}</p>
        <p className="text-xs text-slate-400">{artist.tracks.length} track{artist.tracks.length > 1 ? "s" : ""}</p>
      </div>
    </div>
  );
}

function ArtistDetail({ artist, isDark, currentTrack, isPlaying, resolvingTitle, onPlayTrack, onBack }) {
  return (
    <div>
      <button
        onClick={onBack}
        className={`flex items-center gap-1 text-sm font-semibold mb-5 ${isDark ? "text-slate-300 hover:text-white" : "text-slate-500 hover:text-slate-800"}`}
      >
        <ChevronLeft size={16} /> All Artists
      </button>

      <div
        className="relative rounded-[24px] px-8 py-9 mb-8 overflow-hidden flex items-center gap-5 h-[160px]"
        style={{ background: artist.color }}
      >
        <ArtistAvatar artist={artist} size={72} />
        <div>
          <p className="text-white/70 text-xs font-semibold uppercase tracking-wide mb-1">Artist</p>
          <h1 className="text-white text-3xl font-extrabold">{artist.name}</h1>
        </div>
      </div>

      <h2 className={`text-lg font-bold mb-3 ${isDark ? "text-white" : "text-slate-800"}`}>Tracks</h2>
      <div className="flex flex-col mb-8">
        {artist.tracks.map((t, i) => {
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

      <h2 className={`text-lg font-bold mb-3 ${isDark ? "text-white" : "text-slate-800"}`}>Albums</h2>
      <div className="grid grid-cols-4 gap-4">
        {artist.albums.map((a) => (
          <div key={a.title} className="cursor-default">
            <div className="aspect-square rounded-2xl flex items-end p-3" style={{ background: a.color }}>
              <Disc size={18} className="text-white/70" />
            </div>
            <p className={`text-xs font-semibold mt-2 truncate ${isDark ? "text-slate-100" : "text-slate-800"}`}>{a.title}</p>
            <p className="text-[11px] text-slate-400">{a.year}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function ArtistsView({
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
  const [activeArtist, setActiveArtist] = useState(null);

  return (
    <div className="h-full min-h-0 overflow-y-auto px-8 py-7">
      <TopBar isDark={isDark} {...topBarProps} />

      {activeArtist ? (
        <ArtistDetail
          artist={activeArtist}
          isDark={isDark}
          currentTrack={currentTrack}
          isPlaying={isPlaying}
          resolvingTitle={resolvingTitle}
          onPlayTrack={onPlayTrack}
          onBack={() => setActiveArtist(null)}
        />
      ) : (
        <>
          <h1 className={`text-2xl font-extrabold mb-1 ${isDark ? "text-white" : "text-slate-800"}`}>Artist & Album Artist</h1>
          <p className="text-sm text-slate-400 mb-6">Tap an artist to see their tracks and albums.</p>

          <div className="grid grid-cols-5 gap-x-4 gap-y-8">
            {ARTISTS.map((a) => (
              <ArtistCard key={a.name} artist={a} onOpen={setActiveArtist} isDark={isDark} />
            ))}
          </div>
        </>
      )}
    </div>
  );
}