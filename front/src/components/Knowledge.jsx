import React from "react";
import {
  ChevronLeft,
  X,
  BookOpen,
  Search,
  Lightbulb,
  Thermometer,
  Wine,
  FlaskConical,
  Droplet,
  CheckCircle2,
  AlertTriangle,
  Sparkles,
} from "lucide-react";

const BottleLogo = ({ logoSrc, className = "w-28 h-20" }) => {
  if (logoSrc) {
    return (
      <img
        src={logoSrc}
        alt="LITTLE LITTLE Logo"
        className={`${className} object-contain`}
      />
    );
  }
  // Fallback SVG matching the tilted burgundy bottle mark
  return (
    <svg
      viewBox="0 0 180 90"
      className={className}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-label="LITTLE LITTLE Bottle Logo"
    >
      <g transform="rotate(-22 90 45)">
        <rect x="20" y="28" width="95" height="34" rx="8" fill="#5D0F1D" />
        <rect x="115" y="38" width="42" height="14" rx="4" fill="#5D0F1D" />
        <rect x="155" y="36" width="8" height="18" rx="2" fill="#5D0F1D" />
        <text
          x="67"
          y="53"
          textAnchor="middle"
          fill="#FFF9F7"
          fontSize="24"
          fontWeight="800"
          fontFamily="Georgia, serif"
          letterSpacing="2"
        >
          LL
        </text>
      </g>
    </svg>
  );
};

const APP_STEPS = [
  {
    step: 1,
    title: "Explore Drinks",
    desc: "Discover beverage categories and types",
  },
  {
    step: 2,
    title: "Choose Your Level",
    desc: "Toggle Beginner, Intermediate, or Advanced",
  },
  {
    step: 3,
    title: "Learn About Drinks",
    desc: "Explore ingredients, characteristics, and ABV",
  },
  {
    step: 4,
    title: "Discover Presets",
    desc: "Understand classic recipes and preparation",
  },
  {
    step: 5,
    title: "Ask LLI",
    desc: "Get educational answers from the AI assistant",
  },
  {
    step: 6,
    title: "Save Favourites",
    desc: "Keep drinks and LLI creations in your Wishlist",
  },
];

const KNOWLEDGE_TOPICS = [
  {
    icon: Thermometer,
    iconColor: "text-[#8B2C3B]",
    title: "What is ABV?",
    desc: "Alcohol by Volume & serving strength",
  },
  {
    icon: Wine,
    iconColor: "text-[#7A1E2C]",
    title: "Standard Drink",
    desc: "Units, volume, and processing times",
  },
  {
    icon: FlaskConical,
    iconColor: "text-[#B45309]",
    title: "Fermentation vs Distillation",
    desc: "Beer, wine, and spirits",
  },
  {
    icon: Droplet,
    iconColor: "text-[#7A1E2C]",
    title: "How Alcohol is Absorbed",
    desc: "Metabolism and biological factors",
  },
];

const DOS = [
  "Understand beverage ABV",
  "Track standard drink sizes",
  "Stay well-hydrated",
  "Never drink and drive",
];

const DONTS = [
  "Never mix with medications",
  "Never drink under pressure",
  "Never drive after drinking",
  "Never treat AI as medical advice",
];

