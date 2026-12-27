import React, { useEffect, useState } from "react";

export default function PresetDrinkCard({ preset, isAdded, onToggleAdd }) {
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e) => {
      if (e.key === "Escape") setIsOpen(false);
    };

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen]);

  const handleSaveClick = (e) => {
    e.stopPropagation();
    onToggleAdd?.(preset.id);
  };

  return (
    <>
      {/* CLOSED PRESET CARD (matches the background cards in the Preset tab) */}
      <article
        onClick={() => setIsOpen(true)}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            setIsOpen(true);
          }
        }}
        className="group flex cursor-pointer flex-col rounded-2xl border border-[#E5DFD5] bg-[#FAF8F4] p-2.5 sm:p-3 shadow-[0_4px_16px_-10px_rgba(30,25,23,0.14)] transition hover:border-[#C9B9AC] focus:outline-none focus:ring-2 focus:ring-[#5E0B18]/40"
      >
        <div className="relative aspect-[4/3.6] w-full overflow-hidden rounded-xl bg-white">
          <img
            src={preset.image}
            alt={preset.name}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
          />
          

          <button
            type="button"
            onClick={handleSaveClick}
            aria-label={
              isAdded ? `Remove ${preset.name}` : `Save ${preset.name}`
            }
            className="absolute top-2 right-2 flex h-8 w-8 items-center justify-center rounded-full bg-white/85 text-base text-[#4A433D] backdrop-blur-xs transition hover:bg-white cursor-pointer"
          >
            {isAdded ? "♥" : "♡"}
          </button>

          <span className="absolute bottom-2 right-2 rounded-full bg-[var(--accent-deep,#A32F50)] px-3 py-1 text-[9px] font-bold uppercase tracking-wider text-white shadow-md">
            view Recipe
          </span>
        </div>

        <div className="mt-2.5 flex flex-col gap-0.5">
          <p className="text-[11px] font-medium text-[#5A524B]">
            {preset.abv} · {preset.prepTime}
          </p>
          <h3 className="text-sm sm:text-[15px] font-bold leading-snug text-[#1E1A18] line-clamp-1">
            {preset.name}
          </h3>
          <p className="text-[11px] sm:text-xs text-[#6B645C] line-clamp-1">
            {preset.subtitle}
          </p>
        </div>
      </article>

      {/* OPENED RECIPE MODAL */}
      {isOpen && (
        <div
          onClick={() => setIsOpen(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#1E1A18]/55 p-3 sm:p-6 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
          aria-label={preset.name}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative flex max-h-[90vh] w-full max-w-[440px] sm:max-w-xl lg:max-w-2xl flex-col overflow-y-auto rounded-[28px] border border-[#E5DFD5] bg-[#FAF8F4] text-[#1E1A18] shadow-[0_24px_70px_-18px_rgba(24,16,14,0.45)]"
          >
            {/* Hero Image with floating Close button */}
            <div className="relative p-3 sm:p-4 pb-0">
                                <div className="relative flex h-64 w-full items-center justify-center overflow-hidden rounded-3xl border border-[var(--line)] bg-[#FBF9F5] p-4 sm:h-72">
<img
                  src={preset.image}
                  alt={preset.name}    
                  className="h-full w-full object-contain select-none"

                />

                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  aria-label="Close recipe"
                  className="absolute top-3 right-3 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-sm font-semibold text-[#4A433D] shadow-xs backdrop-blur-xs transition hover:bg-white cursor-pointer"
                >
                  ✕
                </button>
              </div>
            </div>

            {/* Scrollable Body Content */}
            <div className="flex flex-col gap-4 px-5 py-5 sm:px-7 sm:py-6">
              {/* Title & Description */}
              <div className="text-center">
                <h2 className="font-serif text-2xl sm:text-[30px] font-bold tracking-[0.04em] text-[#1D1917] uppercase">
                  {preset.name}
                </h2>
                <p className="mt-1 text-xs sm:text-sm font-medium text-[#5A524B]">
                  {preset.subtitle}
                </p>
              </div>

              <p className="text-[13px] sm:text-sm leading-relaxed text-[#3A342F]">
                {preset.description}
              </p>

              {/* WHAT YOU NEED (2-column compact grid) */}
              <section>
                <h3 className="mb-1.5 text-[11px] font-bold uppercase tracking-[0.08em] text-[#4A433D]">
                  What You Need
                </h3>
                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-1 text-[12.5px] sm:text-[13px] text-[#2C2623]">
                  {preset.ingredients.map((item, idx) => (
                    <li key={idx} className="flex items-start gap-1.5">
                      <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-[#4A433D]" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </section>

              {/* HOW TO MAKE IT (numbered steps) */}
              <section>
                <h3 className="mb-1.5 text-[11px] font-bold uppercase tracking-[0.08em] text-[#4A433D]">
                  How To Make It
                </h3>
                <ol className="flex flex-col gap-1.5 text-[12.5px] sm:text-[13px] leading-snug text-[#2C2623]">
                  {preset.steps.map((step, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <span className="shrink-0 font-semibold text-[#5E0B18]">
                        {idx + 1}.
                      </span>
                      <span>{step}</span>
                    </li>
                  ))}
                </ol>
              </section>

              {/* ABV & Prep Time Pills */}
              <div className="flex flex-col items-center gap-1.5 pt-1">
                <div className="grid w-full grid-cols-2 gap-2.5">
                  <div className="flex items-center justify-center gap-1.5 rounded-full bg-[#EFECE6] px-4 py-2 text-xs sm:text-[13px] font-semibold text-[#2C2623]">
                    <span aria-hidden="true">🍸</span>
                    <span>Approx. {preset.abv}</span>
                  </div>
                  <div className="flex items-center justify-center gap-1.5 rounded-full bg-[#EFECE6] px-4 py-2 text-xs sm:text-[13px] font-semibold text-[#2C2623]">
                    <span aria-hidden="true">⏱</span>
                    <span>{preset.prepTime}</span>
                  </div>
                </div>
                <p className="text-[11px] text-[#6B645C]">
                  Note: Alcohol strength varies by pour.
                </p>
              </div>

              {/* BAR TOOLS */}
              {preset.tools && (
                <section>
                  <h3 className="mb-1 text-[11px] font-bold uppercase tracking-[0.08em] text-[#4A433D]">
                    Bar Tools
                  </h3>
                  <p className="flex items-start gap-1.5 text-[12.5px] sm:text-[13px] text-[#2C2623]">
                    <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-[#4A433D]" />
                    <span>{preset.tools}</span>
                  </p>
                </section>
              )}

              {/* PRO TIPS */}
              {preset.tips?.length > 0 && (
                <section>
                  <h3 className="mb-1.5 text-[11px] font-bold uppercase tracking-[0.08em] text-[#4A433D]">
                    Pro Tips
                  </h3>
                  <ul className="flex flex-col gap-1 text-[12.5px] sm:text-[13px] leading-snug text-[#2C2623]">
                    {preset.tips.map((tip, idx) => (
                      <li key={idx} className="flex items-start gap-1.5">
                        <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-[#4A433D]" />
                        <span>{tip}</span>
                      </li>
                    ))}
                  </ul>
                </section>
              )}

              {/* TASTING NOTES & PAIRING */}
              {preset.pairing?.length > 0 && (
                <section>
                  <h3 className="mb-1.5 text-[11px] font-bold uppercase tracking-[0.08em] text-[#4A433D]">
                    Tasting Notes &amp; Pairing
                  </h3>
                  <ul className="flex flex-col gap-1 text-[12.5px] sm:text-[13px] leading-snug text-[#2C2623]">
                    {preset.pairing.map((note, idx) => (
                      <li key={idx} className="flex items-start gap-1.5">
                        <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-[#4A433D]" />
                        <span>{note}</span>
                      </li>
                    ))}
                  </ul>
                </section>
              )}

              {/* Bottom Meta Pills: Glass | Difficulty | Calories */}
              <div className="flex flex-wrap items-center justify-center gap-2 pt-2">
                <span className="rounded-full bg-[#EFECE6] px-3.5 py-1.5 text-[11.5px] sm:text-xs font-medium text-[#2C2623]">
                  Glass: {preset.glass}
                </span>
                <span className="rounded-full bg-[#EFECE6] px-3.5 py-1.5 text-[11.5px] sm:text-xs font-medium text-[#2C2623]">
                  Difficulty: {preset.difficulty}
                </span>
                <span className="rounded-full bg-[#EFECE6] px-3.5 py-1.5 text-[11.5px] sm:text-xs font-medium text-[#2C2623]">
                  {preset.calories}
                </span>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
