import React, { useEffect } from "react";
import KnowledgeCentre from "./Knowledge";

export default function KnowledgeOverlay({ isOpen, onClose }) {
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

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Knowledge Centre"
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
        className={`relative h-[94dvh] w-full max-w-3xl overflow-y-auto overscroll-contain rounded-t-[28px] bg-[#FDF8F6] shadow-2xl transition-transform duration-300 ease-out motion-reduce:transition-none ${
          isOpen ? "translate-y-0" : "translate-y-full"
        }`}
      >
        <KnowledgeCentre
          logoSrc="/LL3.png"
          onBack={onClose}
          onClose={onClose}
        />
      </div>
    </div>
  );
}