export default function KnowledgeCentre({
  logoSrc = "", // Pass "/your-logo.png" to use your exact image file
  onBack = () => {},
  onClose = () => {},
}) {
  return (
    <div className="min-h-screen w-full bg-[#F7ECEB] text-[#2A1B1E] font-sans antialiased flex justify-center">
      {/* Main Container: Full-width on mobile, centered editorial card on desktop */}
      <div className="w-full max-w-3xl bg-[#FDF8F6] min-h-screen md:min-h-fit md:my-8 md:rounded-3xl md:shadow-[0_12px_40px_rgba(93,15,29,0.08)] md:border md:border-[#EAD6D6] flex flex-col overflow-hidden">
        {/* Sticky Top Header */}
        <header className="sticky top-0 z-20 bg-[#FDF8F6]/95 backdrop-blur-md border-b border-[#EEDEDE] px-4 sm:px-6 py-3.5 flex items-center justify-between">
          <button
            onClick={onBack}
            aria-label="Go back"
            className="p-2 -ml-2 rounded-full text-[#6B1D2A] hover:bg-[#F3E2E2] transition-colors"
          >
            <ChevronLeft className="w-6 h-6" />
          </button>

          <div className="text-center px-2">
            <h1 className="text-base sm:text-lg font-bold tracking-wider text-[#26171A] uppercase">
              Knowledge Centre
            </h1>
            <p className="text-[11px] sm:text-xs text-[#6B5A5E]">
              Everything you need to know about LITTLE LITTLE.
            </p>
          </div>

          <button
            onClick={onClose}
            aria-label="Close Knowledge Centre"
            className="w-8 h-8 rounded-full bg-[#F0DADA] text-[#6B1D2A] hover:bg-[#E7C7C7] flex items-center justify-center transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </header>

        {/* Scrollable Content */}
        <main className="flex-1 px-4 sm:px-6 py-5 space-y-4 sm:space-y-5">
          {/* 1. Central Brand Hero Card */}
          <section className="bg-white rounded-2xl border border-[#E7CECE] p-6 sm:p-8 flex flex-col items-center text-center shadow-[0_2px_10px_rgba(93,15,29,0.04)]">
            <BottleLogo
              logoSrc={logoSrc}
              className="w-36 h-24 sm:w-44 sm:h-28 mb-2"
            />
            <h2 className="text-2xl sm:text-3xl font-serif font-bold tracking-tight text-[#231417]">
              LITTLE LITTLE
            </h2>
            <p className="text-sm text-[#574549] mt-1">
              Understand more. Choose responsibly.
            </p>
            <span className="mt-3 inline-block px-3.5 py-1 rounded-full bg-[#F6E6E6] text-[#6B1D2A] text-[11px] font-medium tracking-wide">
              Official Handbook • Educational Resource
            </span>
          </section>

          {/* 2. What is Little Little */}
          <section className="bg-white rounded-2xl border border-[#EEDADA] p-5 shadow-[0_2px_8px_rgba(93,15,29,0.03)]">
            <h3 className="text-sm sm:text-base font-bold text-[#6B1D2A] uppercase tracking-wide">
              What is Little Little?
            </h3>
            <p className="text-xs sm:text-sm text-[#4A3B3E] leading-relaxed mt-1.5">
              LITTLE LITTLE is an educational beverage knowledge and
              harm-reduction platform designed to help adults understand
              alcoholic beverages, ingredients, recipes, alcohol content, and
              associated risks through accessible, evidence-based information.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 mt-4">
              <div className="flex items-start gap-2.5 p-3 rounded-xl bg-[#FBF4F3] border border-[#EEDEDE]">
                <BookOpen className="w-4 h-4 text-[#6B1D2A] shrink-0 mt-0.5" />
                <div>
                  <div className="text-xs font-bold text-[#2A1B1E]">Learn</div>
                  <div className="text-[11px] text-[#6B5A5E]">
                    Explore beverage knowledge
                  </div>
                </div>
              </div>

              <div className="flex items-start gap-2.5 p-3 rounded-xl bg-[#FBF4F3] border border-[#EEDEDE]">
                <Search className="w-4 h-4 text-[#6B1D2A] shrink-0 mt-0.5" />
                <div>
                  <div className="text-xs font-bold text-[#2A1B1E]">
                    Discover
                  </div>
                  <div className="text-[11px] text-[#6B5A5E]">
                    Understand drinks & recipes
                  </div>
                </div>
              </div>

              <div className="flex items-start gap-2.5 p-3 rounded-xl bg-[#FBF4F3] border border-[#EEDEDE]">
                <Lightbulb className="w-4 h-4 text-[#B45309] shrink-0 mt-0.5" />
                <div>
                  <div className="text-xs font-bold text-[#2A1B1E]">
                    Understand
                  </div>
                  <div className="text-[11px] text-[#6B5A5E]">
                    Make informed choices
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* 3. How to Use the App */}
          <section className="bg-white rounded-2xl border border-[#EEDADA] p-5 shadow-[0_2px_8px_rgba(93,15,29,0.03)]">
            <h3 className="text-sm sm:text-base font-bold text-[#6B1D2A] uppercase tracking-wide">
              How to Use the App
            </h3>
            <p className="text-xs text-[#6B5A5E] mt-0.5">
              6 simple steps to guide your journey
            </p>

            <div className="relative mt-4 space-y-3.5 pl-1">
              {/* Vertical connector line */}
              <div
                className="absolute left-[15px] top-3 bottom-3 w-px bg-[#EBD4D4]"
                aria-hidden="true"
              />

              {APP_STEPS.map((item) => (
                <div
                  key={item.step}
                  className="relative flex items-start gap-3"
                >
                  <div className="w-6 h-6 rounded-full bg-[#F3DFDF] text-[#6B1D2A] text-xs font-bold flex items-center justify-center shrink-0 z-10 border border-[#E7CECE]">
                    {item.step}
                  </div>
                  <div>
                    <div className="text-xs sm:text-sm font-bold text-[#2A1B1E]">
                      {item.title}
                    </div>
                    <div className="text-[11px] sm:text-xs text-[#6B5A5E]">
                      {item.desc}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* 4. Understand Your Drink */}
          <section className="bg-white rounded-2xl border border-[#EEDADA] p-5 shadow-[0_2px_8px_rgba(93,15,29,0.03)]">
            <h3 className="text-sm sm:text-base font-bold text-[#6B1D2A] uppercase tracking-wide">
              Understand Your Drink
            </h3>
            <p className="text-xs text-[#6B5A5E] mt-0.5">Alcohol Knowledge</p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 mt-4">
              {KNOWLEDGE_TOPICS.map(
                ({ icon: Icon, iconColor, title, desc }) => (
                  <div
                    key={title}
                    className="flex items-start gap-3 p-3 rounded-xl bg-[#FBF4F3] border border-[#EEDEDE]"
                  >
                    <Icon className={`w-4 h-4 ${iconColor} shrink-0 mt-0.5`} />
                    <div>
                      <div className="text-xs sm:text-sm font-bold text-[#2A1B1E]">
                        {title}
                      </div>
                      <div className="text-[11px] text-[#6B5A5E]">{desc}</div>
                    </div>
                  </div>
                ),
              )}
            </div>
          </section>

          {/* 5. Do's & Don'ts */}
          <section className="bg-white rounded-2xl border border-[#EEDADA] p-5 shadow-[0_2px_8px_rgba(93,15,29,0.03)]">
            <h3 className="text-sm sm:text-base font-bold text-[#6B1D2A] uppercase tracking-wide mb-3">
              Do&apos;s &amp; Don&apos;ts
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {/* Do's */}
              <div className="rounded-xl bg-[#EDF7F0] border border-[#CBE6D3] p-4">
                <div className="flex items-center gap-1.5 text-xs font-bold text-[#1E6B3A] uppercase mb-2.5">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Do&apos;s</span>
                </div>
                <ul className="space-y-1.5">
                  {DOS.map((item) => (
                    <li
                      key={item}
                      className="flex items-start gap-2 text-xs text-[#24412E]"
                    >
                      <span className="text-[#1E6B3A] font-bold">✓</span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Don'ts */}
              <div className="rounded-xl bg-[#FDF1F1] border border-[#EBCACA] p-4">
                <div className="flex items-center gap-1.5 text-xs font-bold text-[#7A1E2C] uppercase mb-2.5">
                  <AlertTriangle className="w-4 h-4" />
                  <span>Don&apos;ts</span>
                </div>
                <ul className="space-y-1.5">
                  {DONTS.map((item) => (
                    <li
                      key={item}
                      className="flex items-start gap-2 text-xs text-[#4A2026]"
                    >
                      <span className="text-[#7A1E2C] font-bold">!</span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </section>

          {/* 6. Responsible Drinking & Harm Reduction */}
          <section className="bg-white rounded-2xl border border-[#EEDADA] p-5 shadow-[0_2px_8px_rgba(93,15,29,0.03)]">
            <h3 className="text-sm sm:text-base font-bold text-[#6B1D2A] uppercase tracking-wide">
              Responsible Drinking &amp; Harm Reduction
            </h3>
            <p className="text-[11px] font-medium tracking-wider text-[#6B5A5E] uppercase mt-0.5">
              Know the risks. Make informed choices.
            </p>

            <div className="mt-3 rounded-xl bg-[#F8EDED] border border-[#E5CCCC] p-4">
              <div className="flex items-center gap-1.5 text-xs font-bold text-[#7A1E2C] uppercase mb-1">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                <span>Emergency Signs of Alcohol Poisoning</span>
              </div>
              <p className="text-xs text-[#4A2D31] leading-relaxed">
                Unconsciousness, slow or irregular breathing, seizures, unable
                to wake. Seek emergency medical assistance immediately.
              </p>
            </div>
          </section>

          {/* 7. Meet LLI */}
          <section className="bg-white rounded-2xl border border-[#EEDADA] p-4 sm:p-5 flex items-center gap-4 shadow-[0_2px_8px_rgba(93,15,29,0.03)]">
            <div className="relative shrink-0">
              <BottleLogo logoSrc={logoSrc} className="w-16 h-12" />
              <Sparkles className="w-3.5 h-3.5 text-[#D97706] absolute -bottom-0.5 right-0" />
            </div>
            <div>
              <h3 className="text-xs sm:text-sm font-bold text-[#6B1D2A] uppercase tracking-wide">
                Meet LLI – Little Little Intelligence
              </h3>
              <p className="text-xs text-[#574549] mt-0.5 leading-relaxed">
                Your AI companion for ingredients, recipes, ABV, and educational
                beverage facts. (Not a substitute for medical advice.)
              </p>
            </div>
          </section>

          {/* 8. Important Disclaimer */}
          <section className="rounded-2xl bg-[#F9EDED] border border-[#DEB9BA] p-4 sm:p-5">
            <h3 className="text-xs font-bold text-[#7A1E2C] uppercase tracking-wide mb-1">
              Important Disclaimer
            </h3>
            <p className="text-xs text-[#4A2D31] leading-relaxed">
              LITTLE LITTLE is strictly an educational and harm-reduction
              platform. We do not encourage alcohol consumption or promote
              excessive drinking. Alcohol consumption carries health risks.
              Always prioritize health, safety, and local laws.
            </p>
          </section>
        </main>

        {/* Footer */}
        <footer className="px-4 py-6 text-center border-t border-[#EEDEDE] bg-[#FAF1F0]">
          <div className="flex items-center justify-center gap-2 mb-2">
            <BottleLogo logoSrc={logoSrc} className="w-8 h-6" />
            <span className="text-xs font-semibold text-[#3B262A]">
              Learn responsibly. Stay informed.
            </span>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-x-2 gap-y-1 text-[11px] text-[#6B5A5E]">
            <a href="#about" className="hover:text-[#6B1D2A]">
              About Us
            </a>
            <span>•</span>
            <a href="#privacy" className="hover:text-[#6B1D2A]">
              Privacy Policy
            </a>
            <span>•</span>
            <a href="#terms" className="hover:text-[#6B1D2A]">
              Terms
            </a>
            <span>•</span>
            <a href="#contact" className="hover:text-[#6B1D2A]">
              Contact
            </a>
          </div>
          <p className="text-[11px] text-[#8C777C] mt-1">App Version 2.4.0</p>
        </footer>
      </div>
    </div>
  );
}
