import React, { useState } from "react";

export default function WelcomePage({ onEnter }) {
  const [exiting, setExiting] = useState(false);

  const handleGetStarted = () => {
    setExiting(true);
    localStorage.setItem("little_little_age_verified", "true");
    setTimeout(() => {
      if (onEnter) onEnter();
    }, 350);
  };

  return (
    <div
      className={`relative min-h-screen w-full overflow-hidden bg-[#F5F3EE] text-[#231F1D] flex flex-col justify-center items-center px-4 py-8 sm:px-8 lg:px-12 transition-all duration-300 ${
        exiting ? "opacity-0 scale-[0.985]" : "opacity-100 scale-100"
      }`}
    >
      <style>{`
        @keyframes gentleFloat {
          0%, 100% { transform: translateY(0px) rotate(10deg); }
          50% { transform: translateY(-5px) rotate(12deg); }
        }
        @keyframes sparklePulse {
          0%, 100% { opacity: 0.45; transform: scale(0.95); }
          50% { opacity: 1; transform: scale(1.08); }
        }
        .animate-bottle {
          animation: gentleFloat 5s ease-in-out infinite;
        }
        .animate-sparkle {
          animation: sparklePulse 3.6s ease-in-out infinite;
        }
      `}</style>

      {/* Subtle paper grain & architectural corner grid */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 opacity-[0.35]"
        style={{
          backgroundImage:
            "radial-gradient(rgba(80, 65, 55, 0.14) 0.6px, transparent 0.6px)",
          backgroundSize: "18px 18px",
        }}
      />
      <svg
        aria-hidden="true"
        viewBox="0 0 320 320"
        className="pointer-events-none fixed -top-8 -right-8 h-56 w-56 sm:h-72 sm:w-72 text-[#D6D0C6]/70"
        fill="none"
      >
        <line
          x1="120"
          y1="0"
          x2="120"
          y2="320"
          stroke="currentColor"
          strokeWidth="1"
        />
        <line
          x1="230"
          y1="0"
          x2="230"
          y2="320"
          stroke="currentColor"
          strokeWidth="1"
        />
        <line
          x1="0"
          y1="105"
          x2="320"
          y2="105"
          stroke="currentColor"
          strokeWidth="1"
        />
        <line
          x1="0"
          y1="215"
          x2="320"
          y2="215"
          stroke="currentColor"
          strokeWidth="1"
        />
        <circle
          cx="230"
          cy="105"
          r="78"
          stroke="currentColor"
          strokeWidth="1"
        />
        <circle
          cx="230"
          cy="105"
          r="118"
          stroke="currentColor"
          strokeWidth="1"
        />
      </svg>

      {/* Subtle 4-point sparkles */}
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        className="pointer-events-none fixed bottom-16 right-10 sm:right-24 h-7 w-7 text-white/90 animate-sparkle"
        fill="currentColor"
      >
        <path d="M12 0L14.6 9.4L24 12L14.6 14.6L12 24L9.4 14.6L0 12L9.4 9.4L12 0Z" />
      </svg>

      {/* Responsive Container: Flex column on mobile -> Flex row on desktop */}
      <div className="relative z-10 w-full max-w-[440px] lg:max-w-5xl rounded-[32px] lg:rounded-[36px] lg:border lg:border-[#E5DFD5] lg:bg-[#FAF8F4]/80 p-5 sm:p-8 lg:p-10 xl:p-12 lg:shadow-[0_24px_70px_-24px_rgba(45,20,18,0.14)] lg:backdrop-blur-sm">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6 lg:gap-12">
          {/* LEFT / TOP: Bottle Mark + Brand + Line-Art Glasses */}
          <header className="flex flex-col items-center text-center lg:flex-1">
            {/* Tilted Burgundy Bottle */}
            <div className="animate-bottle pb-1 select-none">
              <img
                src="/LL3.png"
                alt="Little Little bottle logo"
                className="w-[280px] sm:w-[240px] lg:w-[300px] h-auto"
              />
            </div>

            <h1 className="font-serif text-[32px] sm:text-[38px] lg:text-[42px] font-normal leading-tight tracking-[0.08em] text-[#1D1917] uppercase">
              LITTLE LITTLE
            </h1>

            {/* Fine-line architectural botanical & glassware illustration */}
            <div className="pt-3 sm:pt-4 w-full max-w-[240px] sm:max-w-[270px]">
              <img
                src="/LL2.png"
                alt="Glassware and botanical illustration"
                className="w-full h-auto"
              />
            </div>
          </header>

          {/* RIGHT / BOTTOM: Pledge Card + CTA + Footer Notes */}
          <main className="w-full lg:flex-1 flex flex-col items-center gap-5 pt-2 lg:pt-0">
            <div className="w-full rounded-[22px] border border-[#E6E0D6] bg-[#FAF9F6] px-6 py-6 sm:px-8 sm:py-7 text-center shadow-[0_10px_28px_-14px_rgba(35,25,23,0.18)]">
              <p className="text-[17px] sm:text-[18px] font-semibold tracking-[-0.01em] text-[#231F1D]">
                Drink smarter, not harder.
              </p>
              <p className="pt-2.5 text-[14px] sm:text-[15px] leading-relaxed text-[#4E4842]">
                This app is strictly for education and harm reduction—please
                confirm you&apos;re of legal drinking age to enter.
              </p>
            </div>

            <button
              type="button"
              onClick={handleGetStarted}
              className="group relative flex w-full items-center justify-center rounded-full bg-[#5E0B18] px-7 py-4 text-[15px] sm:text-[16px] font-medium text-[#FDFBF7] shadow-[0_12px_24px_-8px_rgba(94,11,24,0.45)] transition-all duration-200 hover:bg-[#730F1F] hover:shadow-[0_14px_28px_-8px_rgba(94,11,24,0.55)] active:scale-[0.985] focus:outline-none focus:ring-2 focus:ring-[#5E0B18] focus:ring-offset-2 focus:ring-offset-[#F5F3EE] cursor-pointer"
            >
              <span>Confirm and get started</span>
              <svg
                className="absolute right-6 h-5 w-5 text-[#FDFBF7]/90 transition-transform duration-200 group-hover:translate-x-1"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={1.8}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3"
                />
              </svg>
            </button>

            <div className="flex flex-col items-center gap-2.5 pt-0.5 text-center">
              <p className="text-[12.5px] sm:text-[13px] text-[#6B655E]">
                By entering, you confirm you meet local age regulations.
              </p>

              {/* Pagination dots */}
              <div className="flex items-center gap-1.5" aria-hidden="true">
                <span className="h-1.5 w-1.5 rounded-full bg-[#5E0B18]" />
                <span className="h-1.5 w-1.5 rounded-full bg-[#D3CCC2]" />
                <span className="h-1.5 w-1.5 rounded-full bg-[#D3CCC2]" />
              </div>

              <p className="text-[12.5px] sm:text-[13px] text-[#6B655E]">
                Minimal educational pledge
              </p>
            </div>
          </main>
        </div>
      </div>
    </div>
  );
}
