import { weddingData } from "@/config/wedding";

export function SectionCoupleBoxes() {
  return (
    <section
      id="couple"
      className="relative w-full bg-[#F9F7DE] py-14 sm:py-20 px-4 select-none overflow-hidden flex flex-col items-center justify-center"
    >
      <div className="w-full max-w-[460px] md:max-w-[540px] flex flex-col gap-5 sm:gap-6">
        {/* Groom Card */}
        <div className="w-full rounded-2xl bg-[#FAF8E6] border-[1.5px] border-[#C89B3C]/75 shadow-[0_12px_30px_rgba(139,30,43,0.08)] px-6 py-8 sm:px-8 sm:py-10 text-center flex flex-col items-center justify-center">
          <h2 className="font-script text-4xl sm:text-5xl text-[#8B1E2B] mb-3 leading-tight">
            {weddingData.groomFull}
          </h2>
          <p className="font-serif text-sm sm:text-base text-[#66693B] leading-relaxed font-medium">
            S/o {weddingData.groomParents}
          </p>
          <p className="font-serif text-sm sm:text-base text-[#66693B] leading-relaxed font-medium">
            Grand S/o {weddingData.groomGrandparents}
          </p>
        </div>

        {/* Bride Card */}
        <div className="w-full rounded-2xl bg-[#FAF8E6] border-[1.5px] border-[#C89B3C]/75 shadow-[0_12px_30px_rgba(139,30,43,0.08)] px-6 py-8 sm:px-8 sm:py-10 text-center flex flex-col items-center justify-center">
          <h2 className="font-script text-4xl sm:text-5xl text-[#8B1E2B] mb-3 leading-tight">
            {weddingData.brideFull}
          </h2>
          <p className="font-serif text-sm sm:text-base text-[#66693B] leading-relaxed font-medium">
            D/o {weddingData.brideParents}
          </p>
          <p className="font-serif text-sm sm:text-base text-[#66693B] leading-relaxed font-medium">
            Grand D/o {weddingData.brideGrandparents}
          </p>
        </div>
      </div>
    </section>
  );
}
