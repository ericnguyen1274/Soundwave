import { useRef, useEffect } from "react";
import { initHls } from "../hls.js";

export default function LivestreamPlayer({ streamUrl }) {
  const videoRef = useRef(null);

  useEffect(() => {
    const video = videoRef.current;
    if (!video || !streamUrl) return;

    const cleanup = initHls(video, streamUrl);
    return cleanup;
  }, [streamUrl]);

  return (
    <div className="relative w-full h-full rounded-[24px] overflow-hidden bg-black flex items-center justify-center">
      {!streamUrl ? (
        <div className="text-slate-500 text-sm">Enter an HLS stream URL above to start watching</div>
      ) : (
        <video
          ref={videoRef}
          controls
          className="w-full h-full object-contain"
          playsInline
        />
      )}
    </div>
  );
}
