const BASE_URL = (import.meta.env.VITE_API_URL || "").replace(/\/+$/, "");

function flagStyles(flag) {
  switch (flag) {
    case "emergency":
      return {
        bubble: "bg-[#FEE2E2] border-[#F87171] text-[#7F1D1D]",
        badge: "Emergency · Call 112",
      };
    case "blocked":
      return {
        bubble: "bg-[#F3E8E9] border-[#C99BA1] text-[#5E0B18]",
        badge: "Harm-reduction boundary",
      };
    case "caution":
      return {
        bubble: "bg-[#FEF3C7] border-[#F59E0B] text-[#78350F]",
        badge: "Caution",
      };
    default:
      return {
        bubble: "bg-white border-[#EAE0DD] text-[#261619]",
        badge: "Ask LLI · Educational reference",
      };
  }
}

async function postAsk({ prompt, mode = "general", context = null, signal }) {
  const res = await fetch(`${BASE_URL}/api/ask`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ prompt, mode, context }),
    signal,
  });

  const payload = await res.json().catch(() => ({}));

  if (!res.ok || payload.error) {
    const flag = "error";
    return {
      ok: false,
      text:
        payload.error ||
        `LLI couldn't respond right now (HTTP ${res.status}). Try again.`,
      flag,
      mode,
      style: flagStyles(flag),
    };
  }

  const flag = payload.flag || "ok";
  return {
    ok: true,
    text: payload.data ?? "",
    flag,
    mode: payload.mode || mode,
    model: payload.model,
    style: flagStyles(flag),
  };
}

export async function streamAskCoach({
  prompt,
  mode = "general",
  context = null,
  signal,
  onMeta,
  onDelta,
}) {
  const res = await fetch(`${BASE_URL}/api/ask/stream`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ prompt, mode, context }),
    signal,
  });

  if (!res.ok || !res.body) {
    const errPayload = await res.json().catch(() => ({}));
    const flag = "error";
    return {
      ok: false,
      text: errPayload.error || `Stream failed (HTTP ${res.status}).`,
      flag,
      mode,
      style: flagStyles(flag),
    };
  }

  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  let fullText = "";
  let flag = "ok";
  let resolvedMode = mode;

  while (true) {
    const { value, done } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });

    const events = buffer.split("\n\n");
    buffer = events.pop() ?? "";

    for (const rawEvent of events) {
      const dataLines = rawEvent
        .split("\n")
        .filter((line) => line.startsWith("data:"))
        .map((line) => line.slice(5).trim());
      if (!dataLines.length) continue;

      const evt = JSON.parse(dataLines.join("\n"));
      if (evt.type === "meta") {
        flag = evt.flag || "ok";
        resolvedMode = evt.mode || mode;
        onMeta?.({ flag, mode: resolvedMode, style: flagStyles(flag) });
      } else if (evt.type === "delta") {
        fullText += evt.text || "";
        onDelta?.(evt.text || "", fullText);
      } else if (evt.type === "error") {
        return {
          ok: false,
          text: fullText || evt.error || "Stream error",
          flag: "error",
          mode: resolvedMode,
          style: flagStyles("error"),
        };
      }
    }
  }

  return {
    ok: true,
    text: fullText,
    flag,
    mode: resolvedMode,
    style: flagStyles(flag),
  };
}

export function askDrinkCoach(
  prompt,
  drink,
  { selectedDrinks = [], signal } = {},
) {
  return postAsk({
    prompt,
    mode: drink ? "drink" : "general",
    context: drink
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
    signal,
  });
}

export function askGeneralCoach(
  prompt,
  { contextDrink = null, selectedDrinks = [], signal } = {},
) {
  return postAsk({
    prompt,
    mode: contextDrink ? "drink" : "general",
    context: contextDrink
      ? {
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
        }
      : selectedDrinks.length
        ? {
            selectedDrinks: selectedDrinks.map((d) => ({
              id: d.id,
              name: d.name,
              abv: d.abv,
            })),
          }
        : null,
    signal,
  });
}
