import { useState } from "react";
import { Play, Pause, Loader2, ChevronDown, Disc3, Star } from "lucide-react";
import { TopBar } from "./topbar.jsx";
import PlaylistMenuButton from "./playlistmenu.jsx";

const albums = [
  {
    id: "a1",
    title: "÷ (Divide)",
    artist: "Ed Sheeran",
    year: 2017,
    color: "linear-gradient(135deg,#7a5040,#4a1f1a)",
    tracks: [
      { title: "Photograph", duration: "4:19" },
      { title: "Thinking Out L..", duration: "4:41" },
    ],
  },
  {
    id: "a2",
    title: "A Head Full of Dreams",
    artist: "Coldplay",
    year: 2015,
    color: "linear-gradient(135deg,#1a2740,#2a63c9)",
    tracks: [
      { title: "Fix You", duration: "4:54" },
      { title: "Adventure of a Lifetime", duration: "4:19" },
    ],
  },
  {
    id: "a3",
    title: "What A Time To Be Alive",
    artist: "Drake & Future",
    year: 2015,
    color: "linear-gradient(135deg,#1a1a2e,#3b3b3b)",
    tracks: [
      { title: "Jumpman", duration: "3:54" },
      { title: "Big Rings", duration: "4:23" },
    ],
  },
  {
    id: "a4",
    title: "Confident",
    artist: "Demi Lovato",
    year: 2015,
    color: "linear-gradient(135deg,#8a8a8a,#3d6b8a)",
    tracks: [
      { title: "Confident", duration: "3:44" },
      { title: "Cool For The S..", duration: "3:26" },
    ],
  },
  {
    id: "a5",
    title: "Glory Days",
    artist: "Little Mix",
    year: 2016,
    color: "linear-gradient(135deg,#1a1a1a,#5a5a3d)",
    tracks: [
      { title: "Break Up Song", duration: "3:24" },
      { title: "Touch", duration: "3:20" },
    ],
  },
  {
    id: "a6",
    title: "658 (Deluxe)",
    artist: "Fetty Wap",
    year: 2015,
    color: "linear-gradient(135deg,#5a5a3d,#2a2a4a)",
    tracks: [
      { title: "Trap Queen", duration: "3:31" },
      { title: "679", duration: "4:03" },
    ],
  },
];

export default function AlbumsView({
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
  const [expanded, setExpanded] = useState(null);

  return (
    <div className="h-full min-h-0 overflow-hidden">
      <main className="px-8 py-7 h-full min-h-0 overflow-y-auto">
        <TopBar isDark={isDark} {...topBarProps} />

        <h1 className={`text-xl font-bold mb-6 ${isDark ? "text-white" : "text-slate-800"}`}>Albums</h1>

        <div className="grid grid-cols-3 gap-5">
          {albums.map((album) => {
            const isOpen = expanded === album.id;
            return (
              <div key={album.id} className={`rounded-2xl overflow-hidden ${isDark ? "bg-[#20203a]" : "bg-slate-50"}`}>
                <div
                  onClick={() => setExpanded(isOpen ? null : album.id)}
                  className="aspect-square relative cursor-pointer flex items-end p-4"
                  style={{ background: album.color }}
                >
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onPlayTrack({ title: album.tracks[0].title, artist: album.artist, duration: album.tracks[0].duration, color: "#6a3fa0" });
                    }}
                    className="absolute top-3 right-3 w-9 h-9 rounded-full bg-white/90 flex items-center justify-center text-[#7c4de0]"
                  >
                    <Play size={16} className="fill-[#7c4de0] ml-0.5" />
                  </button>
                  <ChevronDown
                    size={16}
                    className={`absolute bottom-3 right-3 text-white/80 transition-transform ${isOpen ? "rotate-180" : ""}`}
                  />
                </div>
                <div className="p-3">
                  <p className={`text-sm font-semibold truncate ${isDark ? "text-slate-100" : "text-slate-800"}`}>{album.title}</p>
                  <p className="text-xs text-slate-400 truncate">
                    {album.artist} · {album.year}
                  </p>
                </div>

                {isOpen && (
                  <div className={`border-t px-3 py-2 ${isDark ? "border-[#2a2a45]" : "border-slate-100"}`}>
                    {album.tracks.map((tr) => {
                      const isCurrent = currentTrack?.title === tr.title;
                      const isResolving = resolvingTitle === tr.title;
                      return (
                        <div
                          key={tr.title}
                          onClick={() => onPlayTrack({ title: tr.title, artist: album.artist, duration: tr.duration, color: "#6a3fa0" })}
                          className={`flex items-center gap-2 py-1.5 cursor-pointer rounded-lg px-1 ${
                            isDark ? "hover:bg-[#2a2a45]" : "hover:bg-white"
                          }`}
                        >
                          {isResolving ? (
                            <Loader2 size={12} className="text-[#ff4d8d] animate-spin flex-shrink-0" />
                          ) : isCurrent && isPlaying ? (
                            <Pause size={12} className="text-[#ff4d8d] flex-shrink-0" />
                          ) : isCurrent ? (
                            <Play size={12} className="text-[#ff4d8d] fill-[#ff4d8d] flex-shrink-0" />
                          ) : (
                            <Disc3 size={12} className="text-slate-400 flex-shrink-0" />
                          )}
                          <span
                            className={`text-xs flex-1 truncate ${
                              isCurrent ? "text-[#ff4d8d] font-semibold" : isDark ? "text-slate-300" : "text-slate-600"
                            }`}
                          >
                            {tr.title}
                          </span>
<span className="text-[11px] text-slate-400 flex-shrink-0">{tr.duration}</span>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              onToggleFavourite({ title: tr.title, artist: album.artist, duration: tr.duration, color: "#6a3fa0" });
                            }}
                            className="w-4 flex-shrink-0 flex items-center justify-center"
                          >
                            <Star
                              size={11}
                              className={favourites?.[tr.title] ? "fill-amber-400 text-amber-400" : "text-slate-300"}
                            />
                          </button>
                          <PlaylistMenuButton
                            track={{ title: tr.title, artist: album.artist, duration: tr.duration, color: "#6a3fa0" }}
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
              </div>
            );
          })}
        </div>
      </main>
    </div>
  );
}