import { MapPin } from "lucide-react";

const venueList = [
  {
    title: "Taj Gandhinagar Resorts and Spa",
    address: "Gandhinagar, Gujarat",
    mapUrl: "https://maps.app.goo.gl/n6kQSssPdurzBsDv5",
  },
];

export function SectionVenues() {
  return (
    <section
      id="venues"
      className="relative w-full bg-[#F9F7DE] py-16 sm:py-20 px-4 select-none overflow-hidden flex flex-col items-center justify-center"
    >
      {/* Header */}
      <div className="text-center mb-8 sm:mb-10">
        <span className="font-body text-[11px] sm:text-xs uppercase tracking-[0.38em] text-[#8B6518] font-semibold block mb-1.5">
          Where to Find Us
        </span>
        <h2 className="font-script text-5xl sm:text-6xl text-[#8B1E2B] leading-none">
          Venue
        </h2>
        <div className="flex items-center justify-center gap-3 mt-4">
          <div className="h-[1px] w-16 sm:w-24 bg-[#C89B3C]/60" />
          <span className="text-[#C89B3C] text-xs">✦</span>
          <div className="h-[1px] w-16 sm:w-24 bg-[#C89B3C]/60" />
        </div>
      </div>

      {/* Venue Card */}
      <div className="w-full max-w-[460px] md:max-w-[540px] flex flex-col gap-5">
        {venueList.map((item) => (
          <div
            key={item.title}
            className="w-full rounded-2xl bg-[#FAF8E6] border-[1.5px] border-[#C89B3C]/75 shadow-[0_12px_30px_rgba(139,30,43,0.08)] px-6 py-8 sm:px-8 sm:py-9 text-center flex flex-col items-center justify-center"
          >
            <h3 className="font-serif text-xl sm:text-2xl font-bold text-[#8B1E2B] mb-1.5 leading-snug">
              {item.title}
            </h3>
            <p className="font-serif text-sm sm:text-base text-[#66693B] font-medium">
              {item.address}
            </p>

            {/* Interactive Google Map Visual */}
            <div className="relative w-full h-[240px] sm:h-[260px] mt-5 overflow-hidden rounded-xl border border-[#C89B3C]/70 shadow-inner bg-[#F3EFD5]">
              <iframe
                title={`${item.title} Map`}
                src="https://maps.google.com/maps?q=Taj+Gandhinagar+Resort+and+Spa,+Gandhinagar,+Gujarat&t=&z=15&ie=UTF8&iwloc=&output=embed"
                className="w-full h-full block border-0"
                allowFullScreen
              />
            </div>

            <a
              href={item.mapUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-5 inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-gradient-to-r from-[#8B1E2B] to-[#6E1423] border border-[#C89B3C]/80 text-[#FFF8E7] hover:scale-105 active:scale-95 transition-all shadow-[0_6px_16px_rgba(139,30,43,0.2)] font-serif text-xs uppercase tracking-[0.2em] font-semibold"
            >
              <MapPin className="w-3.5 h-3.5 text-[#E5B94E]" />
              <span>Get Directions</span>
            </a>
          </div>
        ))}
      </div>
    </section>
  );
}
