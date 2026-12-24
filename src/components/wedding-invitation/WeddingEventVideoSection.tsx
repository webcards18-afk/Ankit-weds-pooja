import { useEffect, useRef, useState } from "react";
import { Loader2 } from "lucide-react";

interface WeddingEventVideoSectionProps {
  id: string;
  videoSrc: string;
  title: string;
  date: string;
  time: string;
  venueName: string;
  venueAddress: string;
  mapUrl: string;
  note?: string;
  badgeColor?: string;
  showScrollDown?: boolean;
  children?: React.ReactNode;
}

export function WeddingEventVideoSection({
  id,
  videoSrc,
  venueName,
  mapUrl,
  children,
}: WeddingEventVideoSectionProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const hasCompletedOnceRef = useRef(false);
  const isIntersectingRef = useRef(false);

  // Lazy loading state: true when within 800px of viewport
  const [shouldLoad, setShouldLoad] = useState(false);
  const [isVideoReady, setIsVideoReady] = useState(false);
  const [needsTapToPlay, setNeedsTapToPlay] = useState(false);

  // 1. Lazy loading observer: attach video source only when approaching viewport (800px lookahead)
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    if (typeof IntersectionObserver === "undefined") {
      setShouldLoad(true);
      return;
    }

    const loadObserver = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setShouldLoad(true);
          loadObserver.disconnect();
        }
      },
      { rootMargin: "800px 0px" }
    );

    loadObserver.observe(container);
    return () => loadObserver.disconnect();
  }, []);

  const attemptPlay = (vid: HTMLVideoElement) => {
    vid.defaultMuted = true;
    vid.muted = true;
    vid.playsInline = true;
    const playPromise = vid.play();
    if (playPromise !== undefined) {
      playPromise
        .then(() => {
          setNeedsTapToPlay(false);
          setIsVideoReady(true);
        })
        .catch(() => {
          // iOS Low Power Mode or strict mobile browser blocked autoplay
          setNeedsTapToPlay(true);
          setIsVideoReady(true);
        });
    }
  };

  // 2. Playback observer: play when 40% in view, pause when scrolled away
  useEffect(() => {
    const vid = videoRef.current;
    const container = containerRef.current;
    if (!vid || !container || !shouldLoad) return;

    vid.defaultMuted = true;
    vid.muted = true;
    vid.playsInline = true;
    vid.setAttribute("muted", "");
    vid.setAttribute("playsinline", "true");
    vid.setAttribute("webkit-playsinline", "true");
    vid.setAttribute("x5-playsinline", "true");

    const playObserver = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry?.isIntersecting) {
          isIntersectingRef.current = true;
          // Only auto-play once. If completed, stay on the final frame
          if (!hasCompletedOnceRef.current) {
            attemptPlay(vid);
          }
        } else {
          isIntersectingRef.current = false;
          if (!vid.paused) {
            vid.pause();
          }
        }
      },
      { threshold: 0.4 }
    );

    playObserver.observe(container);

    return () => {
      playObserver.disconnect();
      if (vid && !vid.paused) {
        try {
          vid.pause();
        } catch {
          // ignore
        }
      }
    };
  }, [shouldLoad]);

  const handleManualPlay = () => {
    const vid = videoRef.current;
    if (!vid) return;
    attemptPlay(vid);
  };

  const handleVideoEnded = () => {
    hasCompletedOnceRef.current = true;
    setNeedsTapToPlay(false);
    if (videoRef.current) {
      videoRef.current.pause();
    }
  };

  const handleTimeUpdate = () => {
    const vid = videoRef.current;
    if (!vid || hasCompletedOnceRef.current) return;
    if (vid.duration && !isNaN(vid.duration) && vid.duration > 1) {
      if (vid.currentTime >= vid.duration - 0.15) {
        handleVideoEnded();
      }
    }
  };

  return (
    <section
      id={id}
      ref={containerRef}
      className="relative w-full h-[100svh] min-h-[100svh] bg-[#F9F7DE] flex items-center justify-center select-none overflow-hidden"
      style={{ overflowAnchor: "none" }}
    >
      {/* Mobile & Tablet-friendly container: full-bleed on mobile, aspect-fitted with zero cropping on tablet/desktop */}
      <div className="relative w-full h-full max-w-[480px] sm:max-w-[560px] md:max-w-[620px] flex items-center justify-center overflow-hidden bg-[#F9F7DE] md:shadow-none shadow-2xl">
        {/* Elegant loading placeholder while video metadata/frames buffer */}
        {!isVideoReady && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#F9F7DE] z-10 pointer-events-none">
            <Loader2 className="w-8 h-8 text-[#8B1E2B] animate-spin opacity-70 mb-2" />
            <span className="font-serif text-xs tracking-widest text-[#8B6518] uppercase">
              Loading Celebrations...
            </span>
          </div>
        )}

        {shouldLoad && (
          <video
            ref={videoRef}
            src={videoSrc}
            muted
            playsInline
            webkit-playsinline="true"
            x5-playsinline="true"
            x5-video-player-type="h5"
            preload="auto"
            onLoadedMetadata={() => setIsVideoReady(true)}
            onLoadedData={() => setIsVideoReady(true)}
            onCanPlay={() => setIsVideoReady(true)}
            onPlaying={() => {
              setIsVideoReady(true);
              setNeedsTapToPlay(false);
            }}
            onEnded={handleVideoEnded}
            onTimeUpdate={handleTimeUpdate}
            className={`w-full h-full object-cover md:object-contain block mx-auto pointer-events-none transition-opacity duration-500 ${
              isVideoReady ? "opacity-100" : "opacity-0"
            }`}
          />
        )}

        {/* Tap to Play fallback if iOS Low Power Mode or browser blocks autoplay */}
        {needsTapToPlay && !hasCompletedOnceRef.current && (
          <div className="absolute inset-0 flex items-center justify-center z-20 pointer-events-auto">
            <button
              type="button"
              onClick={handleManualPlay}
              className="py-3 px-6 rounded-full bg-black/75 backdrop-blur-md border border-[#d4af37]/80 text-[#ffd700] font-serif text-xs font-bold uppercase tracking-[0.2em] shadow-[0_8px_25px_rgba(0,0,0,0.85)] active:scale-95 transition-transform cursor-pointer"
            >
              Tap to Play
            </button>
          </div>
        )}

        {children}
      </div>
    </section>
  );
}
