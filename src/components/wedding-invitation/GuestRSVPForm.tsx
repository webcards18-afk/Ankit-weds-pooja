import { useState } from "react";
import { submitRSVP } from "@/services/actions";
import { CheckCircle2, ChevronDown, ChevronUp, Loader2, Sparkles } from "lucide-react";

const RSVP_EVENTS = ["Cocktail", "Haldi & Pellikoduku", "Muhurtham"] as const;

export function GuestRSVPForm() {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [guestName, setGuestName] = useState("");
  const [contactInfo, setContactInfo] = useState("");
  const [response, setResponse] = useState<"attending" | "declined">("attending");
  const [selectedEvents, setSelectedEvents] = useState<string[]>([]);
  const [accompanyingGuests, setAccompanyingGuests] = useState(0);
  const [message, setMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmation, setConfirmation] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (guestName.trim().length < 2) {
      setError("Please enter your full name (at least 2 characters).");
      return;
    }

    const usDigits = contactInfo.replace(/\D/g, "");
    if (usDigits.length !== 10) {
      setError("Please enter a valid 10-digit US phone number starting with +1.");
      return;
    }

    if (response === "attending" && selectedEvents.length === 0) {
      setError("Please select at least one event you plan to attend.");
      return;
    }

    setIsSubmitting(true);
    try {
      const formattedUsPhone = `+1 ${usDigits}`;
      const result = await submitRSVP({
        data: {
          guestName: guestName.trim(),
          response,
          accompanyingGuests: response === "attending" ? accompanyingGuests : 0,
          events: response === "attending" ? selectedEvents : [],
          contactInfo: formattedUsPhone,
          message: message.trim() || undefined,
        },
      });

      if (result?.success) {
        setConfirmation(
          result.message || `Thank you, ${guestName.trim()}! Your RSVP has been recorded.`
        );
      } else {
        setError(result?.error || "Unable to submit RSVP. Please try again.");
      }
    } catch (err) {
      console.error("RSVP submission error:", err);
      setError("Something went wrong while saving your RSVP. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isCollapsed) {
    return (
      <div className="absolute bottom-5 inset-x-3 sm:inset-x-5 z-20 flex justify-center pointer-events-auto">
        <button
          type="button"
          onClick={() => setIsCollapsed(false)}
          className="px-6 py-2.5 rounded-full bg-gradient-to-r from-[#8B1E2B] via-[#6E1423] to-[#8B1E2B] text-[#FFF3B0] border border-[#E5B94E] shadow-[0_10px_28px_rgba(0,0,0,0.55)] font-serif text-xs uppercase tracking-[0.22em] font-semibold flex items-center gap-2 hover:scale-105 active:scale-95 transition-all cursor-pointer"
        >
          <Sparkles className="w-3.5 h-3.5 text-[#FFD700]" />
          Open RSVP Form
          <ChevronUp className="w-4 h-4 text-[#FFD700]" />
        </button>
      </div>
    );
  }

  return (
    <div className="absolute bottom-3 inset-x-3 sm:inset-x-5 z-20 flex justify-center pointer-events-auto">
      <div className="w-full max-w-[420px] rounded-2xl bg-[#F9F7DE]/95 backdrop-blur-xl border-[1.5px] border-[#C89B3C] shadow-[0_12px_30px_rgba(0,0,0,0.55)] p-3 text-[#3b2314]">
        {/* Header with collapse button */}
        <div className="flex items-center justify-between mb-1.5">
          <div className="flex items-center gap-1.5">
            <Sparkles className="w-3 h-3 text-[#C89B3C]" />
            <span className="font-serif text-[11px] uppercase tracking-[0.22em] text-[#8B1E2B] font-bold">
              Kindly R.S.V.P.
            </span>
          </div>
          <button
            type="button"
            onClick={() => setIsCollapsed(true)}
            aria-label="Minimize RSVP Form"
            title="Minimize RSVP Form"
            className="p-0.5 rounded-full text-[#7A1C24]/70 hover:text-[#7A1C24] hover:bg-[#C89B3C]/15 transition-colors cursor-pointer"
          >
            <ChevronDown className="w-3.5 h-3.5" />
          </button>
        </div>

        {confirmation ? (
          <div className="py-2 text-center flex flex-col items-center gap-1">
            <CheckCircle2 className="w-7 h-7 text-[#1e7a4c]" />
            <p className="font-serif text-sm font-bold text-[#8B1E2B]">
              RSVP Confirmed
            </p>
            <p className="font-body text-[11px] text-[#4a3520] leading-snug">
              {confirmation}
            </p>
            <button
              type="button"
              onClick={() => {
                setConfirmation(null);
                setGuestName("");
                setContactInfo("");
                setSelectedEvents([]);
                setAccompanyingGuests(0);
                setMessage("");
              }}
              className="mt-1 text-[10px] font-serif uppercase tracking-wider text-[#8B1E2B] underline underline-offset-4 cursor-pointer"
            >
              Submit Another
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="flex flex-col gap-1.5">
            <div className="grid grid-cols-2 gap-1.5">
              <input
                type="text"
                required
                value={guestName}
                onChange={(e) => setGuestName(e.target.value)}
                placeholder="Full Name *"
                aria-label="Full Name"
                className="w-full rounded-lg bg-white/85 border border-[#C89B3C]/60 px-2.5 py-1.5 text-xs text-[#3b2314] placeholder:text-[#7a6248]/70 focus:outline-none focus:border-[#8B1E2B]"
              />
              <div className="flex items-center w-full rounded-lg bg-white/85 border border-[#C89B3C]/60 focus-within:border-[#8B1E2B] overflow-hidden">
                <span className="pl-2 pr-1.5 py-1.5 text-[11px] font-semibold text-[#8B1E2B] bg-[#C89B3C]/10 border-r border-[#C89B3C]/40 select-none">
                  +1
                </span>
                <input
                  type="tel"
                  required
                  inputMode="numeric"
                  maxLength={14}
                  value={contactInfo}
                  onChange={(e) => {
                    const digits = e.target.value.replace(/\D/g, "").slice(0, 10);
                    setContactInfo(digits);
                  }}
                  placeholder="US Phone *"
                  aria-label="US Phone Number starting with +1"
                  className="w-full bg-transparent px-2 py-1.5 text-xs text-[#3b2314] placeholder:text-[#7a6248]/70 focus:outline-none"
                />
              </div>
            </div>

            {/* Attendance Toggle */}
            <div className="grid grid-cols-2 gap-1.5">
              <button
                type="button"
                onClick={() => setResponse("attending")}
                className={`py-1.5 px-2 rounded-lg text-[11px] font-serif font-semibold tracking-wide border transition-all cursor-pointer ${
                  response === "attending"
                    ? "bg-[#8B1E2B] text-[#FFF3B0] border-[#8B1E2B] shadow-sm"
                    : "bg-white/75 text-[#5a3e28] border-[#C89B3C]/50 hover:border-[#8B1E2B]/60"
                }`}
              >
                Joyfully Accepts
              </button>
              <button
                type="button"
                onClick={() => setResponse("declined")}
                className={`py-1.5 px-2 rounded-lg text-[11px] font-serif font-semibold tracking-wide border transition-all cursor-pointer ${
                  response === "declined"
                    ? "bg-[#5a3e28] text-[#FFF3B0] border-[#5a3e28] shadow-sm"
                    : "bg-white/75 text-[#5a3e28] border-[#C89B3C]/50 hover:border-[#5a3e28]/60"
                }`}
              >
                Regretfully Declines
              </button>
            </div>

            {/* Events Attending (shown when attending) */}
            {response === "attending" && (
              <div className="flex flex-col gap-1">
                <span className="text-[10px] font-serif uppercase tracking-wider text-[#7A1C24] font-semibold">
                  Events Attending *
                </span>
                <div className="grid grid-cols-3 gap-1">
                  {RSVP_EVENTS.map((ev) => {
                    const checked = selectedEvents.includes(ev);
                    return (
                      <button
                        key={ev}
                        type="button"
                        onClick={() =>
                          setSelectedEvents((prev) =>
                            prev.includes(ev) ? prev.filter((item) => item !== ev) : [...prev, ev]
                          )
                        }
                        className={`py-1 px-1.5 rounded-lg text-[10px] font-body font-medium border transition-all cursor-pointer truncate flex items-center justify-center gap-1 ${
                          checked
                            ? "bg-[#8B1E2B]/15 text-[#8B1E2B] border-[#8B1E2B] font-semibold"
                            : "bg-white/75 text-[#5a3e28] border-[#C89B3C]/50 hover:border-[#8B1E2B]/50"
                        }`}
                        title={ev}
                      >
                        <span
                          className={`w-2.5 h-2.5 rounded-sm border flex-shrink-0 flex items-center justify-center text-[8px] leading-none ${
                            checked
                              ? "bg-[#8B1E2B] border-[#8B1E2B] text-white"
                              : "border-[#C89B3C]"
                          }`}
                        >
                          {checked ? "✓" : ""}
                        </span>
                        <span className="truncate">{ev}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Accompanying Guests + Message */}
            <div className="grid grid-cols-2 gap-1.5">
              {response === "attending" && (
                <select
                  value={accompanyingGuests}
                  onChange={(e) => setAccompanyingGuests(Number(e.target.value))}
                  aria-label="Additional Guests"
                  className="w-full rounded-lg bg-white/85 border border-[#C89B3C]/60 px-2 py-1.5 text-xs text-[#3b2314] focus:outline-none focus:border-[#8B1E2B]"
                >
                  <option value={0}>Just Me (1)</option>
                  <option value={1}>+1 Guest (2)</option>
                  <option value={2}>+2 Guests (3)</option>
                  <option value={3}>+3 Guests (4)</option>
                  <option value={4}>+4 Guests (5)</option>
                  <option value={5}>+5 Guests (6)</option>
                </select>
              )}
              <input
                type="text"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Note (Optional)"
                aria-label="Blessings or Note"
                className={`w-full rounded-lg bg-white/85 border border-[#C89B3C]/60 px-2.5 py-1.5 text-xs text-[#3b2314] placeholder:text-[#7a6248]/70 focus:outline-none focus:border-[#8B1E2B] ${
                  response === "declined" ? "col-span-2" : ""
                }`}
              />
            </div>

            {error && (
              <p className="text-[10px] font-medium text-[#9e1b24] text-center">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-2 rounded-lg bg-gradient-to-r from-[#8B1E2B] via-[#6E1423] to-[#8B1E2B] text-[#FFF3B0] border border-[#E5B94E]/80 font-serif text-[11px] uppercase tracking-[0.2em] font-bold shadow-sm hover:brightness-110 active:scale-[0.99] transition-all flex items-center justify-center gap-1.5 disabled:opacity-60 cursor-pointer"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  Saving...
                </>
              ) : (
                "Confirm RSVP"
              )}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
