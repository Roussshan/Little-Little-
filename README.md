# LITTLE LITTLE

**An educational beverage knowledge and harm-reduction platform for adults.**

LITTLE LITTLE helps users understand alcoholic beverages — their ingredients, ABV, standard drink sizes, pacing tips, and associated risks — through accessible, evidence-based information and an AI coaching assistant (LLI).

> This app does not encourage alcohol consumption. It is strictly for education and harm reduction. Users must confirm they are of legal drinking age to enter.

---

## Table of Contents

- [Overview](#overview)
- [Features](#features)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
  - [Prerequisites](#prerequisites)
  - [Backend Setup](#backend-setup)
  - [Frontend Setup](#frontend-setup)
- [Environment Variables](#environment-variables)
- [How It Works](#how-it-works)
  - [LLI — The AI Coach](#lli--the-ai-coach)
  - [Guardrail System](#guardrail-system)
  - [Drink Catalogue](#drink-catalogue)
- [Pages & Components](#pages--components)
- [API Reference](#api-reference)
- [Design System](#design-system)
- [Disclaimer](#disclaimer)

---

## Overview

LITTLE LITTLE is a full-stack web application with a React + Vite frontend and a Python Flask backend. The backend connects to [OpenRouter](https://openrouter.ai) to serve an AI assistant called **LLI** (Little Little Intelligence), configured as a mindful drinking and harm-reduction coach.

The frontend gives users a curated drink catalogue with filtering, a wishlist, preset cocktail recipes, a knowledge centre, and two modes of AI chat — one anchored to a specific drink card, and one for general questions.

---

## Features

- **Age gate** — Users confirm legal drinking age before accessing the app. The confirmation is stored in `localStorage`.
- **Drink catalogue** — Browse 50+ drinks across categories: Beer, Wine, Whisky, Vodka, Rum, Gin, and more. Each card shows ABV, a one-liner, approximate price, and ratio info.
- **Filters** — Filter by drink type, ABV range (Low / Mid / High), experience level (Beginner / Intermediate / Advanced), and free-text search.
- **Gender-preference theme** — Male and Female edit modes re-sort and re-colour the catalogue. Female edit surfaces low-ABV and botanical drinks by default; Male edit surfaces classic and high-ABV drinks.
- **Preset recipes** — A dedicated "Preset" tab with curated cocktail recipes, measured ratios, and pacing notes.
- **Wishlist** — Save drinks and AI-generated creations to a persistent wishlist modal.
- **Knowledge Centre** — A full educational overlay covering ABV, standard drink sizes, fermentation vs distillation, absorption, do's & don'ts, and emergency signs.
- **LLI Drink Chat** — Open an AI coaching session anchored to any drink card. LLI receives the drink's ABV, ratio, type, and subtitle as context.
- **LLI General Chat** — A floating "Ask LLI >" button opens a general harm-reduction chat. If drinks are selected, they are passed as context.
- **Guardrails** — Pattern-matched safety filters block harmful queries (driving drunk, binge drinking, underage drinking) and escalate medical emergencies before the LLM is called.
- **Markdown rendering** — LLI responses render markdown with bullet points, bold, and links via `react-markdown` + `remark-gfm`.

---

## Tech Stack

| Layer    | Technology                                                                 |
|----------|----------------------------------------------------------------------------|
| Frontend | React 19, Vite 8, Tailwind CSS 4, Lucide React, react-markdown, remark-gfm |
| Backend  | Python 3.14, Flask 3, Flask-CORS, OpenAI SDK (OpenRouter), python-dotenv  |
| AI       | OpenRouter — `~recursive/flint-latest:free` model                         |
| Styling  | Tailwind CSS utility classes with CSS custom properties for theming        |

---

## Project Structure

```
Little_Little/
│
├── back/                        # Flask backend
│   ├── app.py                   # Flask app, CORS config, /api/ask endpoint
│   ├── ai.py                    # LLI logic: system prompt, guardrails, OpenRouter call
│   ├── requirements.txt         # Python dependencies
│   └── .env                     # API keys (not committed)
│
├── env/                         # Python virtual environment
│
└── front/                       # Vite + React frontend
    ├── public/
    │   ├── LL1.png              # Brand asset
    │   ├── LL2.png              # Glassware illustration
    │   ├── LL3.png              # Bottle logo (used throughout the app)
    │   ├── LLL.jpeg             # Brand image
    │   ├── favicon.svg
    │   └── icons.svg
    │
    ├── src/
    │   ├── main.jsx             # React entry point
    │   ├── App.jsx              # Root component — age gate + routing
    │   ├── App.css
    │   ├── index.css
    │   │
    │   ├── pages/
    │   │   ├── WelcomePage.jsx  # Age gate / splash screen
    │   │   └── Dash.jsx         # Main dashboard — filters, catalogue, overlays
    │   │
    │   ├── components/
    │   │   ├── DrinkCard.jsx         # Catalogue card + detail modal
    │   │   ├── PresetDrinkCard.jsx   # Preset recipe card
    │   │   ├── LLI_Drinks.jsx        # Drink-specific AI chat panel
    │   │   ├── AskLLI.jsx            # General AI chat panel
    │   │   ├── CoachOverlay.jsx      # Bottom-sheet wrapper for both chat modes
    │   │   ├── DrinkCoach.jsx        # Coach UI utilities
    │   │   ├── Knowledge.jsx         # Knowledge Centre content
    │   │   ├── KnowledgeOverlay.jsx  # Overlay wrapper for Knowledge Centre
    │   │   ├── MarkdownMessage.jsx   # Renders LLI markdown responses
    │   │   └── WishList.jsx          # Wishlist modal
    │   │
    │   ├── constant/
    │   │   └── Drinks.jsx       # Drink data: PROTOTYPE_DRINKS, ADDITIONAL_DRINKS,
    │   │                        # PRESET_RECIPES, DRINK_TYPES
    │   │
    │   └── services/
    │       └── api.js           # Fetch wrappers: askDrinkCoach, askGeneralCoach,
    │                            # flagStyles for colour-coded LLI responses
    │
    ├── index.html
    ├── vite.config.js
    ├── eslint.config.js
    ├── package.json
    └── .gitignore
```

---

## Getting Started

### Prerequisites

- **Node.js** ≥ 18 and **npm**
- **Python** 3.10+ (project uses 3.14)
- An [OpenRouter](https://openrouter.ai) API key

---

### Backend Setup

```bash
cd "Little_Little/back"

# Create the virtual environment
python -m venv ../env

# Activate it
source ../env/bin/activate        # macOS / Linux
# ../env/Scripts/activate         # Windows

# Install dependencies
pip install -r requirements.txt

# Create the .env file (see Environment Variables below)
cp .env.example .env   # or create manually

# Run the Flask development server
flask --app app run --port 5000
```

The backend starts at `http://localhost:5000`.

---

### Frontend Setup

```bash
cd "Little_Little/front"

# Install dependencies
npm install

# Create a .env.local file
echo "VITE_API_URL=http://localhost:5000" > .env.local

# Start the Vite dev server
npm run dev
```

The frontend starts at `http://localhost:5173`.

---

## Environment Variables

### Backend — `back/.env`

| Variable            | Description                                   |
|---------------------|-----------------------------------------------|
| `OPENROUTER_API_KEY` | Your OpenRouter API key (primary)            |
| `OPEN_API_KEY`       | Fallback API key if the primary is not set   |

### Frontend — `front/.env.local`

| Variable       | Description                              |
|----------------|------------------------------------------|
| `VITE_API_URL` | Base URL of the Flask backend (e.g. `http://localhost:5000`) |

---

## How It Works

### LLI — The AI Coach

LLI is powered by OpenRouter's `~recursive/flint-latest:free` model, configured with a detailed system prompt that enforces a harm-reduction persona. It operates in two modes:

| Mode      | Behaviour                                                                 |
|-----------|---------------------------------------------------------------------------|
| `drink`   | Anchors responses to the active drink's ABV, ratio, type, and subtitle.  |
| `general` | Answers general alcohol education and pacing questions.                   |

The system prompt instructs LLI to:
- Use simple, scannable language (short bullets, plain words).
- Always give ABV context and suggest water pacing.
- Recommend lower-ABV alternatives and food pairings.
- Never encourage binge drinking, chugging, or shots competitions.
- Never give advice on evading a breathalyzer or driving after drinking.
- Never diagnose or act as a medical professional.

### Guardrail System

Before any LLM call, `ai.py` runs three pattern-match passes on the user's prompt:

| Guardrail   | Triggers on                                              | Action                                              |
|-------------|----------------------------------------------------------|-----------------------------------------------------|
| `emergency` | Unconsciousness, seizure, alcohol poisoning keywords     | Returns immediate call-112 message, skips LLM       |
| `blocked`   | Drunk driving, binge drinking, breathalyzer evasion      | Returns a harm-reduction boundary message           |
| `caution`   | Pregnancy, medication, underage age indicators           | Returns a "skip alcohol, see a doctor" message      |

Guardrail responses are returned with a `flag` field (`emergency`, `blocked`, `caution`) that the frontend uses to colour-code the message bubble.

### Drink Catalogue

Drink data lives in `src/constant/Drinks.jsx` and is split into:

- **`PROTOTYPE_DRINKS`** — Core representative drinks, one per category.
- **`ADDITIONAL_DRINKS`** — Extended catalogue entries.
- **`PRESET_RECIPES`** — Curated cocktail recipes with ratios and pacing notes.
- **`DRINK_TYPES`** — Category definitions with icons used in the sidebar rail.

The dashboard deduplicates by `id` and sorts the filtered list by: active level first → then theme affinity score → then alphabetically.

---

## Pages & Components

### `WelcomePage.jsx`
Splash/age-gate screen. Animated bottle logo, pledge card, and a "Confirm and get started" button. Writes `little_little_age_verified: true` to `localStorage`.

### `Dash.jsx`
Main dashboard. Manages all filter state (type, ABV, level, search, theme), wishlist IDs, and the active coach overlay. Renders the sticky header, sidebar type rail, horizontal filter pills, drink grid, and the floating "Ask LLI" button.

### `DrinkCard.jsx`
Catalogue card that opens a full-screen detail modal on click. The modal shows a larger image, one-liner, ABV pill, price, a save button, and a "Continue with LLI" button that opens the drink coach.

### `CoachOverlay.jsx`
A bottom-sheet dialog (94 dvh) that hosts either the drink chat (`LLI_Drinks`) or the general chat (`AskLLI`), switching between them without unmounting.

### `LLI_Drinks.jsx`
Drink-specific AI chat. Pre-populates suggested questions based on the drink context and passes `mode: "drink"` and the drink's data to the API.

### `AskLLI.jsx`
General AI chat. Accepts optional context (selected drinks from wishlist) and passes `mode: "general"` to the API.

### `Knowledge.jsx` / `KnowledgeOverlay.jsx`
Full educational overlay reachable by tapping the logo. Covers: what ABV is, standard drink sizes, fermentation vs distillation, alcohol absorption, do's & don'ts, emergency signs, and an LLI introduction.

### `MarkdownMessage.jsx`
Renders LLI text with `react-markdown` and `remark-gfm` so bullet points, bold text, and inline code display correctly.

### `WishList.jsx`
Modal listing saved drinks and LLI-generated creations. Each item has a remove button and a "Continue with LLI" button.

### `api.js`
Two exported functions — `askDrinkCoach` and `askGeneralCoach` — that wrap a shared `postAsk` fetch call. Also exports `flagStyles` which maps `flag` values to Tailwind colour classes for LLI response bubbles.

---

## API Reference

### `POST /api/ask`

Ask LLI a question.

**Request body**

```json
{
  "prompt": "What is the ABV of a standard lager?",
  "mode": "general",
  "context": null
}
```

For drink mode, `context` takes the shape:

```json
{
  "activeDrink": {
    "id": "beer-1",
    "name": "Kingfisher Premium",
    "abv": "4.8% ABV",
    "ratio": "...",
    "type": "beer",
    "subtitle": "..."
  },
  "selectedDrinks": []
}
```

**Response — success**

```json
{
  "data": "A standard lager is typically around 4–5% ABV...",
  "flag": "ok",
  "mode": "general"
}
```

**Response — guardrail hit**

```json
{
  "data": "This sounds like a potential medical emergency...",
  "flag": "emergency",
  "mode": "general"
}
```

**Response — error**

```json
{
  "error": "Empty response from model"
}
```

`flag` values: `ok` · `emergency` · `blocked` · `caution` · `error`

---

## Design System

The app uses CSS custom properties scoped to the root `div` to switch between Male and Female themes at runtime — no CSS class toggling required.

| Token            | Male edit          | Female edit        |
|------------------|--------------------|--------------------|
| `--accent`       | `#8A1F33`          | `#D4506F`          |
| `--accent-deep`  | `#5E0B18`          | `#A32F50`          |
| `--soft`         | `#F3E5E2`          | `#FBE1E6`          |
| `--line`         | `#E7DDD3`          | `#F1CBD3`          |
| `--sheet`        | `#FAF6F2`          | `#FFF5F6`          |
| `--bg`           | `#F7F5F0`          | `#FDF0F2`          |

Typography uses **Playfair Display** (serif, via Google Fonts) for headings and the system sans-serif stack for body text.

---

## Disclaimer

LITTLE LITTLE is strictly an educational and harm-reduction platform. It does not encourage alcohol consumption or promote excessive drinking. Alcohol consumption carries health risks. Always prioritize health, safety, and local laws.

LLI responses are for educational reference only and are not a substitute for medical advice.

**Emergency (India):** Call **112**. For alcohol poisoning symptoms — unconsciousness, slow or irregular breathing, seizures, unable to wake — seek emergency medical assistance immediately.
