import React, { useEffect, useRef, useState } from "react";

const SERIF = { fontFamily: "'Playfair Display', Georgia, serif" };
const EXIT_MS = 320;

export default function WishlistModal({
  isOpen,
  onClose,
  savedDrinks = [],
  creations = [],
  onRemoveDrink,
  onOpenCoach,
  onRemoveCreation,
}) {
  const [mounted, setMounted] = useState(isOpen);
  const [shown, setShown] = useState(false);
  const [tab, setTab] = useState("drinks");
  const [menuId, setMenuId] = useState(null);
  const [leavingId, setLeavingId] = useState(null);
  const [dragY, setDragY] = useState(0);
  const startY = useRef(null);
  const closeRef = useRef(null);

  // Keep the sheet in the DOM long enough to animate out
  useEffect(() => {
    if (isOpen) {
      setMounted(true);
      const t = setTimeout(() => setShown(true), 20);
      return () => clearTimeout(t);
    }
    setShown(false);
    setMenuId(null);
    const t = setTimeout(() => setMounted(false), EXIT_MS);
    return () => clearTimeout(t);
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e) => {
      if (e.key !== "Escape") return;
      if (menuId) setMenuId(null);
      else onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isOpen, menuId, onClose]);

  useEffect(() => {
    if (shown) closeRef.current?.focus({ preventScroll: true });
  }, [shown]);

  if (!mounted) return null;

  const remove = (id) => {
    if (leavingId) return;
    setMenuId(null);
    setLeavingId(id);
    setTimeout(() => {
      onRemoveDrink(id);
      setLeavingId(null);
    }, 220);
  };

  const endDrag = () => {
    if (dragY > 110) onClose();
    startY.current = null;
    setDragY(0);
  };

  const tabClass = (id) =>
    `relative z-10 flex items-center justify-center gap-2 py-3 text-[13px] sm:text-sm font-semibold uppercase transition-colors ${
      tab === id ? "text-white" : "text-[#6B6064]"
    }`;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center"
      role="dialog"
      aria-modal="true"
      aria-label="My wishlist"
    >
      <div
        onClick={onClose}
        className={`absolute inset-0 bg-[#2B1A20]/30 transition-opacity duration-300 motion-reduce:transition-none ${
          shown ? "opacity-100" : "opacity-0"
        }`}
      />

      <div
        onClick={() => setMenuId(null)}
        style={{
          transform: shown ? `translateY(${dragY}px)` : "translateY(100%)",
          transition: startY.current
            ? "none"
            : `transform ${EXIT_MS}ms cubic-bezier(.32,.72,0,1)`,
        }}
        className="relative flex h-[72dvh] w-full max-w-2xl flex-col rounded-t-[32px] bg-[var(--sheet)] text-[#1C1618] shadow-[0_-12px_40px_-16px_rgba(60,20,35,0.35)] motion-reduce:!transition-none"
      >
        <div
          onPointerDown={(e) => {
            startY.current = e.clientY;
            e.currentTarget.setPointerCapture(e.pointerId);
          }}
          onPointerMove={(e) => {
            if (startY.current !== null)
              setDragY(Math.max(0, e.clientY - startY.current));
          }}
          onPointerUp={endDrag}
          onPointerCancel={endDrag}
          className="flex cursor-grab touch-none justify-center pb-4 pt-3"
        >
          <span className="h-[5px] w-10 rounded-full bg-[#D8CDD0]" />
        </div>

        <div className="px-5">
          <div className="flex items-start justify-between gap-3">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
              <h2
                style={SERIF}
                className="text-[26px] font-bold uppercase leading-tight"
              >
                My Wishlist <span aria-hidden="true">♡</span>
              </h2>
              <span className="rounded-full bg-[var(--soft)] px-3.5 py-1 text-[13px] font-medium text-[var(--accent-deep)]">
                {savedDrinks.length + creations.length} saved
              </span>
            </div>
            <button
              ref={closeRef}
              type="button"
              onClick={onClose}
              aria-label="Close wishlist"
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-black/5 text-[#5F5558] active:scale-95"
            >
              ✕
            </button>
          </div>
          <p className="mt-1 text-sm text-[#5F5558]">
            Your favourite drinks and creations, all in one place.
          </p>

          <div className="relative mt-5 grid grid-cols-2 rounded-2xl bg-black/5 p-1">
            <span
              aria-hidden="true"
              className={`absolute inset-y-1 left-1 w-[calc(50%-4px)] rounded-xl bg-[var(--accent)] transition-transform duration-300 ${
                tab === "creations" ? "translate-x-full" : ""
              }`}
            />
            <button
              type="button"
              aria-pressed={tab === "drinks"}
              onClick={() => setTab("drinks")}
              className={tabClass("drinks")}
            >
              ♥ Saved Drinks
            </button>
            <button
              type="button"
              aria-pressed={tab === "creations"}
              onClick={() => setTab("creations")}
              className={tabClass("creations")}
            >
              ✦ My LLI Creations
            </button>
          </div>
        </div>

        <div className="mt-4 flex-1 overflow-y-auto overscroll-contain px-5 pb-[calc(1.5rem+env(safe-area-inset-bottom))]">
          {tab === "drinks" && savedDrinks.length === 0 && (
            <Empty
              title="No saved drinks yet"
              text="Tap the heart on a drink card to keep it here."
            />
          )}
          {tab === "creations" && creations.length === 0 && (
            <Empty
              title="No creations yet"
              text="Ideas you save from Ask LLI appear here."
            />
          )}

          <ul>
            {tab === "drinks" &&
              savedDrinks.map((d) => (
                <li
                  key={d.id}
                  className={`relative transition-all duration-200 ${
                    leavingId === d.id ? "translate-x-8 opacity-0" : ""
                  }`}
                >
                  <div className="mb-3 flex items-center gap-2 rounded-[20px] border border-[var(--line)] bg-white p-3.5 shadow-[0_3px_10px_-6px_rgba(120,40,65,0.25)]">
                    <button
                      type="button"
                      onClick={() => onOpenCoach(d)}
                      className="flex min-w-0 flex-1 items-center gap-4 text-left"
                    >
                      <span className="flex h-[68px] w-[68px] shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-[var(--soft)]">
                        {/* add a transparent PNG as drink.cutout to get the bottle look */}
                        <img
                          src={d.cutout || d.image}
                          alt=""
                          loading="lazy"
                          className={
                            d.cutout
                              ? "h-[88%] object-contain"
                              : "h-full w-full object-cover"
                          }
                        />
                      </span>
                      <span className="min-w-0">
                        <span className="block truncate text-base font-bold">
                          {d.name}
                        </span>
                        <span className="block truncate text-sm text-[#776C70]">
                          {d.subtitle.split(" (")[0]} • {d.abv.split(" • ")[0]}
                        </span>
                        <span className="block truncate text-sm text-[#776C70]">
                          {d.tagline || d.note}
                        </span>
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() => remove(d.id)}
                      aria-label={`Remove ${d.name}`}
                      className="h-10 w-10 shrink-0 text-2xl text-[var(--accent)] transition active:scale-75"
                    >
                      ♥
                    </button>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setMenuId(menuId === d.id ? null : d.id);
                      }}
                      aria-label={`More options for ${d.name}`}
                      aria-expanded={menuId === d.id}
                      className="h-10 w-8 shrink-0 font-bold text-[#8D8286]"
                    >
                      •••
                    </button>
                  </div>

                  {menuId === d.id && (
                    <div className="absolute right-3 top-16 z-20 w-44 rounded-2xl border border-[var(--line)] bg-white p-1.5 shadow-xl">
                      <button
                        type="button"
                        onClick={() => onOpenCoach(d)}
                        className="block w-full rounded-xl px-3 py-2.5 text-left text-sm hover:bg-[var(--soft)]"
                      >
                        Ask LLI Coach
                      </button>
                      <button
                        type="button"
                        onClick={() => remove(d.id)}
                        className="block w-full rounded-xl px-3 py-2.5 text-left text-sm text-[#B3264A] hover:bg-[var(--soft)]"
                      >
                        Remove
                      </button>
                    </div>
                  )}
                </li>
              ))}

            {tab === "creations" &&
              creations.map((c) => (
                <li
                  key={c.id}
                  className="mb-3 flex items-center gap-3 rounded-[20px] border border-[var(--line)] bg-white p-4"
                >
                  <button
                    type="button"
                    onClick={() => onOpenCoach(c)}
                    className="min-w-0 flex-1 text-left"
                  >
                    <span className="block font-bold">{c.title}</span>
                    <span className="block text-sm text-[#776C70]">
                      {c.summary}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onRemoveCreation(c.id)}
                    aria-label={`Delete ${c.title}`}
                    className="h-9 w-9 text-[#8D8286]"
                  >
                    ✕
                  </button>
                </li>
              ))}
          </ul>
        </div>
      </div>
    </div>
  );
}

function Empty({ title, text }) {
  return (
    <div className="mt-4 rounded-2xl border border-dashed border-[var(--line)] bg-white/70 p-8 text-center">
      <p className="font-semibold">{title}</p>
      <p className="mt-1 text-sm text-[#776C70]">{text}</p>
    </div>
  );
}
