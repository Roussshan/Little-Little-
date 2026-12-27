import React, { useEffect, useState } from "react";

export default function DrinkCard({
  drink,
  isAdded,
  onToggleAdd,
  onContinueWithLLI,
}) {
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

  const handleAddClick = (e) => {
    e.stopPropagation();
    onToggleAdd?.(drink.id);
  };

  const handleContinueClick = (e) => {
    e.stopPropagation();
    if (!isAdded) {
      onToggleAdd?.(drink.id);
    }
    setIsOpen(false);
    onContinueWithLLI?.(drink);
  };

  const badgeLabel =
    drink.badge || (drink.level === "beginner" ? "LEARN" : "INFO");
  const isLearnBadge = badgeLabel.toUpperCase() === "LEARN";

  return (
    <>
      {/* CLOSED CARD: Matches the catalog card in the reference */}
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
            src={drink.image}
            alt={drink.name}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
          />

          <button
            type="button"
            onClick={handleAddClick}
            aria-label={isAdded ? `Remove ${drink.name}` : `Save ${drink.name}`}
            className="absolute top-2 right-2 flex h-8 w-8 items-center justify-center rounded-full bg-white/85 text-base text-[#4A433D] backdrop-blur-xs transition hover:bg-white cursor-pointer"
          >
            {isAdded ? "♥" : "♡"}
          </button>

          <span
            className={`absolute bottom-2 right-2 rounded-md px-2 py-0.5 text-[10px] font-bold tracking-wider text-white ${
              isLearnBadge ? "bg-[#2C6E3F]" : "bg-[#657536]"
            }`}
          >
            {badgeLabel}
          </span>
        </div>

        <div className="mt-2.5 flex flex-col gap-0.5">
          <p className="text-[11px] font-medium text-[#5A524B]">{drink.abv}</p>
          <h3 className="text-sm sm:text-[15px] font-bold leading-snug text-[#1E1A18] line-clamp-1">
            {drink.name}
          </h3>
          <p className="text-[11px] sm:text-xs text-[#6B645C] line-clamp-1">
            {drink.subtitle || `${drink.type} · ${drink.level}`}
          </p>
        </div>
      </article>

      {/* OPENED MODAL: Cream editorial sheet matching reference */}
      {isOpen && (
        <div
          onClick={() => setIsOpen(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#1E1A18]/55 p-3 sm:p-6 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
          aria-label={drink.name}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative flex max-h-[88vh] w-full max-w-[440px] sm:max-w-xl lg:max-w-2xl flex-col overflow-y-auto rounded-[28px] border border-[#E5DFD5] bg-[#FAF8F4] p-5 sm:p-7 text-[#1E1A18] shadow-[0_24px_70px_-18px_rgba(24,16,14,0.45)]"
          >
            {/* Top-right Close button */}
            <div className="flex justify-end pb-2">
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                aria-label="Close drink details"
                className="flex h-10 w-10 items-center justify-center rounded-full bg-[#EFECE6] text-base font-medium text-[#4A433D] transition hover:bg-[#E4DFD6] cursor-pointer"
              >
                ✕
              </button>
            </div>

            {/* Centered Framed Image */}
            <div className="mx-auto w-full max-w-[340px] sm:max-w-[420px] overflow-hidden rounded-2xl border border-[#EAE4DA] bg-[#F3F0EA] p-3">
              <div className="relative flex h-64 w-full items-center justify-center overflow-hidden rounded-3xl border border-[var(--line)] bg-[#FBF9F5] p-4 sm:h-72">
                <img
                  src={drink.image}
                  alt={drink.name}
                  className="h-full w-full object-contain select-none"
                />
              </div>
            </div>

            {/* Title, Subline & Educational Copy */}
            <div className="mt-5 flex flex-col items-center text-center">
              <h2 className="font-serif text-2xl sm:text-[30px] font-bold tracking-[0.04em] text-[#1D1917] uppercase">
                {drink.name}
              </h2>
              <p className="mt-1 text-xs sm:text-sm font-medium text-[#5A524B]">
                {drink.subtitle || `${drink.type} • ${drink.abv}`}
              </p>

              <p className="mt-3.5 max-w-lg text-sm sm:text-[15px] leading-relaxed text-[#3A342F]">
                {drink.oneLiner || drink.note}
              </p>

              {/* Pill Chips: ABV & Approx Price */}
              <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
                <span className="rounded-full bg-[#EFECE6] px-4 py-1.5 text-xs sm:text-sm font-semibold text-[#2C2623]">
                  {drink.abv}
                </span>
                <span className="rounded-full bg-[#EFECE6] px-4 py-1.5 text-xs sm:text-sm font-medium text-[#2C2623]">
                  Approx. {drink.avgPrice} (varies)
                </span>
              </div>

              {/* Standard Drink Caption */}
              <p className="mt-3.5 text-xs sm:text-[13px] text-[#6B645C]">
                1 standard drink = ~330ml of 4.5% lager. Drink responsibly.
              </p>
            </div>

            {/* Bottom Action Buttons */}

            <div className="mt-6 flex flex-row items-center gap-3">
              <button
                type="button"
                onClick={handleAddClick}
                aria-label={isAdded ? "Remove from saved" : "Add to saved"}
                title={isAdded ? "Added" : "Add"}
                className={`flex h-12 w-12 sm:h-14 sm:w-14 shrink-0 items-center justify-center rounded-full text-xl font-semibold transition cursor-pointer ${
                  isAdded
                    ? "bg-[#2C6E3F] text-white"
                    : "bg-[#5E0B18] text-[#FDFBF7] hover:bg-[#730F1F]"
                }`}
              >
                {isAdded ? "✓" : "+"}
              </button>

              <button
                type="button"
                onClick={handleContinueClick}
                className="flex flex-1 h-12 sm:h-14 items-center justify-center gap-2 rounded-full bg-[#5E0B18] px-6 text-sm sm:text-[15px] font-semibold text-[#FDFBF7] shadow-[0_10px_24px_-10px_rgba(94,11,24,0.55)] transition hover:bg-[#730F1F] cursor-pointer"
              >
                <span>Continue with LLI</span>
                <span aria-hidden="true">→</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
