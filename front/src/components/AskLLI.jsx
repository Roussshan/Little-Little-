import React, { useState, useRef, useEffect } from "react";
import {
  ChevronLeft,
  MoreHorizontal,
  Sparkles,
  Compass,
  Shield,
  ChevronRight,
  Plus,
  Send,
  Copy,
  Check,
  RotateCcw,
  Trash2,
} from "lucide-react";
import { streamAskCoach } from "../services/api";
import MarkdownMessage from "./MarkdownMessage";

const LLILogoMark = ({ logoSrc, className = "w-9 h-7" }) => {
  if (logoSrc) {
    return (
      <img
        src={logoSrc}
        alt="LLI Logo"
        className={`${className} object-contain`}
      />
    );
  }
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

const SUGGESTION_GROUPS = [
  {
    id: "learn",
    label: "LEARN SOMETHING",
    icon: Sparkles,
    iconColor: "text-[#6B1D2A]",
    items: [
      {
        title: "What is ABV?",
        subtitle: "Understand alcohol by volume and serving strength",
      },
      {
        title: "Explain different types of alcoholic beverages.",
        subtitle: "From fermentation to distillation basics",
      },
    ],
  },
  {
    id: "discover",
    label: "DISCOVER & EXPLORE",
    icon: Compass,
    iconColor: "text-[#2A1B1E]",
    items: [
      {
        title: "Recommend drinks based on flavour preferences.",
        subtitle: "Find styles matching sweet, bitter, or botanical notes",
      },
      {
        title: "Explore non-alcoholic alternatives.",
        subtitle: "Discover flavorful zero-proof options",
      },
    ],
  },
  {
    id: "safety",
    label: "SAFETY & AWARENESS",
    icon: Shield,
    iconColor: "text-[#7A1E2C]",
    items: [
      {
        title: "How does alcohol affect the body?",
        subtitle: "Learn about absorption, moderation, and standard units",
      },
      {
        title: "Risks of mixing alcohol with medicines.",
        subtitle: "Important educational health and medication guidance",
      },
    ],
  },
];

function buildContext(contextDrink, selectedDrinks) {
  if (contextDrink) {
    return {
      activeDrink: {
        id: contextDrink.id,
        name: contextDrink.name,
        abv: contextDrink.abv,
        ratio: contextDrink.ratio,
        type: contextDrink.type,
        subtitle: contextDrink.subtitle,
      },
      selectedDrinks: selectedDrinks.map((d) => ({
        id: d.id,
        name: d.name,
        abv: d.abv,
      })),
    };
  }
  if (selectedDrinks.length) {
    return {
      selectedDrinks: selectedDrinks.map((d) => ({
        id: d.id,
        name: d.name,
        abv: d.abv,
      })),
    };
  }
  return null;
}

export default function AskLLI({
  logoSrc = "",
  contextDrink = null,
  selectedDrinks = [],
  onBack = () => {},
  onSendMessage,
}) {
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState([]);
  const [isTyping, setIsTyping] = useState(false);
  const [copiedId, setCopiedId] = useState(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const messagesEndRef = useRef(null);
  const abortRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isTyping]);

  useEffect(() => {
    return () => abortRef.current?.abort();
  }, []);

  const streamReplyToMessage = async (assistantId, promptText, history) => {
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    try {
      if (typeof onSendMessage === "function") {
        const custom = await onSendMessage(promptText, history);
        const normalized =
          typeof custom === "string"
            ? { text: custom, flag: "ok", style: null }
            : custom;
        setMessages((prev) =>
          prev.map((m) => (m.id === assistantId ? { ...m, ...normalized } : m)),
        );
        return;
      }

      const result = await streamAskCoach({
        prompt: promptText,
        mode: contextDrink ? "drink" : "general",
        context: buildContext(contextDrink, selectedDrinks),
        signal: controller.signal,
        onMeta: ({ flag, style }) => {
          setMessages((prev) =>
            prev.map((m) => (m.id === assistantId ? { ...m, flag, style } : m)),
          );
        },
        onDelta: (_chunk, fullText) => {
          setMessages((prev) =>
            prev.map((m) =>
              m.id === assistantId ? { ...m, text: fullText } : m,
            ),
          );
        },
      });

      if (!result.ok) {
        setMessages((prev) =>
          prev.map((m) =>
            m.id === assistantId
              ? {
                  ...m,
                  text: result.text,
                  flag: result.flag,
                  style: result.style,
                }
              : m,
          ),
        );
      }
    } catch (err) {
      if (err?.name === "AbortError") return;
      setMessages((prev) =>
        prev.map((m) =>
          m.id === assistantId
            ? {
                ...m,
                text: "I couldn't reach LLI right now. Please try again in a moment.",
                flag: "error",
              }
            : m,
        ),
      );
    } finally {
      setIsTyping(false);
    }
  };

  const handleSend = async (textOverride) => {
    const query = (textOverride ?? input).trim();
    if (!query || isTyping) return;

    const now = Date.now();
    const time = new Date().toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });

    const userMsg = { id: `${now}-u`, role: "user", text: query, time };
    const assistantId = `${now}-a`;
    const assistantPlaceholder = {
      id: assistantId,
      role: "assistant",
      text: "",
      flag: "ok",
      style: null,
      time,
    };

    const nextHistory = [...messages, userMsg];
    setMessages([...nextHistory, assistantPlaceholder]);
    if (!textOverride) setInput("");
    setIsTyping(true);

    await streamReplyToMessage(assistantId, query, nextHistory);
  };

  const handleRegenerate = async (assistantIndex) => {
    const priorUser = [...messages.slice(0, assistantIndex)]
      .reverse()
      .find((m) => m.role === "user");
    const targetMsg = messages[assistantIndex];
    if (!priorUser || !targetMsg || isTyping) return;

    setMessages((prev) =>
      prev.map((m, i) =>
        i === assistantIndex ? { ...m, text: "", flag: "ok", style: null } : m,
      ),
    );
    setIsTyping(true);

    await streamReplyToMessage(
      targetMsg.id,
      priorUser.text,
      messages.slice(0, assistantIndex),
    );
  };

  const handleCopy = async (id, text) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 1500);
    } catch {
      // Clipboard fallback ignored
    }
  };

  const handleClear = () => {
    abortRef.current?.abort();
    setMessages([]);
    setIsTyping(false);
    setMenuOpen(false);
  };

  return (
    <div className="h-full w-full bg-[#FBF3F2] text-[#2A1B1E] font-sans antialiased">
      <div className="h-full w-full flex flex-col relative overflow-hidden">
        <header className="sticky top-0 z-20 bg-[#F7E6E6]/95 backdrop-blur-md border-b border-[#E8D2D2] px-4 sm:px-6 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={onBack}
              aria-label="Go back"
              className="p-1.5 -ml-1.5 rounded-full text-[#2A1B1E] hover:bg-[#EED6D6] transition-colors shrink-0"
            >
              <ChevronLeft className="w-6 h-6" />
            </button>

            <div className="relative shrink-0">
              <LLILogoMark logoSrc={logoSrc} className="w-10 h-8" />
              <Sparkles className="w-3 h-3 text-[#C2410C] absolute -top-0.5 -right-0.5" />
            </div>

            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h1 className="text-lg sm:text-xl font-bold tracking-tight text-[#1E1214] truncate">
                  {contextDrink ? contextDrink.name : "Ask LLI"}
                </h1>
                <span
                  className="w-3 h-3 rounded-full bg-[#68C481] ring-2 ring-[#DCEFE2] shrink-0"
                  title="Ready"
                />
              </div>
              <p className="text-xs text-[#6B5A5E] truncate">
                {contextDrink
                  ? contextDrink.subtitle || "Selected Beverage"
                  : "Your personal beverage knowledge companion."}
              </p>
            </div>
          </div>

          <div className="relative">
            <button
              type="button"
              onClick={() => setMenuOpen((o) => !o)}
              aria-label="More options"
              className="p-2 rounded-full text-[#2A1B1E] hover:bg-[#EED6D6] transition-colors"
            >
              <MoreHorizontal className="w-5 h-5" />
            </button>
            {menuOpen && (
              <div className="absolute right-0 mt-1.5 w-44 rounded-xl bg-white border border-[#E7CECE] shadow-lg py-1 z-30">
                <button
                  type="button"
                  onClick={handleClear}
                  className="w-full px-3.5 py-2 text-left text-xs font-medium text-[#7A1E2C] hover:bg-[#FDF1F1] flex items-center gap-2"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  New / Clear chat
                </button>
              </div>
            )}
          </div>
        </header>

        <main className="flex-1 min-h-0 overflow-y-auto overscroll-contain px-4 sm:px-6 py-5 space-y-5">
          {messages.length === 0 ? (
            <>
              <section className="bg-white rounded-3xl border border-[#EEDADA] px-6 py-7 text-center shadow-[0_4px_16px_rgba(93,15,29,0.04)]">
                <div className="inline-flex items-center justify-center relative mb-3">
                  <LLILogoMark logoSrc={logoSrc} className="w-24 h-16" />
                  <Sparkles className="w-4 h-4 text-[#9D174D] absolute -top-1 -left-1" />
                  <Sparkles className="w-3.5 h-3.5 text-[#9D174D] absolute bottom-0 -right-1" />
                </div>
                <h2 className="text-2xl sm:text-3xl font-bold text-[#1B1012]">
                  {contextDrink
                    ? `Let's explore ${contextDrink.name}.`
                    : "Hello! I'm LLI."}
                </h2>
                <p className="text-sm sm:text-base text-[#3D2E32] max-w-xl mx-auto mt-2.5 leading-relaxed">
                  I&apos;m here to help you understand beverages, ingredients,
                  serving sizes, and responsible choices. Ask me any question,
                  or select a topic below.
                </p>
              </section>

              <div className="space-y-5">
                {SUGGESTION_GROUPS.map((group) => {
                  const Icon = group.icon;
                  return (
                    <section key={group.id} className="space-y-2.5">
                      <div className="flex items-center gap-2 px-1">
                        <Icon className={`w-4 h-4 ${group.iconColor}`} />
                        <h3 className="text-xs sm:text-sm font-bold tracking-wider text-[#6B1D2A] uppercase">
                          {group.label}
                        </h3>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                        {group.items.map((item) => (
                          <button
                            type="button"
                            key={item.title}
                            onClick={() => handleSend(item.title)}
                            className="w-full text-left bg-white hover:bg-[#FFF9F8] active:scale-[0.99] rounded-2xl border border-[#E6CFCF] px-4 py-3.5 shadow-[0_2px_8px_rgba(93,15,29,0.03)] flex items-center justify-between gap-3 transition-all"
                          >
                            <div className="min-w-0">
                              <div className="text-sm sm:text-[15px] font-bold text-[#1E1214] leading-snug">
                                {item.title}
                              </div>
                              <div className="text-xs sm:text-sm text-[#5A4A4E] mt-0.5">
                                {item.subtitle}
                              </div>
                            </div>
                            <ChevronRight className="w-5 h-5 text-[#9D858A] shrink-0" />
                          </button>
                        ))}
                      </div>
                    </section>
                  );
                })}
              </div>
            </>
          ) : (
            <div className="space-y-4">
              {messages.map((msg, idx) =>
                msg.role === "user" ? (
                  <div key={msg.id} className="flex justify-end">
                    <div className="max-w-[85%] sm:max-w-[70%] rounded-2xl rounded-br-sm bg-[#F2D5D9] text-[#241417] px-4 py-3 text-sm shadow-sm">
                      <p className="leading-relaxed">{msg.text}</p>
                      <span className="block text-[10px] text-[#6B5A5E] text-right mt-1">
                        {msg.time}
                      </span>
                    </div>
                  </div>
                ) : (
                  msg.text && (
                    <div key={msg.id} className="flex items-start gap-2.5">
                      <div className="w-8 h-8 rounded-full bg-white border border-[#E7CECE] flex items-center justify-center shrink-0 mt-0.5">
                        <Sparkles className="w-4 h-4 text-[#6B1D2A]" />
                      </div>
                      <div
                        className={`max-w-[85%] sm:max-w-[75%] rounded-2xl rounded-tl-sm border px-4 py-3 text-sm shadow-sm ${
                          msg.style?.bubble ||
                          "bg-white border-[#EEDADA] text-[#2A1B1E]"
                        }`}
                      >
                        <MarkdownMessage content={msg.text} />
                        <div className="flex items-center justify-between mt-2 pt-2 border-t border-black/10 text-[11px] opacity-80">
                          <span>
                            {msg.style?.badge ||
                              "Ask LLI · Educational reference"}
                          </span>
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => handleCopy(msg.id, msg.text)}
                              className="hover:text-[#6B1D2A] flex items-center gap-1"
                              aria-label="Copy response"
                            >
                              {copiedId === msg.id ? (
                                <Check className="w-3.5 h-3.5 text-[#1E6B3A]" />
                              ) : (
                                <Copy className="w-3.5 h-3.5" />
                              )}
                            </button>
                            <button
                              type="button"
                              onClick={() => handleRegenerate(idx)}
                              className="hover:text-[#6B1D2A]"
                              aria-label="Regenerate response"
                            >
                              <RotateCcw className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  )
                ),
              )}

              {isTyping &&
                messages.some((m) => m.role === "assistant" && !m.text) && (
                  <div className="flex items-center gap-2 text-xs text-[#6B5A5E] pl-10">
                    <Sparkles className="w-3.5 h-3.5 text-[#6B1D2A] animate-pulse" />
                    <span>LLI is thinking…</span>
                  </div>
                )}
              <div ref={messagesEndRef} />
            </div>
          )}
        </main>

        <div className="sticky bottom-0 z-20 px-3 sm:px-6 pb-4 pt-2 bg-gradient-to-t from-[#F7ECEB] via-[#F7ECEB]/95 to-transparent">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSend();
            }}
            className="bg-white/95 backdrop-blur-md border border-[#E6CECE] rounded-full p-1.5 pl-2 flex items-center gap-2 shadow-[0_6px_24px_rgba(93,15,29,0.08)]"
          >
            <button
              type="button"
              aria-label="Add attachment"
              className="w-10 h-10 rounded-full bg-[#F3E1E3] text-[#5E2A33] hover:bg-[#EAD0D3] flex items-center justify-center shrink-0 transition-colors"
            >
              <Plus className="w-5 h-5" />
            </button>

            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask anything about drinks..."
              className="flex-1 min-w-0 bg-transparent text-sm sm:text-base text-[#241417] placeholder-[#8E7A7E] focus:outline-none px-1"
            />

            <button
              type="submit"
              disabled={!input.trim() || isTyping}
              aria-label="Send message"
              className="w-11 h-11 rounded-full bg-[#6B0F1A] hover:bg-[#530A13] disabled:opacity-50 text-white flex items-center justify-center shrink-0 transition-colors"
            >
              <Send className="w-4 h-4 -ml-0.5" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
