import { useCountdown } from "@/hooks/useCountdown";
import { weddingData } from "@/config/wedding";
import { Sparkles, Heart } from "lucide-react";
import { CountdownScratchCard } from "@/components/wedding-invitation/CountdownScratchCard";

export function SectionWeddingCountdown() {
  const { days, hours, minutes, seconds, isPast } = useCountdown(weddingData.weddingDate);

  return (
    <section
      id="countdown"
      className="relative w-full py-20 px-4 select-none overflow-hidden flex flex-col items-center justify-center text-center"
      style={{
        background:
          "radial-gradient(ellipse at 50% 35%, rgba(200, 155, 60, 0.16) 0%, rgba(249, 247, 222, 0.98) 75%), #F9F7DE",
      }}
    >
      {/* Background Ornate Glows */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[350px] sm:w-[500px] h-[350px] sm:h-[500px] bg-[#d4af37]/10 rounded-full blur-[100px] pointer-events-none" />

      {/* Decorative Golden Top Line */}
      <div className="flex items-center justify-center gap-3 mb-6">
        <div className="h-[1px] w-12 sm:w-20 bg-gradient-to-r from-transparent to-[#d4af37]" />
        <Sparkles className="w-4 h-4 text-[#b8860b] animate-pulse" />
        <div className="h-[1px] w-12 sm:w-20 bg-gradient-to-l from-transparent to-[#d4af37]" />
      </div>

      {/* Couple Calligraphy & Auspicious Subtitle */}
      <span className="font-serif text-xs uppercase tracking-[0.3em] text-[#B07D1A] font-bold mb-2">
        Counting Down to Baraat &amp; Varmaala
      </span>

      <h2 className="font-couple capitalize text-5xl sm:text-6xl text-[#8B1E2B] mb-2.5 drop-shadow-[0_2px_8px_rgba(139,30,43,0.16)] leading-tight">
        {weddingData.groom} &amp; {weddingData.bride}
      </h2>

      <p className="font-serif text-xs sm:text-sm text-[#7A1C3A] font-semibold uppercase tracking-widest mb-8 max-w-md mx-auto leading-relaxed">
        <span>{weddingData.displayWeddingDate}</span>
        <span className="text-[#C89B3C] mx-2">&bull;</span>
        <span className="text-[#BE185D]">{weddingData.weddingTime}</span>
        <span className="text-[#C89B3C] mx-2">&bull;</span>
        <span>{weddingData.mainVenue}</span>
      </p>

      {/* Golden Scratch Card wrapping the Countdown Digits */}
      {isPast ? (
        <div className="p-8 rounded-3xl bg-gradient-to-b from-[#2e0915]/90 to-[#140208]/95 border-2 border-[#d4af37]/60 shadow-2xl max-w-md mx-auto">
          <Heart className="w-10 h-10 text-[#ffd700] mx-auto mb-3 animate-pulse" fill="#ffd700" />
          <p className="font-serif text-2xl sm:text-3xl font-bold text-[#ffd700] tracking-wide uppercase">
            The Wedding Celebrations Have Begun!
          </p>
          <p className="font-body text-xs sm:text-sm text-[#e8c07d]/80 mt-2">
            Blessing the couple with eternal joy, love & togetherness.
          </p>
        </div>
      ) : (
        <CountdownScratchCard>
          <div className="flex items-center justify-center gap-2.5 sm:gap-4 max-w-lg mx-auto py-3 px-3">
            <CountdownCard value={days} label="Days" />
            <Colon />
            <CountdownCard value={hours} label="Hours" />
            <Colon />
            <CountdownCard value={minutes} label="Minutes" />
            <Colon />
            <CountdownCard value={seconds} label="Seconds" />
          </div>
        </CountdownScratchCard>
      )}

      {/* Decorative Bottom Divider */}
      <div className="flex items-center justify-center gap-3 mt-12">
        <div className="h-[1px] w-16 sm:w-28 bg-gradient-to-r from-transparent to-[#d4af37]/60" />
        <span className="text-[#b8860b] text-xs">✦</span>
        <div className="h-[1px] w-16 sm:w-28 bg-gradient-to-l from-transparent to-[#d4af37]/60" />
      </div>
    </section>
  );
}

function CountdownCard({ value, label }: { value: number; label: string }) {
  return (
    <div className="flex flex-col items-center min-w-[66px] sm:min-w-[86px]">
      <div className="relative w-[66px] h-[62px] sm:w-[86px] sm:h-[80px] flex items-center justify-center transition-transform duration-300 hover:scale-105">
        <svg
          viewBox="0 0 100 92"
          className="absolute inset-0 w-full h-full drop-shadow-[0_10px_18px_rgba(190,24,93,0.28)]"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="heartPinkGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#F472B6" />
              <stop offset="55%" stopColor="#EC4899" />
              <stop offset="100%" stopColor="#DB2777" />
            </linearGradient>
            <linearGradient id="heartGoldStroke" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#FFF1F5" />
              <stop offset="50%" stopColor="#E5B94E" />
              <stop offset="100%" stopColor="#C89B3C" />
            </linearGradient>
          </defs>
          <path
            d="M50 86 C47 83.5 8 56 8 29 C8 15.5 18.5 6 31 6 C39.5 6 46.8 10.8 50 17.8 C53.2 10.8 60.5 6 69 6 C81.5 6 92 15.5 92 29 C92 56 53 83.5 50 86 Z"
            fill="url(#heartPinkGrad)"
            stroke="url(#heartGoldStroke)"
            strokeWidth="2.6"
            strokeLinejoin="round"
          />
        </svg>
        <span className="relative z-10 -mt-1.5 font-serif text-xl sm:text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-b from-[#FFFFFF] via-[#FFF5F8] to-[#FCE7F3] tabular-nums leading-none drop-shadow-[0_2px_4px_rgba(131,24,67,0.55)]">
          {String(value).padStart(2, "0")}
        </span>
      </div>
      <span className="mt-2 font-body text-[10px] sm:text-xs uppercase tracking-[0.2em] text-[#7A1C24] font-semibold">
        {label}
      </span>
    </div>
  );
}

function Colon() {
  return (
    <span className="font-serif text-xl sm:text-3xl font-bold text-[#9a731c] self-start mt-3.5 sm:mt-5 animate-pulse">
      :
    </span>
  );
}
