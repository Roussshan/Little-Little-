import React, { useState, useRef, useEffect } from "react";
import {
  ChevronLeft,
  MoreHorizontal,
  Sparkles,
  ArrowRight,
  Plus,
  Send,
  Copy,
  Check,
  RotateCcw,
  Trash2,
} from "lucide-react";
import { streamAskCoach } from "../services/api";
import MarkdownMessage from "./MarkdownMessage";

const DEFAULT_DRINK = {
  id: "general",
  name: "Drinks & safety",
  subtitle: "Ask LLI",
  image: "/LL3.png",
  defaultQuestions: [
    "What is ABV?",
    "What is a standard drink?",
    "What are alcohol-free alternatives?",
  ],
};

export default function DrinkAskLLI({
  drink = DEFAULT_DRINK,
  selectedDrinks = [],
  onBack = () => {},
  onViewDetails = () => {},
  onSendMessage,
}) {
  const suggestions = drink.defaultQuestions?.length
    ? drink.defaultQuestions
    : DEFAULT_DRINK.defaultQuestions;

  const [input, setInput] = useState("");
  const [messages, setMessages] = useState([]);
  const [isTyping, setIsTyping] = useState(false);
  const [copiedId, setCopiedId] = useState(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const listRef = useRef(null);
  const abortRef = useRef(null);

  useEffect(() => {
    const el = listRef.current;
    el?.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
  }, [messages, isTyping]);

  useEffect(() => {
    return () => abortRef.current?.abort();
  }, []);

  const streamReplyToMessage = async (assistantId, text, history) => {
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    try {
      if (onSendMessage) {
        const custom = await onSendMessage(text, drink, history);
        const normalized =
          typeof custom === "string"
            ? { text: custom, flag: "ok", style: null }
            : custom;
        setMessages((prev) =>
          prev.map((m) => (m.id === assistantId ? { ...m, ...normalized } : m)),
        );
        return;
      }

      const isDrink = drink.id !== "general";

      const result = await streamAskCoach({
        prompt: text,
        mode: isDrink ? "drink" : "general",
        context: isDrink
          ? {
              activeDrink: {
                id: drink.id,
                name: drink.name,
                abv: drink.abv,
                ratio: drink.ratio,
                type: drink.type,
                subtitle: drink.subtitle,
              },
              selectedDrinks: selectedDrinks.map((d) => ({
                id: d.id,
                name: d.name,
                abv: d.abv,
              })),
            }
          : null,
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
                text: "I couldn't get an answer. Tap the retry icon to try again.",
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

    const history = [
      ...messages,
      { id: `${now}-u`, role: "user", text: query, time },
    ];
    const assistantId = `${now}-a`;
    setMessages([
      ...history,
      {
        id: assistantId,
        role: "assistant",
        text: "",
        flag: "ok",
        style: null,
      },
    ]);
    if (!textOverride) setInput("");
    setIsTyping(true);

    await streamReplyToMessage(assistantId, query, history);
  };

  const handleRegenerate = async (index) => {
    const prior = messages
      .slice(0, index)
      .reverse()
      .find((m) => m.role === "user");
    const targetMsg = messages[index];
    if (!prior || !targetMsg || isTyping) return;

    setMessages((prev) =>
      prev.map((m, i) =>
        i === index ? { ...m, text: "", flag: "ok", style: null } : m,
      ),
    );
    setIsTyping(true);

    await streamReplyToMessage(
      targetMsg.id,
      prior.text,
      messages.slice(0, index),
    );
  };

  const handleCopy = async (id, text) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 1500);
    } catch {
      // clipboard unavailable
    }
  };

  return (
    <div className="h-full w-full flex flex-col overflow-hidden bg-[#FBF3F2] text-[#261619] font-sans antialiased">
      <header className="bg-[#F7E7E7] border-b border-[#E8D3D3] px-4 sm:px-6 py-3 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={onBack}
            aria-label="Go back"
            className="p-1.5 -ml-1.5 rounded-full hover:bg-[#EED6D6] shrink-0"
          >
            <ChevronLeft className="w-6 h-6" />
          </button>
          <div className="relative shrink-0">
            <img
              src={drink.image}
              alt=""
              className="w-12 h-12 rounded-2xl bg-white border border-[#E7CECE] object-cover"
            />
            <Sparkles className="w-4 h-4 text-[#8B2635] fill-[#8B2635] absolute -top-1 -right-1" />
          </div>
          <div className="min-w-0">
            <h1 className="text-base sm:text-xl font-serif font-bold uppercase truncate">
              {drink.name}
            </h1>
            <p className="text-xs sm:text-sm text-[#6C5B5F] truncate">
              {drink.subtitle || "Selected Beverage"}
            </p>
          </div>
        </div>
        <div className="relative shrink-0">
          <button
            type="button"
            onClick={() => setMenuOpen((o) => !o)}
            aria-label="More options"
            className="p-2 rounded-full hover:bg-[#EED6D6]"
          >
            <MoreHorizontal className="w-5 h-5" />
          </button>
          {menuOpen && (
            <div className="absolute right-0 mt-1.5 w-48 rounded-xl bg-white border border-[#E7CECE] shadow-lg py-1 z-30">
              <button
                type="button"
                onClick={() => {
                  abortRef.current?.abort();
                  setMessages([]);
                  setIsTyping(false);
                  setMenuOpen(false);
                }}
                className="w-full px-3.5 py-2 text-left text-xs font-medium text-[#7A1E2C] flex items-center gap-2"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Clear conversation
              </button>
            </div>
          )}
        </div>
      </header>

      <div className="bg-[#F9EFEF] border-b border-[#EAD7D7] px-4 sm:px-6 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm">
        <span className="flex items-center gap-2 font-medium">
          <Sparkles className="w-4 h-4 text-[#9B7A7F]" />
          Let&apos;s explore {drink.name}!
        </span>
        <button
          type="button"
          onClick={onViewDetails}
          className="inline-flex items-center gap-1 font-semibold text-[#6B0F1A] underline underline-offset-4"
        >
          Back to drinks
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>

      <div className="shrink-0 px-4 sm:px-6 py-3 flex gap-2.5 overflow-x-auto border-b border-[#F0E2E2]">
        {suggestions.map((q) => (
          <button
            type="button"
            key={q}
            onClick={() => handleSend(q)}
            className="shrink-0 max-w-[200px] sm:max-w-none text-left px-4 py-2.5 rounded-2xl bg-[#F9EFEF] border border-[#DFC7C8] text-xs sm:text-sm font-medium"
          >
            {q}
          </button>
        ))}
      </div>

      <main
        ref={listRef}
        className="flex-1 min-h-0 overflow-y-auto overscroll-contain px-4 sm:px-6 py-5 space-y-5"
      >
        {messages.length === 0 && (
          <p className="text-center text-sm text-[#7D6C70]">
            Tap a question above or type your own.
          </p>
        )}
        {messages.map((msg, idx) =>
          msg.role === "user" ? (
            <div key={msg.id} className="flex flex-col items-end">
              <div className="max-w-[85%] sm:max-w-[65%] rounded-2xl bg-[#F3D9DC] border border-[#E2C2C6] px-5 py-3.5 text-sm sm:text-base font-medium">
                {msg.text}
              </div>
              <span className="text-xs text-[#7D6C70] mt-1.5 pr-1">
                {msg.time}
              </span>
            </div>
          ) : (
            msg.text && (
              <div
                key={msg.id}
                className={`max-w-[92%] sm:max-w-[82%] rounded-3xl border px-5 py-4 ${
                  msg.style?.bubble ||
                  "bg-white border-[#EAE0DD] text-[#261619]"
                }`}
              >
                <MarkdownMessage content={msg.text} />
                <div className="mt-4 pt-3 border-t border-black/10 flex items-center gap-3 text-xs opacity-80">
                  <button
                    type="button"
                    onClick={() => handleCopy(msg.id, msg.text)}
                    aria-label="Copy response"
                  >
                    {copiedId === msg.id ? (
                      <Check className="w-4 h-4 text-[#1E6B3A]" />
                    ) : (
                      <Copy className="w-4 h-4" />
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleRegenerate(idx)}
                    aria-label="Regenerate response"
                  >
                    <RotateCcw className="w-4 h-4" />
                  </button>
                  <span className="ml-auto">
                    {msg.style?.badge || "Ask LLI · Educational reference"}
                  </span>
                </div>
              </div>
            )
          ),
        )}
        {isTyping &&
          messages.some((m) => m.role === "assistant" && !m.text) && (
            <div className="flex items-center gap-2 text-sm text-[#6B5A5E]">
              <Sparkles className="w-4 h-4 text-[#6B0F1A] animate-pulse" />
              LLI is thinking…
            </div>
          )}
      </main>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleSend();
        }}
        className="mx-3 sm:mx-6 mb-[calc(1rem+env(safe-area-inset-bottom))] mt-2 bg-white border border-[#E6CECE] rounded-full p-1.5 flex items-center gap-2"
      >
        <button
          type="button"
          aria-label="Add attachment"
          className="w-10 h-10 rounded-full bg-[#F3E1E3] flex items-center justify-center shrink-0"
        >
          <Plus className="w-5 h-5" />
        </button>
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask anything about drinks..."
          className="flex-1 min-w-0 bg-transparent text-base focus:outline-none px-1"
        />
        <button
          type="submit"
          disabled={!input.trim() || isTyping}
          aria-label="Send message"
          className="w-11 h-11 rounded-full bg-[#6B0F1A] disabled:opacity-50 text-white flex items-center justify-center shrink-0"
        >
          <Send className="w-4 h-4" />
        </button>
      </form>
    </div>
  );
}
