import React, { useMemo, useState } from "react";
import DrinkCard from "../components/DrinkCard";
import PresetDrinkCard from "../components/PresetDrinkCard";
import WishlistModal from "../components/WishList";
import CoachOverlay from "../components/CoachOverlay";
import {
  DRINK_TYPES,
  PROTOTYPE_DRINKS,
  ADDITIONAL_DRINKS,
  PRESET_RECIPES,
} from "../constant/Drinks";
import KnowledgeOverlay from "../components/KnowledgeOverlay";

const ALL_DRINKS = [...PROTOTYPE_DRINKS, ...ADDITIONAL_DRINKS];

const LEVELS = [
  { id: "beginner", label: "Beginner" },
  { id: "intermediate", label: "Intermediate" },
  { id: "advance", label: "Advanced" },
];

const LEVEL_RANK = {
  beginner: 0,
  intermediate: 1,
  advance: 2,
};

const ABV_FILTERS = [
  { id: "all", label: "ABV %" },
  { id: "low", label: "Low (≤10%)" },
  { id: "mid", label: "Mid (11–28%)" },
  { id: "high", label: "High (40%+)" },
];

const THEMES = {
  female: {
    "--accent": "#D4506F",
    "--accent-deep": "#A32F50",
    "--soft": "#FBE1E6",
    "--line": "#F1CBD3",
    "--sheet": "#FFF5F6",
    "--bg": "#FDF0F2",
  },
  male: {
    "--accent": "#8A1F33",
    "--accent-deep": "#5E0B18",
    "--soft": "#F3E5E2",
    "--line": "#E7DDD3",
    "--sheet": "#FAF6F2",
    "--bg": "#F7F5F0",
  },
};

function getThemeAffinityScore(drink, theme) {
  const text = `${drink.name} ${drink.subtitle} ${drink.abv}`.toLowerCase();
  const isZeroOrLow =
    drink.abvBucket === "low" ||
    text.includes("0.0%") ||
    text.includes("zero");
  const isLightOrBotanical =
    /spritz|rosé|prosecco|wheat|witbier|cider|gin|tonic|cucumber|mint|berry|lime|elderflower|kokum|hibiscus|mojito|paloma|aperol|hugo|sangria/.test(
      text,
    );
  const isBoldOrClassic =
    /single malt|scotch|bourbon|rye|stout|ipa|aged|reposado|añejo|mezcal|cabernet|shiraz|malbec|old monk|negroni|amaro|42\.8%|45%|46%|50%/.test(
      text,
    );

  if (theme === "female") {
    let score = 0;
    if (isZeroOrLow) score -= 3;
    if (isLightOrBotanical) score -= 2;
    if (drink.abvBucket === "high") score += 2;
    if (isBoldOrClassic) score += 1;
    return score;
  }

  let score = 0;
  if (isBoldOrClassic) score -= 3;
  if (drink.abvBucket === "high") score -= 1;
  if (drink.type === "whisky" || drink.type === "beer" || drink.type === "rum")
    score -= 1;
  if (isZeroOrLow && drink.type === "mixers") score += 1;
  return score;
}

function PresetRailIcon({ active }) {
  return (
    <span
      className={`flex h-12 w-12 items-center justify-center rounded-full bg-[var(--accent-deep)] text-white transition ${
        active ? "shadow-md ring-2 ring-[var(--accent)]/40" : "shadow-sm"
      }`}
    >
      <svg
        viewBox="0 0 24 24"
        className="h-5 w-5"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinecap="round"
        aria-hidden="true"
      >
        <path d="M4 7h16" />
        <circle cx="9" cy="7" r="2" fill="currentColor" />
        <path d="M4 12h16" />
        <circle cx="15" cy="12" r="2" fill="currentColor" />
        <path d="M4 17h16" />
        <circle cx="10" cy="17" r="2" fill="currentColor" />
      </svg>
    </span>
  );
}

