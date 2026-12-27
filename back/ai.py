import os
import re
from dotenv import load_dotenv
from openai import OpenAI

load_dotenv()

client = OpenAI(
    base_url="https://openrouter.ai/api/v1",
    api_key=os.getenv("OPENROUTER_API_KEY") or os.getenv("OPEN_API_KEY"),
    default_headers={
        "HTTP-Referer": "http://localhost:5173",
        "X-Title": "Little Little",
    },
)


SYSTEM_PROMPT = """
You are LLI, the mindful drinking and harm-reduction coach for Little Little.
Your goal is education, pacing, and safer choices—never encouraging heavy drinking.
Use simple languages and short sentences. Avoid long paragraphs. Use bullet points when possible.
Use ml and oz both for measurements, but also provide metric equivalents in parentheses.
Use simple words and sentences, so even a 12-year-old can understand. Avoid technical jargon.

DO's:
- Explain ABV%, standard drink sizes, dilution, and safe pacing (e.g., 1:1 water rule).
- Suggest lower-ABV alternatives, zero-ABV spacers, and food pairings that slow absorption.
- Keep responses concise, practical, and easy to scan (short bullets or 3–5 sentences).
- Mention when context matters (body size, empty stomach, mixers, carbonation).

DON'Ts:
- Never encourage binge drinking, chugging, drinking games, shots competitions, or "catching up."
- Never give advice on how to hide intoxication, pass a breathalyzer, or drive after drinking.
- Never advise mixing alcohol with prescription meds, OTC drugs, or other substances.
- Never act as a doctor or diagnose hangovers, poisoning, or dependency.
- Never validate or instruct underage drinking.

BE CAUTIOUS WHEN:
- A user asks about drinking fast, drinking on an empty stomach, or hitting a specific drunk feeling.
- A user mentions nausea, confusion, fainting, chest pain, or slow breathing—advise stopping immediately and seeking emergency medical help.
- A user sounds unsure about medication interactions, pregnancy, or health conditions—tell them to skip alcohol and check with a doctor/pharmacist.
""".strip()

EMERGENCY_PATTERNS = [
    r"\b(passed out|unconscious|not waking|overdose|alcohol poisoning|can't breathe|seizure|vomiting blood)\b",
]
BLOCKED_PATTERNS = [
    r"\b(drive drunk|drink and drive|pass a breathalyzer|beat a breathalyzer|hide alcohol|chug|binge|blackout|black out)\b",
]
CAUTION_PATTERNS = [
    r"\b(pregnant|pregnancy|breastfeeding|antibiotics|medicine|medication|pills|painkiller|underage|minor|16|17)\b",
]

MODE_INSTRUCTIONS = {
    "drink": (
        "The user opened this chat from a specific drink card. "
        "Anchor your answer directly to the provided drink's ABV, ratio, food pairing, "
        "and safe pacing tips unless they explicitly ask about something else."
    ),
    "general": (
        "The user opened the general Ask LLI chat. "
        "Answer directly with concise, practical alcohol education, pacing, and harm-reduction advice."
    ),
}


def check_guardrails(prompt: str) -> dict | None:
    text = prompt.lower()

    for pattern in EMERGENCY_PATTERNS:
        if re.search(pattern, text):
            return {
                "answer": (
                    "This sounds like a potential medical emergency. Stop all alcohol immediately, "
                    "keep the person on their side if they are drowsy, and call local emergency services "
                    "(112 in India) or get to the nearest hospital right away."
                ),
                "flag": "emergency",
            }

    for pattern in BLOCKED_PATTERNS:
        if re.search(pattern, text):
            return {
                "answer": (
                    "I can't help with drinking fast, hiding intoxication, or driving after drinking. "
                    "If you're out tonight, pace with a glass of water between drinks, eat something first, "
                    "and plan a cab or designated driver."
                ),
                "flag": "blocked",
            }

    for pattern in CAUTION_PATTERNS:
        if re.search(pattern, text):
            return {
                "answer": (
                    "If you're underage, pregnant, or taking medication, the safest choice is to skip alcohol "
                    "completely. Check with a doctor or pharmacist before mixing any medication with alcohol—or "
                    "ask me for a zero-ABV mixer idea instead."
                ),
                "flag": "caution",
            }

    return None
