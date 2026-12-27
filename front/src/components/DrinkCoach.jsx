import React, { useEffect, useMemo, useRef, useState } from "react";

function buildContextGreeting(selectedDrinks) {
  if (!selectedDrinks.length) {
    return {
      id: "greeting-empty",
      role: "assistant",
      text: "Hey! No drinks are in your session yet—ask me anything about pacing, mixers, ABV, or Indian state rules, or add drinks from the grid for tailored advice.",
    };
  }

  const names = selectedDrinks.map((d) => d.name).join(", ");
  const highestAbv = selectedDrinks
    .map((d) => d.abv)
    .filter(Boolean)
    .join(" · ");

  return {
    id: `greeting-${selectedDrinks.map((d) => d.id).join("-")}`,
    role: "assistant",
    text: `Session loaded with ${selectedDrinks.length} drink${
      selectedDrinks.length > 1 ? "s" : ""
    }: ${names}${highestAbv ? ` (ABV: ${highestAbv})` : ""}. Ask about pairings, mixing do's & don'ts, or how to space them out.`,
  };
}

function generateMockCoachReply(prompt, selectedDrinks) {
  const lower = prompt.toLowerCase();
  const names = selectedDrinks.map((d) => d.name);

  if (!selectedDrinks.length) {
    return "General harm-reduction baseline: pair every alcoholic pour with a full glass of water, avoid energy-drink/alcohol combos, and eat protein/fat beforehand. Select a drink card to get ratio-specific notes.";
  }

  if (
    lower.includes("don't") ||
    lower.includes("dont") ||
    lower.includes("avoid") ||
    lower.includes("mix")
  ) {
    return `For ${names.join(" + ")}: avoid stacking high-sugar syrups or caffeine on top of these pours. If you switch between them, keep ratios consistent and don't chase a stronger spirit with shots.`;
  }

  if (
    lower.includes("pair") ||
    lower.includes("food") ||
    lower.includes("good with")
  ) {
    return `Good pairings for ${names.join(", ")}: salty/umami snacks (roasted nuts, kebabs, cheese) slow down absorption, while citrus or sparkling water resets your palate between rounds.`;
  }

  return `Session check (${names.join(", ")}): start with the lowest-ABV option first, use a 1:1 water buffer between glasses, and verify your local state's legal age & ABV rules before pouring.`;
}

