let ytApiPromise = null;

export function loadYouTubeIframeApi() {
  if (typeof window === "undefined") return Promise.reject(new Error("no window"));
  if (window.YT && window.YT.Player) return Promise.resolve(window.YT);
  if (ytApiPromise) return ytApiPromise;

  ytApiPromise = new Promise((resolve) => {
    const previous = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      if (typeof previous === "function") previous();
      resolve(window.YT);
    };
    if (!document.getElementById("youtube-iframe-api")) {
      const tag = document.createElement("script");
      tag.id = "youtube-iframe-api";
      tag.src = "https://www.youtube.com/iframe_api";
      document.head.appendChild(tag);
    }
  });

  return ytApiPromise;
}

export async function searchYoutubeTrack(query, maxResults = 8) {
  const params = new URLSearchParams({
    q: query,
    maxResults: String(maxResults),
  });

  const res = await fetch(`/api/youtube/search?${params.toString()}`);

  if (!res.ok) {
    const body = await res.json().catch(() => null);
    const msg = body?.error || `YouTube search that bai (HTTP ${res.status})`;
    throw new Error(msg);
  }

  const data = await res.json();
  return (data.items || []).map((item) => ({
    videoId: item.videoId,
    title: item.title,
    channelTitle: item.channelTitle,
    thumbnail: item.thumbnail || null,
  }));
}

export function formatTime(seconds) {
  if (!isFinite(seconds) || seconds < 0) return "0:00";
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m}:${s.toString().padStart(2, "0")}`;
}

function parseIsoDuration(iso) {
  const match = /^PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?$/.exec(iso || "");
  if (!match) return 0;
  const h = parseInt(match[1] || "0", 10);
  const m = parseInt(match[2] || "0", 10);
  const s = parseInt(match[3] || "0", 10);
  return h * 3600 + m * 60 + s;
}

export async function fetchTrendingMusic(regionCodes, maxResultsPerRegion = 20) {
  const params = new URLSearchParams({
    regionCodes: regionCodes.join(","),
    maxResults: String(maxResultsPerRegion),
  });

  const res = await fetch(`/api/youtube/trending?${params.toString()}`);

  if (!res.ok) {
    const body = await res.json().catch(() => null);
    const msg = body?.error || `YouTube trending that bai (HTTP ${res.status})`;
    throw new Error(msg);
  }

  const data = await res.json();
  return (data.items || []).map((item) => ({
    videoId: item.videoId,
    title: item.title,
    channelTitle: item.channelTitle,
    thumbnail: item.thumbnail || null,
    viewCount: Number(item.viewCount || 0),
    durationSeconds: Number(item.durationSeconds || 0),
    region: item.region || "",
  }));
}
