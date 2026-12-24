import { useState, useRef, useEffect } from "react";
import { clips } from "@/config/wedding";
import { Sparkles, ChevronDown } from "lucide-react";

interface SectionOneIntroProps {
  canScroll?: boolean;
  onOpen?: () => void;
  onFinish?: () => void;
}

export function SectionOneIntro({ canScroll = false, onOpen, onFinish }: SectionOneIntroProps) {
  const [hasStarted, setHasStarted] = useState(false);
  const [isVideoPlaying, setIsVideoPlaying] = useState(false);
  const [isVideoFinished, setIsVideoFinished] = useState(false);
  const [playbackBlocked, setPlaybackBlocked] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    window.scrollTo(0, 0);

    if (videoRef.current) {
      const vid = videoRef.current;
      vid.defaultMuted = true;
      vid.muted = true;
      vid.playsInline = true;
      vid.setAttribute("muted", "");
      vid.setAttribute("playsinline", "true");
      vid.setAttribute("webkit-playsinline", "true");
      vid.setAttribute("x5-playsinline", "true");
    }
  }, []);

  // Play 1v whenever the guest is viewing 1v (after Tap to Open) and pause when scrolled away, matching 2v-5v
  useEffect(() => {
    const vid = videoRef.current;
    const section = sectionRef.current;
    if (!vid || !section || !hasStarted) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry?.isIntersecting) {
          if (!isVideoFinished && vid.paused) {
            vid.defaultMuted = true;
            vid.muted = true;
            vid.playsInline = true;
            const playPromise = vid.play();
            if (playPromise !== undefined) {
              playPromise
                .then(() => {
                  setPlaybackBlocked(false);
                  setIsVideoPlaying(true);
                })
                .catch(() => {
                  setPlaybackBlocked(true);
                });
            }
          }
        } else if (!vid.paused) {
          vid.pause();
        }
      },
      { threshold: 0.4 }
    );

    observer.observe(section);
    return () => observer.disconnect();
  }, [hasStarted, isVideoFinished]);

  if (!clips.one) return null;

  const startIntroPlayback = () => {
    // 1. Start background music immediately within user tap event
    const bgAudio = document.getElementById("wedding-bg-music") as HTMLAudioElement | null;
    if (bgAudio && bgAudio.paused) {
      bgAudio.muted = false;
      bgAudio.defaultMuted = false;
      const audioPromise = bgAudio.play();
      if (audioPromise !== undefined) {
        audioPromise.catch((err) => {
          console.warn("Background music play failed:", err);
        });
      }
    }

    // 2. Play 1-vid strictly MUTED and ONLY ONCE
    if (videoRef.current) {
      const vid = videoRef.current;
      vid.defaultMuted = true;
      vid.muted = true;
      vid.playsInline = true;
      if (vid.readyState >= 1 && vid.currentTime > 0 && !isVideoPlaying) {
        vid.currentTime = 0;
      }
      const playPromise = vid.play();
      if (playPromise !== undefined) {
        playPromise
          .then(() => {
            setPlaybackBlocked(false);
            setIsVideoPlaying(true);
          })
          .catch((err) => {
            console.warn("Video 1 playback error:", err);
            setPlaybackBlocked(true);
            // Never trap the guest if iOS Low Power Mode or browser blocks video playback
            onFinish?.();
          });
      }
    } else {
      onFinish?.();
    }
  };

  const handleOpenInvitation = () => {
    setHasStarted(true);
    onOpen?.();
    startIntroPlayback();
  };

  const handleVideoEnded = () => {
    if (isVideoFinished) return;
    setIsVideoFinished(true);
    if (videoRef.current) {
      videoRef.current.pause();
    }
    onFinish?.();
  };

  const handleTimeUpdate = () => {
    const vid = videoRef.current;
    if (!vid || isVideoFinished) return;
    if (!isVideoPlaying && vid.currentTime > 0.05) {
      setIsVideoPlaying(true);
    }
    if (vid.duration && !isNaN(vid.duration) && vid.duration > 1) {
      if (vid.currentTime >= vid.duration - 0.15) {
        handleVideoEnded();
      }
    }
  };

  return (
    <section
      id="home"
      ref={sectionRef}
      className="relative w-full h-[100svh] min-h-[100svh] bg-[#F9F7DE] flex items-center justify-center select-none overflow-hidden"
      style={{ overflowAnchor: "none" }}
    >
      {/* Mobile & Tablet-friendly container: full-bleed on mobile, aspect-fitted with zero cropping on tablet/desktop */}
      <div className="relative w-full h-full max-w-[480px] sm:max-w-[560px] md:max-w-[620px] flex items-center justify-center overflow-hidden bg-[#F9F7DE]">
        {/* Cover photo from 1v.mp4 first frame until 1v starts rendering frames */}
        <img
          src="/1v-poster.jpg"
          alt="Ankit & Pooja Wedding Invitation"
          className={`absolute inset-0 w-full h-full object-cover md:object-contain z-10 pointer-events-none transition-opacity duration-500 ${
            isVideoPlaying ? "opacity-0" : "opacity-100"
          }`}
        />

        <video
          ref={videoRef}
          src={clips.one.src}
          poster="/1v-poster.jpg"
          muted
          playsInline
          webkit-playsinline="true"
          x5-playsinline="true"
          x5-video-player-type="h5"
          preload="metadata"
          onPlaying={() => {
            setIsVideoPlaying(true);
            setPlaybackBlocked(false);
          }}
          onTimeUpdate={handleTimeUpdate}
          onEnded={handleVideoEnded}
          onError={handleVideoEnded}
          className="w-full h-full object-cover md:object-contain block pointer-events-none"
        />

        {/* Tap to Open Button — always interactive immediately on mobile/iOS Safari without waiting for preload */}
        <div
          className={`absolute inset-0 flex items-end justify-center pb-10 sm:pb-14 px-6 z-20 transition-all duration-700 ${
            hasStarted
              ? "opacity-0 translate-y-3 pointer-events-none"
              : "opacity-100 translate-y-0 pointer-events-auto"
          }`}
        >
          <button
            type="button"
            onClick={handleOpenInvitation}
            className="group relative w-auto py-3.5 sm:py-4 px-8 sm:px-10 rounded-full border-[1.5px] border-[#fff5db] shadow-[0_12px_40px_rgba(0,0,0,0.7),inset_0_1px_1px_rgba(255,255,255,0.4)] hover:scale-105 active:scale-95 transition-all duration-300 flex items-center justify-center cursor-pointer select-none"
            style={{
              background: "linear-gradient(180deg, #dca950 0%, #c6933c 52%, #aa7728 100%)",
            }}
          >
            <span className="font-serif text-xs sm:text-sm font-bold uppercase tracking-[0.25em] text-[#8e0d42] drop-shadow-[0_1px_0_rgba(255,235,180,0.4)] whitespace-nowrap">
              Tap to Open
            </span>
          </button>
        </div>

        {/* Fallback Tap to Play if mobile Low Power Mode blocked video after opening */}
        {hasStarted && playbackBlocked && !isVideoPlaying && (
          <div className="absolute inset-0 flex items-center justify-center z-20 pointer-events-auto">
            <button
              type="button"
              onClick={startIntroPlayback}
              className="py-3 px-6 rounded-full bg-black/75 border border-[#d4af37]/80 text-[#ffd700] font-serif text-xs uppercase tracking-[0.2em] shadow-xl active:scale-95 transition-transform"
            >
              Tap to Play Video
            </button>
          </div>
        )}

        {/* Scroll Down Hint shown once scrolling unlocks (4s after Tap to Open) */}
        {canScroll && (
          <div className="absolute bottom-6 inset-x-0 z-30 flex flex-col items-center text-white animate-bounce pointer-events-none transition-all duration-700">
            <span className="text-xs uppercase tracking-[0.25em] font-semibold text-center drop-shadow-[0_2px_8px_rgba(0,0,0,0.95)] text-white">
              Scroll Down
            </span>
            <ChevronDown className="w-5 h-5 text-white mt-0.5 drop-shadow-[0_2px_8px_rgba(0,0,0,0.95)]" />
          </div>
        )}
      </div>
    </section>
  );
}
