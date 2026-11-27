import Hls from "hls.js";

export function initHls(videoEl, streamUrl) {
  let hls = null;
  let onLoadedMeta = null;

  if (Hls.isSupported()) {
    hls = new Hls();
    hls.loadSource(streamUrl);
    hls.attachMedia(videoEl);

    hls.on(Hls.Events.MANIFEST_PARSED, () => {
      videoEl.muted = true;
      videoEl.play().catch(() => {});
    });

    hls.on(Hls.Events.ERROR, (_, data) => {
      if (!data.fatal) return;
      if (data.type === Hls.ErrorTypes.NETWORK_ERROR) {
        hls.startLoad();
      } else if (data.type === Hls.ErrorTypes.MEDIA_ERROR) {
        hls.recoverMediaError();
      } else {
        hls.destroy();
      }
    });
  } else if (videoEl.canPlayType("application/vnd.apple.mpegurl")) {
    videoEl.src = streamUrl;
    videoEl.muted = true;
    onLoadedMeta = () => videoEl.play().catch(() => {});
    videoEl.addEventListener("loadedmetadata", onLoadedMeta);
  }

  return () => {
    hls?.destroy();
    if (onLoadedMeta) videoEl.removeEventListener("loadedmetadata", onLoadedMeta);
  };
}
