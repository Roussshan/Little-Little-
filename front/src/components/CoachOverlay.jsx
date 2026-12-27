import React, { useEffect, useState } from "react";
import LLIDrinks from "./LLI_Drinks";
import AskLLI from "./AskLLI";

// Shape a drink (or a saved creation) for the drink chat
function toCoachDrink(item) {
  const name = item.name || item.title;
  const abv = item.abv?.split(" • ")[0];
  return {
    id: item.id,
    name,
    subtitle: item.subtitle || item.summary,
    abv: item.abv,
    image: item.image || "/LL3.png",
    defaultQuestions: [
      `What is ${name} made of?`,
      abv ? `What does ${abv} mean?` : "What does ABV mean?",
      "How does this affect the body?",
      "What are alcohol-free alternatives?",
    ],
  };
}

// mode: "drink" | "general" | null (closed)
export default function CoachOverlay({ mode, item, onClose }) {
  const isOpen = mode !== null;
  const [shown, setShown] = useState(mode); // stays set while the sheet slides out
  const [generalUsed, setGeneralUsed] = useState(false);

  useEffect(() => {
    if (!mode) return;
    setShown(mode);
    if (mode === "general") setGeneralUsed(true);
  }, [mode]);

  useEffect(() => {
    if (!isOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [isOpen, onClose]);

  const drink = item ? toCoachDrink(item) : null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Ask LLI"
      className={`fixed inset-0 z-50 flex items-end justify-center transition-[visibility] duration-300 ${
        isOpen ? "visible" : "invisible"
      }`}
    >
      <div
        onClick={onClose}
        className={`absolute inset-0 bg-[#2B1A20]/40 transition-opacity duration-300 ${
          isOpen ? "opacity-100" : "opacity-0"
        }`}
      />
      <div
        className={`relative h-[94dvh] w-full max-w-3xl overflow-hidden rounded-t-[28px] bg-[#FBF3F2] shadow-2xl transition-transform duration-300 ease-out motion-reduce:transition-none ${
          isOpen ? "translate-y-0" : "translate-y-full"
        }`}
      >
        {drink && (
          <div className={shown === "drink" ? "h-full" : "hidden"}>
            <LLIDrinks
              key={drink.id}
              drink={drink}
              onBack={onClose}
              onViewDetails={onClose}
            />
          </div>
        )}
        {generalUsed && (
          <div className={shown === "general" ? "h-full" : "hidden"}>
            <AskLLI logoSrc="/LL3.png" onBack={onClose} />
          </div>
        )}
      </div>
    </div>
  );
}
