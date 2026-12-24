import { Phone, MessageCircle, Sparkles } from "lucide-react";

const rsvpContacts = [
  { display: "9742180113", digits: "919742180113" },
  { display: "7433067440", digits: "917433067440" },
];

/**
 * SectionRSVPContacts — Royal ivory, maroon & antique gold RSVP contact card displayed after 6v.
 */
export function SectionRSVPContacts() {
  return (
    <section
      id="rsvp-contacts"
      className="relative w-full py-16 sm:py-20 px-4 select-none overflow-hidden flex flex-col items-center justify-center text-center"
      style={{
        background:
          "radial-gradient(ellipse at 50% 50%, rgba(200, 155, 60, 0.14) 0%, rgba(249, 247, 222, 0.98) 75%), #F9F7DE",
      }}
    >
      <div className="w-full max-w-[460px] md:max-w-[540px] rounded-2xl bg-[#FAF8E6] border-[1.5px] border-[#C89B3C]/75 shadow-[0_14px_34px_rgba(139,30,43,0.1)] px-6 py-9 sm:px-10 sm:py-11 flex flex-col items-center">
        {/* Decorative Top Divider */}
        <div className="flex items-center justify-center gap-3 mb-4">
          <div className="h-[1px] w-12 sm:w-16 bg-gradient-to-r from-transparent to-[#C89B3C]" />
          <Sparkles className="w-4 h-4 text-[#C89B3C]" />
          <div className="h-[1px] w-12 sm:w-16 bg-gradient-to-l from-transparent to-[#C89B3C]" />
        </div>

        {/* Section Title */}
        <h2 className="font-serif text-xl sm:text-2xl font-bold uppercase tracking-[0.35em] bg-gradient-to-r from-[#8B1E2B] via-[#DB2777] to-[#8B1E2B] bg-clip-text text-transparent mb-5">
          RSVP
        </h2>

        {/* Family Names */}
        <div className="flex flex-col items-center gap-1.5 mb-7">
          <p className="font-serif text-lg sm:text-xl font-semibold text-[#7A1C3A] tracking-wide">
            Khushbu &amp; Supratim
          </p>
          <p className="font-serif text-lg sm:text-xl font-semibold text-[#7A1C3A] tracking-wide">
            Priti &amp; Rishabh
          </p>
          <p className="font-script text-3xl sm:text-4xl bg-gradient-to-r from-[#8B1E2B] via-[#BE185D] to-[#8B1E2B] bg-clip-text text-transparent mt-1">
            Agrawal Family
          </p>
        </div>

        {/* Clickable Call & WhatsApp Buttons for Each Number */}
        <div className="flex flex-col gap-3.5 w-full max-w-[360px]">
          {rsvpContacts.map((contact) => (
            <div
              key={contact.display}
              className="flex flex-col sm:flex-row items-center justify-between gap-2.5 px-4 py-3 rounded-xl bg-[#F9F7DE]/80 border border-[#C89B3C]/45"
            >
              <span className="font-serif text-sm sm:text-base font-bold text-[#7A1C3A] tracking-wider">
                {contact.display}
              </span>
              <div className="flex items-center gap-2">
                <a
                  href={`tel:+${contact.digits}`}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-gradient-to-r from-[#8B1E2B] to-[#6E1423] border border-[#C89B3C]/80 text-[#FFF8E7] hover:scale-105 active:scale-95 transition-all shadow-[0_4px_12px_rgba(139,30,43,0.2)] font-serif text-xs font-semibold tracking-wider"
                >
                  <Phone className="w-3.5 h-3.5 text-[#E5B94E]" />
                  <span>Call</span>
                </a>
                <a
                  href={`https://wa.me/${contact.digits}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-gradient-to-r from-[#1E6B43] to-[#145332] border border-[#C89B3C]/80 text-[#FFF8E7] hover:scale-105 active:scale-95 transition-all shadow-[0_4px_12px_rgba(20,83,50,0.2)] font-serif text-xs font-semibold tracking-wider"
                >
                  <MessageCircle className="w-3.5 h-3.5 text-[#E5B94E]" />
                  <span>WhatsApp</span>
                </a>
              </div>
            </div>
          ))}
        </div>

        {/* Decorative Bottom Divider */}
        <div className="flex items-center justify-center gap-2 mt-7">
          <span className="h-[1px] w-10 bg-[#C89B3C]/60" />
          <span className="text-[#C89B3C] text-[10px]">✦</span>
          <span className="h-[1px] w-10 bg-[#C89B3C]/60" />
        </div>
      </div>
    </section>
  );
}