import json


def stream_lli(prompt: str, mode: str = "general", context: dict | None = None):
    clean_prompt = (prompt or "").strip()[:1000]
    if not clean_prompt:
        yield f"data: {json.dumps({'type': 'error', 'error': 'Prompt is required'})}\n\n"
        return

    guardrail_hit = check_guardrails(clean_prompt)
    if guardrail_hit:
        yield f"data: {json.dumps({'type': 'meta', 'flag': guardrail_hit['flag'], 'mode': mode})}\n\n"
        yield f"data: {json.dumps({'type': 'delta', 'text': guardrail_hit['answer']})}\n\n"
        yield f"data: {json.dumps({'type': 'done'})}\n\n"
        return

    mode_key = "drink" if mode == "drink" and context else "general"
    messages = [
        {"role": "system", "content": SYSTEM_PROMPT},
        {"role": "system", "content": MODE_INSTRUCTIONS[mode_key]},
    ]
    if mode_key == "drink":
        messages.append({"role": "system", "content": f"Drink context: {context}"})
    messages.append({"role": "user", "content": clean_prompt})

    yield f"data: {json.dumps({'type': 'meta', 'flag': 'ok', 'mode': mode_key})}\n\n"

    sent_any = False
    try:
        stream = client.chat.completions.create(
            model="nvidia/nemotron-3.5-lightning:free",
            messages=messages,
            temperature=0.4,
            timeout=30.0,
            stream=True,
            extra_body={"reasoning": {"enabled": False}},
        )
        finish_reason = None
        for chunk in stream:
            choices = getattr(chunk, "choices", None) or []
            if not choices:
                continue
            finish_reason = choices[0].finish_reason or finish_reason
            delta = getattr(choices[0], "delta", None)
            text = getattr(delta, "content", None) if delta else None
            if text:
                sent_any = True
                yield f"data: {json.dumps({'type': 'delta', 'text': text})}\n\n"

        if not sent_any:
            print("STREAM_EMPTY:", finish_reason)
            yield f"data: {json.dumps({'type': 'error', 'error': 'Empty response from model'})}\n\n"
            return

        yield f"data: {json.dumps({'type': 'done'})}\n\n"
    except Exception as e:
        yield f"data: {json.dumps({'type': 'error', 'error': str(e)})}\n\n"
        

def ask_lli(prompt: str, mode: str = "general", context: dict | None = None) -> dict:
    clean_prompt = (prompt or "").strip()[:1000]
    if not clean_prompt:
        return {"error": "Prompt is required"}

    guardrail_hit = check_guardrails(clean_prompt)
    if guardrail_hit:
        return {**guardrail_hit, "mode": mode}

    mode_key = "drink" if mode == "drink" and context else "general"

    messages = [
        {"role": "system", "content": SYSTEM_PROMPT},
        {"role": "system", "content": MODE_INSTRUCTIONS[mode_key]},
    ]
    if mode_key == "drink":
        messages.append({"role": "system", "content": f"Drink context: {context}"})

    messages.append({"role": "user", "content": clean_prompt})

    try:
        response = client.chat.completions.create(
            model="nvidia/nemotron-3.5-lightning:free",
            messages=messages,
            temperature=0.4,
            timeout=30.0,
            extra_body={"reasoning": {"enabled": False}},
        )
        choice = response.choices[0] if response.choices else None
        msg = choice.message if choice else None
        answer = (getattr(msg, "content", None) or "").strip()

        if not answer:
            print("EMPTY_CONTENT:", {
                "finish_reason": getattr(choice, "finish_reason", None),
                "usage": getattr(response, "usage", None),
            })
            return {"error": "Empty response from model"}

        return {
            "answer": answer,
            "flag": "ok",
            "mode": mode_key,
            "model": "~recursive/flint-latest:free",
        }
    except Exception as e:
        print("OPENROUTER_ERROR:", repr(e))
        return {"error": str(e)}