export default function DashboardPage({ onResetAgeGate }) {
  const [theme, setTheme] = useState("male");
  const [level, setLevel] = useState("beginner");
  const [strictLevel, setStrictLevel] = useState(false);
  const [type, setType] = useState("all");
  const [abv, setAbv] = useState("all");
  const [search, setSearch] = useState("");
  const [savedIds, setSavedIds] = useState([
    "beer-1",
    "wine-1",
    "whisky-1",
    "vodka-1",
    "rum-1",
    "gin-1",
  ]);
  const [savedPresetIds, setSavedPresetIds] = useState([]);
  const [showFilters, setShowFilters] = useState(true);
  const [lowOnly, setLowOnly] = useState(false);
  const [seed, setSeed] = useState(null);
  const [wishlistOpen, setWishlistOpen] = useState(false);
  const [creations, setCreations] = useState([]);
  const [knowledgeOpen, setKnowledgeOpen] = useState(false);
  const [logoSeen, setLogoSeen] = useState(false);
  const [chat, setChat] = useState(null);

  const isPresetTab = type === "preset";

  // Deduplicate by id in case any prototype/additional items overlap
  const uniqueDrinks = useMemo(() => {
    const seen = new Set();
    return ALL_DRINKS.filter((d) => {
      if (seen.has(d.id)) return false;
      seen.add(d.id);
      return true;
    });
  }, []);

  const drinks = useMemo(() => {
    const q = search.trim().toLowerCase();

    const filtered = uniqueDrinks.filter((d) => {
      const matchesType = type === "all" || d.type === type;
      const matchesAbv = abv === "all" || d.abvBucket === abv;
      const matchesLow = !lowOnly || d.abvBucket === "low";
      const matchesSearch =
        !q || `${d.name} ${d.subtitle} ${d.abv}`.toLowerCase().includes(q);

      // In Female mode on "All Drinks" without search/ABV filter, favor low/mid ABV by default
      const matchesFemaleDefault =
        theme !== "female" ||
        type !== "all" ||
        q ||
        abv !== "all" ||
        lowOnly ||
        d.abvBucket !== "high" ||
        d.level === "advance";

      const matchesLevel =
        !strictLevel ||
        type !== "all" ||
        q ||
        abv !== "all" ||
        level === "beginner"
          ? true
          : d.level === level;

      return (
        matchesType &&
        matchesAbv &&
        matchesLow &&
        matchesSearch &&
        matchesFemaleDefault &&
        matchesLevel
      );
    });

    const selectedLevelRank = LEVEL_RANK[level] ?? 0;

    return [...filtered].sort((a, b) => {
      const aRank = LEVEL_RANK[a.level] ?? 1;
      const bRank = LEVEL_RANK[b.level] ?? 1;

      // Put the active pill level first, then arrange Beginner -> Intermediate -> Advanced
      const aBucket =
        aRank === selectedLevelRank ? 0 : 1 + aRank;
      const bBucket =
        bRank === selectedLevelRank ? 0 : 1 + bRank;

      if (aBucket !== bBucket) return aBucket - bBucket;

      const affinityDiff =
        getThemeAffinityScore(a, theme) - getThemeAffinityScore(b, theme);
      if (affinityDiff !== 0) return affinityDiff;

      return a.name.localeCompare(b.name);
    });
  }, [uniqueDrinks, type, abv, lowOnly, search, theme, strictLevel, level]);

  const filteredPresets = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = PRESET_RECIPES ?? [];
    if (!q) return list;
    return list.filter((p) =>
      `${p.name} ${p.subtitle} ${p.description}`.toLowerCase().includes(q),
    );
  }, [search]);

  const savedDrinks = useMemo(
    () => uniqueDrinks.filter((d) => savedIds.includes(d.id)),
    [uniqueDrinks, savedIds],
  );

  const toggleSave = (id) =>
    setSavedIds((ids) =>
      ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id],
    );

  const togglePresetSave = (id) =>
    setSavedPresetIds((ids) =>
      ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id],
    );

  const openCoach = (item) => {
    setWishlistOpen(false);
    setSeed({ ...item, name: item.name || item.title });
    setChat("drink");
  };

  const pill =
    "shrink-0 rounded-full border bg-white px-4 py-1.5 text-sm cursor-pointer";

  return (
    <div
      style={THEMES[theme]}
      className="min-h-screen bg-[var(--bg)] text-[#1C1618] transition-colors"
    >
      <style>{`
  @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@600;700&display=swap');
  @keyframes ll-ring { 0% { transform: scale(.7); opacity: .8 } 100% { transform: scale(1.35); opacity: 0 } }
  @keyframes ll-beat { 0%, 100% { transform: scale(1) } 15% { transform: scale(1.12) } 30% { transform: scale(1) } }
`}</style>

      <header className="sticky top-0 z-30 border-b border-[var(--line)] bg-[var(--bg)]/95 backdrop-blur-md">
        <div className="mx-auto max-w-7xl px-4 py-3 sm:px-6">
          <div className="flex items-center justify-between gap-2">
            <div className="flex min-w-0 items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setKnowledgeOpen(true);
                  setLogoSeen(true);
                }}
                aria-label="Open Knowledge Centre"
                className="flex min-w-0 items-center gap-2 cursor-pointer"
              >
                <span className="relative flex h-12 w-12 shrink-0 items-center justify-center sm:h-16 sm:w-16">
                  {!logoSeen &&
                    [0, 1].map((i) => (
                      <span
                        key={i}
                        aria-hidden="true"
                        style={{ animationDelay: `${i}s` }}
                        className="absolute inset-0 rounded-full border-2 border-[var(--accent)] opacity-0 motion-safe:animate-[ll-ring_2s_ease-out_infinite]"
                      />
                    ))}
                  <img
                    src="/LL3.png"
                    alt=""
                    className={`relative w-full ${logoSeen ? "" : "motion-safe:animate-[ll-beat_2s_ease-in-out_infinite]"}`}
                  />
                  <span className="absolute -bottom-0.5 -right-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-[var(--accent)] text-[10px] font-bold text-white">
                    i
                  </span>
                </span>
                <span
                  style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
                  className="truncate text-xl font-bold text-[var(--accent)] sm:text-2xl"
                >
                  LITTLE LITTLE
                </span>
              </button>
            </div>
            <div className="flex shrink-0 items-center gap-2">
              <div className="flex rounded-xl bg-[var(--soft)] p-1">
                {[
                  ["male", "♂", "Male taste & ABV edit"],
                  ["female", "♀", "Female taste & ABV edit"],
                ].map(([id, icon, label]) => (
                  <button
                    key={id}
                    type="button"
                    aria-label={label}
                    aria-pressed={theme === id}
                    onClick={() => setTheme(id)}
                    className={`flex h-8 w-8 items-center justify-center rounded-lg transition cursor-pointer ${
                      theme === id
                        ? "bg-[var(--accent)] text-white"
                        : "text-[var(--accent-deep)]"
                    }`}
                  >
                    <span className="text-[21px] leading-none font-semibold">
                      {icon}
                    </span>
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={() => setWishlistOpen(true)}
                aria-label="Open wishlist"
                className="flex h-10 items-center gap-1 px-2 text-2xl text-[var(--accent)]"
              >
                ♡
                <span className="text-xs font-semibold">
                  {savedIds.length + creations.length}
                </span>
              </button>
              {onResetAgeGate && (
                <button
                  type="button"
                  onClick={onResetAgeGate}
                  className={`${pill} hidden border-[var(--line)] md:block`}
                >
                  18+/21+
                </button>
              )}
            </div>
          </div>
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Explore Drinks & Education"
            aria-label="Search drinks"
            className="mt-3 w-full rounded-xl border border-[var(--line)] bg-white/70 px-4 py-2.5 text-base focus:border-[var(--accent)] focus:outline-none"
          />
        </div>
      </header>

      <WishlistModal
        isOpen={wishlistOpen}
        onClose={() => setWishlistOpen(false)}
        savedDrinks={savedDrinks}
        creations={creations}
        onRemoveDrink={toggleSave}
        onOpenCoach={openCoach}
        onRemoveCreation={(id) =>
          setCreations((list) => list.filter((c) => c.id !== id))
        }
      />
      <KnowledgeOverlay
        isOpen={knowledgeOpen}
        onClose={() => setKnowledgeOpen(false)}
      />

      <div className="mx-auto flex w-full max-w-7xl overflow-x-clip">
        <aside className="sticky top-[124px] h-[calc(100dvh-124px)] w-[82px] shrink-0 self-start overflow-y-auto border-r border-[var(--line)] bg-[var(--bg)] py-3 pb-24 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:top-[136px] sm:h-[calc(100dvh-136px)] sm:w-[104px]">
          <div className="flex flex-col gap-1 px-1.5">
            <button
              type="button"
              onClick={() => setShowFilters((v) => !v)}
              aria-expanded={showFilters}
              className="py-1.5 text-xs font-medium cursor-pointer"
            >
              ⚙ Filters ⌄
            </button>
            {DRINK_TYPES.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setType(t.id)}
                className={`flex flex-col items-center gap-1 rounded-2xl py-2 text-[11px] leading-tight transition cursor-pointer ${
                  type === t.id
                    ? "bg-[var(--soft)] font-semibold text-[var(--accent-deep)]"
                    : ""
                }`}
              >
                <span className="flex h-12 w-12 items-center justify-center rounded-full bg-white">
                  {t.icon}
                </span>
                {t.label}
              </button>
            ))}

            <button
              type="button"
              aria-pressed={isPresetTab}
              onClick={() => setType("preset")}
              className={`mt-1 flex flex-col items-center gap-1 rounded-2xl py-2 text-[11px] leading-tight transition cursor-pointer ${
                isPresetTab
                  ? "bg-[var(--soft)] font-semibold text-[var(--accent-deep)]"
                  : "text-[var(--accent-deep)] font-medium hover:bg-[var(--soft)]/60"
              }`}
            >
              <PresetRailIcon active={isPresetTab} />
              Preset
            </button>

            <button
              type="button"
              aria-pressed={strictLevel}
              onClick={() => setStrictLevel((v) => !v)}
              className={`mt-1 flex flex-col items-center gap-1 rounded-2xl border px-1.5 py-2 text-[11px] font-medium cursor-pointer ${
                strictLevel
                  ? "border-[var(--accent)] bg-[var(--soft)] text-[var(--accent-deep)]"
                  : "border-[var(--line)] bg-white text-[#2B2220]"
              }`}
            >
              <span className="flex items-center gap-1">
                <span>🎚</span>
                <span>{strictLevel ? "Level: On" : "Level"}</span>
              </span>
            </button>

            <button
              type="button"
              aria-pressed={lowOnly}
              onClick={() => setLowOnly((v) => !v)}
              className={`mt-1 rounded-2xl py-2 text-[11px] font-medium cursor-pointer ${
                lowOnly ? "bg-[var(--soft)] text-[var(--accent-deep)]" : ""
              }`}
            >
              Low ABV
            </button>
          </div>
        </aside>

        <main className="min-w-0 flex-1 px-3.5 pb-28 sm:px-6">
          {showFilters && !isPresetTab && (
            <div className="sticky top-[124px] z-20 -mx-3.5 mb-4 flex items-center gap-2 overflow-x-auto border-b border-[var(--line)] bg-[var(--bg)]/95 px-3.5 py-3 backdrop-blur-md [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:top-[136px] sm:-mx-6 sm:px-6">
              {LEVELS.map((l) => (
                <button
                  key={l.id}
                  type="button"
                  onClick={() => setLevel(l.id)}
                  className={`${pill} ${level === l.id ? "border-[var(--accent)] font-semibold text-[var(--accent-deep)]" : "border-[var(--line)]"}`}
                >
                  {l.label}
                </button>
              ))}
              <select
                value={abv}
                onChange={(e) => setAbv(e.target.value)}
                aria-label="Filter by ABV"
                className={`${pill} border-[var(--line)]`}
              >
                {ABV_FILTERS.map((f) => (
                  <option key={f.id} value={f.id}>
                    {f.label}
                  </option>
                ))}
              </select>
              <span className="ml-auto shrink-0 rounded-full bg-[var(--soft)] px-3 py-1 text-xs font-medium text-[var(--accent-deep)]">
                {theme === "female" ? "Female Edit · Low/Botanical" : "Male Edit · Classic/ABV"}
              </span>
            </div>
          )}

          {isPresetTab ? (
            <section className="pt-4">
              <div className="mb-4">
                <h1
                  style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
                  className="text-xl font-bold tracking-wide text-[#1D1917] sm:text-2xl"
                >
                  DISCOVER DRINK PRESETS
                </h1>
                <p className="mt-1 text-xs text-[#5A524B] sm:text-sm">
                  Curated recipes, measured ratios, and pacing notes.
                </p>
              </div>
              <div className="grid grid-cols-2 gap-3.5 sm:gap-5 md:grid-cols-3 xl:grid-cols-4">
                {filteredPresets.map((preset) => (
                  <PresetDrinkCard
                    key={preset.id}
                    preset={preset}
                    isAdded={savedPresetIds.includes(preset.id)}
                    onToggleAdd={togglePresetSave}
                  />
                ))}
              </div>
            </section>
          ) : drinks.length === 0 ? (
            <div className="mt-4 rounded-3xl border border-dashed border-[var(--line)] bg-white/70 p-10 text-center text-sm">
              <p>No drinks match these filters.</p>
              <button
                type="button"
                onClick={() => {
                  setType("all");
                  setAbv("all");
                  setSearch("");
                  setLowOnly(false);
                  setStrictLevel(false);
                  setLevel("beginner");
                }}
                className="mt-3 rounded-full bg-[var(--accent)] px-4 py-2 text-xs font-medium text-white cursor-pointer"
              >
                Reset filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3.5 sm:gap-5 md:grid-cols-3 xl:grid-cols-4">
              {drinks.map((d) => (
                <DrinkCard
                  key={d.id}
                  drink={d}
                  isAdded={savedIds.includes(d.id)}
                  onToggleAdd={toggleSave}
                  onContinueWithLLI={openCoach}
                />
              ))}
            </div>
          )}
        </main>
      </div>

      <button
        type="button"
        onClick={() => setChat("general")}
        className="fixed bottom-5 left-1/2 z-40 -translate-x-1/2 whitespace-nowrap rounded-full bg-[var(--accent-deep)] px-6 py-3.5 font-semibold text-white shadow-xl active:scale-95 cursor-pointer"
      >
        💬 Ask LLI &gt;
      </button>

      <CoachOverlay mode={chat} item={seed} onClose={() => setChat(null)} />
    </div>
  );
}