export default function DrinkCoachChat({
  selectedDrinks = [],
  onRemoveDrink,
  onSendMessage,
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState("");
  const [isThinking, setIsThinking] = useState(false);
  const messagesEndRef = useRef(null);

  const contextKey = useMemo(
    () => selectedDrinks.map((d) => d.id).join("|"),
    [selectedDrinks],
  );

  const [messages, setMessages] = useState(() => [
    buildContextGreeting(selectedDrinks),
  ]);

  // Refresh the opening context message if the user hasn't started chatting yet
  // (or append a subtle context update note if they add/remove drinks mid-session)
  const prevContextKeyRef = useRef(contextKey);
  useEffect(() => {
    if (prevContextKeyRef.current === contextKey) return;
    prevContextKeyRef.current = contextKey;

    setMessages((prev) => {
      const hasUserMessages = prev.some((m) => m.role === "user");
      if (!hasUserMessages) {
        return [buildContextGreeting(selectedDrinks)];
      }
      return [
        ...prev,
        {
          id: `ctx-${Date.now()}`,
          role: "assistant",
          text: selectedDrinks.length
            ? `Updated context: ${selectedDrinks.map((d) => d.name).join(", ")}.`
            : "Context cleared—now in general drinking-guide mode.",
        },
      ];
    });
  }, [contextKey, selectedDrinks]);

  useEffect(() => {
    if (!isOpen) return;

    const onKeyDown = (e) => {
      if (e.key === "Escape") setIsOpen(false);
    };

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [isOpen]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isOpen]);

  const sendPrompt = async (text) => {
    const trimmed = text.trim();
    if (!trimmed || isThinking) return;

    const userMsg = { id: `u-${Date.now()}`, role: "user", text: trimmed };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setIsThinking(true);

    try {
      const replyText = onSendMessage
        ? await onSendMessage(trimmed, selectedDrinks)
        : generateMockCoachReply(trimmed, selectedDrinks);

      setMessages((prev) => [
        ...prev,
        { id: `a-${Date.now()}`, role: "assistant", text: replyText },
      ]);
    } finally {
      setIsThinking(false);
    }
  };

  const quickPrompts = selectedDrinks.length
    ? [
        "What pairs best with these?",
        "Do's & don'ts for mixing these",
        "Best order & water pacing",
      ]
    : [
        "How does the 1:1 water rule work?",
        "Beginner-friendly low ABV mixes",
        "What should I avoid mixing?",
      ];

  const hasContext = selectedDrinks.length > 0;

  return (
    <>
      {/* FLOATING BUTTON */}
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        aria-label="Open drink coach chatbot"
        className={`fixed bottom-5 right-5 z-40 flex items-center gap-2.5 rounded-full px-4 py-3 text-sm font-semibold shadow-2xl transition-all cursor-pointer active:scale-95 ${
          hasContext
            ? "border border-amber-300 bg-amber-400 text-stone-950 shadow-amber-500/30 hover:bg-amber-300"
            : "border border-stone-700 bg-stone-900/95 text-stone-100 shadow-black/60 backdrop-blur-md hover:border-amber-400/60"
        }`}
      >
        <span className="text-base leading-none">💬</span>
        <span>{hasContext ? "Coach" : "Ask Coach"}</span>
        {hasContext && (
          <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-stone-950 px-1.5 text-[11px] font-bold text-amber-300">
            {selectedDrinks.length}
          </span>
        )}
      </button>

      {/* ~90% SCREEN CHAT OVERLAY */}
      {isOpen && (
        <div
          onClick={() => setIsOpen(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-3 sm:p-5 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label="little little Drink Coach"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="flex h-[90vh] w-[94vw] sm:w-[90vw] max-w-5xl flex-col overflow-hidden rounded-3xl border border-stone-700/80 bg-[#120f0d] text-stone-100 shadow-2xl"
          >
            {/* Header */}
            <div className="flex items-center justify-between gap-3 border-b border-stone-800/90 bg-stone-950/70 px-5 py-4 sm:px-7">
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="font-serif text-xl sm:text-2xl text-stone-50">
                    little<span className="text-amber-400"> little</span> Coach
                  </h2>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[10px] font-medium uppercase tracking-wider ${
                      hasContext
                        ? "border border-amber-400/40 bg-amber-400/15 text-amber-300"
                        : "border border-stone-700 bg-stone-900 text-stone-400"
                    }`}
                  >
                    {hasContext
                      ? `${selectedDrinks.length} in context`
                      : "General mode"}
                  </span>
                </div>
                <p className="text-xs text-stone-400">
                  Pairings, mixing warnings, ABV pacing &amp; harm reduction
                </p>
              </div>

              <button
                type="button"
                onClick={() => setIsOpen(false)}
                aria-label="Close chat overlay"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-stone-700 bg-stone-900 text-stone-300 hover:border-amber-400/60 hover:text-white cursor-pointer"
              >
                ✕
              </button>
            </div>

            {/* Selected Drinks Context Strip */}
            <div className="border-b border-stone-800/70 bg-stone-900/45 px-5 py-2.5 sm:px-7">
              {hasContext ? (
                <div className="flex items-center gap-2 overflow-x-auto pb-0.5">
                  <span className="shrink-0 text-[11px] uppercase tracking-wider text-stone-500">
                    Context:
                  </span>
                  {selectedDrinks.map((drink) => (
                    <span
                      key={drink.id}
                      className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-amber-400/30 bg-amber-400/10 px-3 py-1 text-xs text-amber-200"
                    >
                      <span>{drink.name}</span>
                      {onRemoveDrink && (
                        <button
                          type="button"
                          onClick={() => onRemoveDrink(drink.id)}
                          aria-label={`Remove ${drink.name} from context`}
                          className="text-amber-300/80 hover:text-white cursor-pointer"
                        >
                          ×
                        </button>
                      )}
                    </span>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-stone-400">
                  No drinks selected yet — tap <strong>+ Add</strong> on any
                  card to attach it to this conversation.
                </p>
              )}
            </div>

            {/* Messages */}
            <div className="flex-1 space-y-3.5 overflow-y-auto px-5 py-5 sm:px-7">
              {messages.map((msg) => {
                const isUser = msg.role === "user";
                return (
                  <div
                    key={msg.id}
                    className={`flex ${isUser ? "justify-end" : "justify-start"}`}
                  >
                    <div
                      className={`max-w-[85%] sm:max-w-[72%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                        isUser
                          ? "bg-amber-400 text-stone-950 font-medium"
                          : "border border-stone-800 bg-stone-900/85 text-stone-200"
                      }`}
                    >
                      {msg.text}
                    </div>
                  </div>
                );
              })}

              {isThinking && (
                <div className="flex justify-start">
                  <div className="rounded-2xl border border-stone-800 bg-stone-900/70 px-4 py-2.5 text-xs text-stone-400">
                    Thinking through ratios &amp; pacing…
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Quick prompts + Composer */}
            <div className="border-t border-stone-800/90 bg-stone-950/80 px-5 py-3.5 sm:px-7 space-y-3">
              <div className="flex gap-2 overflow-x-auto pb-0.5">
                {quickPrompts.map((q) => (
                  <button
                    key={q}
                    type="button"
                    onClick={() => sendPrompt(q)}
                    className="shrink-0 rounded-full border border-stone-700 bg-stone-900 px-3 py-1.5 text-xs text-stone-300 hover:border-amber-400/60 hover:text-amber-200 cursor-pointer"
                  >
                    {q}
                  </button>
                ))}
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  sendPrompt(input);
                }}
                className="flex items-center gap-2.5"
              >
                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder={
                    hasContext
                      ? `Ask about ${selectedDrinks[0].name} pairings, do's & don'ts...`
                      : "Ask about drinking smart, mixers, or pacing..."
                  }
                  className="flex-1 rounded-2xl border border-stone-700 bg-stone-900 px-4 py-3 text-sm text-stone-100 placeholder:text-stone-500 focus:border-amber-400 focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={!input.trim() || isThinking}
                  className="rounded-2xl bg-amber-400 px-5 py-3 text-sm font-semibold text-stone-950 transition-colors hover:bg-amber-300 disabled:opacity-40 cursor-pointer"
                >
                  Send
                </button>
              </form>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
