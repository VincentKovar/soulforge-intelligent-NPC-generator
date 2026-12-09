<div align="center">

# SoulForge

### Enneagram Behavioral NPC Engine & Narrative Director's Workbench

*Create, direct, audition, and continuously revise living casts of NPCs—governed by psychological syntax, subtext, and state machines, then exported cleanly to Unity, Unreal, Godot, Ink, Yarn Spinner, AI middleware, and VTTs.*

[![React 19](https://img.shields.io/badge/React-19-1E1B18?style=flat-square&logo=react&logoColor=F2CC8F)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-Strict-1E1B18?style=flat-square&logo=typescript&logoColor=90E0EF)](https://www.typescriptlang.org/)
[![Tailwind CSS v4](https://img.shields.io/badge/Tailwind_CSS-v4-1E1B18?style=flat-square&logo=tailwindcss&logoColor=4EA8DE)](https://tailwindcss.com/)
[![Enneagram Engine](https://img.shields.io/badge/Psychology-9--Point_Enneagram-2A9D8F?style=flat-square)](#-how-the-enneagram-governs-behavior--syntax)
[![Multi-Engine Export](https://img.shields.io/badge/Exports-JSON%20%7C%20Ink%20%7C%20Yarn%20%7C%20LLM%20%7C%20VTT-B8891E?style=flat-square)](#-multi-system-engine-exporter-5-production-formats)

<br />

<img src="./docs/assets/hero-banner.jpg" alt="SoulForge — Narrative Designer's Illuminated Workbench with Collectible NPC Archetype Cards and Brass Enneagram Seal" width="100%" />

</div>

---

## Why SoulForge Exists: Directing Casts of Characters, Without Replacing Writers

Modern game production faces two competing pressures: **creative producers** need large, reactive casts delivered on schedule across branching engines, while **narrative designers** rightly resist generic "auto-writer" tools that flatten subtext into hollow fantasy or sci-fi clichés.

**SoulForge is built as a director's workbench—never an autopilot.** Instead of prompting an LLM with vague flavor adjectives (*"make him a grumpy tavern keeper"*), SoulForge puts the writer in the director's chair with a deterministic psychological model:

1. **Human Authorship Comes First:** Every NPC begins with the writer's **Immediate Goal**, **Public Mask**, and **Hidden Vulnerability**. The engine cannot invent a character's dramatic fault line for you—it amplifies and stress-tests the dramatic tension you authored.
2. **Syntax Over Cliché:** Enneagram mechanics enforce *how* a character constructs sentences, withholds information, tests loyalty, or pivots away from vulnerability—banning generic genre melodrama.
3. **Continuous Cast Revision:** As a game's plot evolves across milestones, writers return to adjust sliders, shift baseline mental health (`1–9`), test new external triggers (`Betrayal`, `Resource Scarcity`, `Public Humiliation`), audition the revised voice in seconds, and re-export updated files directly into engine pipelines.

| Stakeholder | What Keeps Teams Up at Night | How SoulForge Solves It |
| :--- | :--- | :--- |
| **Narrative Designers & Writers** | *"AI tools strip away subtext, overwrite my voice, and churn out repetitive pulp dialogue."* | You direct the **Public Mask**, **Hidden Vulnerability**, and **Psychological Axis**. SoulForge acts as an interactive table-read partner—separating unspoken **Internal Subtext**, physical **Body Language Tells**, and **Spoken Lines** so you can refine continuity before committing prose or VO. |
| **Narrative Leads & Showrunners** | *"Five writers are writing the same faction captain, and the character drifts out of voice by Act III."* | Every NPC carries a verifiable **Behavioral Spec** (`6w5 · sp/so · Stress → 3 · Growth → 9`), **Speech Cadence Rules**, and **Top 3 Confidence Scores** so multiple writers stay locked to one psychological blueprint. |
| **Creative Producers & Studio Execs** | *"Rewrite cycles blow up localization, VO prep, and engine integration budgets."* | Audition breaking-point and high-trust edge cases *before* studio recording, then export cleanly to **Universal JSON**, **Inkle Ink**, **Yarn Spinner**, **LLM Middleware**, or **Tabletop VTT Cards** with zero vendor lock-in. |

---

## The 4-Stage Director's Pipeline & Cast Revision Loop

SoulForge operates in either a focused **4-Stage Stepper** or a unified **Full Workbench** view, with automatic browser persistence so casts can be revisited and tuned iteratively across writing sprints.

<div align="center">
  <img src="./docs/assets/workflow-pipeline.svg" alt="Animated 4-Stage Narrative Direction Pipeline and Continuous Cast Revision Loop" width="100%" />
</div>

1. **Stage 01 — Seed Identity (The Dramatic Anchor):** Define the character's Name, Role, Genre (or custom setting), Immediate Goal, Public Mask, and Hidden Vulnerability—or load curated cast presets to inspect and remix.
2. **Stage 02 — Psychological Calibration (Deterministic Scoring):** Tune 6 behavioral spectrum sliders rather than picking an arbitrary label. A Gaussian affinity engine (`calculateEnneagramProfile`) triangulates Core Type (`1–9`), Dominant Wing, Instinctual Stack (`sp/so/sx`), Stress/Growth Arrows, and Top 3 Type Confidence margins in real time.
3. **Stage 03 — Stress Matrix (Escalation Clock):** Simulate how the NPC mutates across **Calm Baseline (`0–30%`)**, **Defensive Escalation (`31–70%`)**, **Breaking Point Disintegration (`71–100%`)**, and **High-Trust Integration** under targeted triggers (`Betrayal`, `Resource Scarcity`, `Public Humiliation`, `Loss of Control`, `Physical Danger`).
4. **Stage 04 — Dialogue Sandbox & Multi-System Export:** Audition live player prompts against the active psychological state, inspect unspoken subtext and physical tells, generate 5 categorized in-game barks, and export ready-to-compile scripts or engine data.

---

## How the Enneagram Governs Behavior & Syntax

In SoulForge, the Enneagram is not decorative lore—it is a **linguistic and behavioral constraint layer**.

### 1. The Three Centers of Intelligence (Card-Gallery Triads)

Every Core Type belongs to one of three Centers of Intelligence, visually encoded across SoulForge's illuminated card-gallery UI:

<div align="center">
  <img src="./docs/assets/triad-gallery.jpg" alt="SoulForge Collectible Card-Gallery Triads: Solar Topaz Gut Center, Orchid Quartz Heart Center, Celestial Teal Head Center" width="100%" />
</div>

* **Gut / Instinct Triad (`Types 8, 9, 1`) — Solar Topaz & Terracotta:** Driven by autonomy, boundaries, physical agency, and visceral resistance to control or corruption.
* **Heart / Image Triad (`Types 2, 3, 4`) — Orchid Quartz & Rose Foil:** Driven by identity, social mirroring, emotional leverage, recognition, and authentic significance.
* **Head / Thinking Triad (`Types 5, 6, 7`) — Celestial Teal & Cobalt Foil:** Driven by foresight, threat modeling, resource scarcity, epistemic certainty, and preserving options.

---

### 2. Core Type Linguistic Rulesets (`1–9`)

When SoulForge directs scene dialogue or barks, the server-side behavioral prompt injects **strict syntactic and interpersonal rules** mapped to the calibrated Core Type:

| Type | Archetype | Center | Linguistic Syntax & Clause Ruleset | Interpersonal Behavioral Mechanic | Stress → | Growth → |
| :---: | :--- | :---: | :--- | :--- | :---: | :---: |
| **1** | **The Reformer** | Gut | Measured, corrective, moralizing, precise vocabulary; favors modal verbs (*"should"*, *"ought"*, *"proper"*). | Polices procedure, suppresses anger behind clipped propriety, corrects inaccuracies before answering appeals. | `4` | `7` |
| **2** | **The Helper** | Heart | Relational, warm-but-leveraged; deflects own needs and tracks favors owed. | Positions self as indispensable, recalls prior sacrifices as leverage, wraps pressure inside solicitude. | `8` | `4` |
| **3** | **The Achiever** | Heart | Crisp, status- and outcome-oriented; pivots away from vulnerability, image-conscious. | Mirrors high-status framing, spins setbacks into tactical pivots, refuses unscripted emotional exposure. | `9` | `6` |
| **4** | **The Individualist** | Heart | Expressive, comparative; highlights what is missing or misunderstood, emotionally textured. | Tests listener perceptiveness, contrasts hollow appearances against inner lack, leans into barbed irony. | `2` | `1` |
| **5** | **The Investigator** | Head | Economical, detached, analytical; hoards information and avoids emotional overcommitment. | Strips out filler, withholds critical leverage until forced, answers personal pressure with clinical distance. | `7` | `8` |
| **6** | **The Loyalist** | Head | Vigilant, conditional (*"what if"*, *"unless"*); tests loyalty and scans for hidden motives. | Probes for traps, poses worst-case contingencies, demands verification before extending trust. | `3` | `9` |
| **7** | **The Enthusiast** | Head | Fast-paced, tangential; reframes negatives into options and resists being pinned down. | Pivots laterally away from grim ultimatums, multiplies escape hatches, uses upbeat deflection. | `1` | `5` |
| **8** | **The Challenger** | Gut | Direct, imperative, territorial, blunt; respects strength and despises evasion. | Presses straight against weak boundaries, cuts off hedging with flat commands, tests spine directly. | `5` | `2` |
| **9** | **The Peacemaker** | Gut | Accommodating, diffuse; avoids direct confrontation and uses passive deflection until pushed. | Softens sharp edges, uses consensus phrasing to stall irreversible choices, digs in quietly under pressure. | `6` | `3` |

---

### 3. Dynamic Stress & Growth Arrows (State Machine)

Static character sheets break the moment a player corners an NPC, betrays an oath, or earns rare loyalty. SoulForge models **psychological movement** along the Enneagram lines so an NPC's voice transforms coherently rather than snapping randomly:

<div align="center">
  <img src="./docs/assets/enneagram-arrow-flow.svg" alt="Animated Enneagram Dynamic State Machine showing Baseline, Defensive Escalation, Disintegration Stress Arrow, and Integration Growth Arrow" width="100%" />
</div>

* **Wings (`XwY`) & Instinctual Stack (`sp / so / sx`):** Fine-tunes *how* the core drive manifests—whether a `6w5` hoards provisions (`sp`), enforces guild protocol (`so`), or interrogates one-on-one allegiance (`sx`).
* **Confidence Margin Diagnostics:** If `topMatches[0]` and `topMatches[1]` sit within `≤ 4` points, SoulForge flags the character as **Straddling an Archetype Border**, helping writers craft believable hybrid personalities or sharpen ambiguous motivation before writing scenes.

---

## Interactive Workbench Showcase

### Stage 2 — Behavioral Calibration & Soul Ink Matrix

Writers never have to memorize Enneagram theory to use SoulForge. Moving any of the 6 behavioral sliders (`Center Axis`, `Conflict Strategy`, `Emotional Regulation`, `Core Fear Trigger`, `Social Orientation`, `Mental Health Level 1–9`) immediately updates the **Collectible Foil Readout Card**, the **9-Point Soul Ink Matrix**, and the **Top 3 Type Confidence Bars**.

<div align="center">
  <img src="./docs/assets/screenshot-calibration.svg" alt="SoulForge Stage 2 UI Showcase: 6 Behavioral Sliders and Collectible Enneagram Readout Card" width="100%" />
</div>

### Stage 4 — Dialogue Sandbox & Multi-System Engine Exporter

In Stage 4, narrative designers test real player lines against any Stress Level or High-Trust toggle. Every generated beat returns four structured layers so writers can audit subtext before exporting:

1. **Internal Subtext** *(italicized amethyst callout)* — what the NPC refuses to say aloud.
2. **Body Language Tell** *(warm sepia stage-direction pill)* — actionable physical animation or VO booth cue.
3. **Spoken Line** *(bold serif card with Triad foil bar)* — dialogue constrained by the active Enneagram linguistic ruleset.
4. **5 Categorized In-Game Barks** — ready-to-drop combat, idle, trade refusal, high-trust greeting, and breaking-point threat lines.

<div align="center">
  <img src="./docs/assets/screenshot-sandbox.svg" alt="SoulForge Stage 4 UI Showcase: Dialogue Sandbox, 5 Categorized Barks, and Multi-System Export Panel" width="100%" />
</div>

---

## Multi-System Engine Exporter (5 Production Formats)

From the Stage 4 export panel or the global **Export Profile** modal drawer, teams can inspect live syntax-highlighted code, copy with one click, or download production files derived directly from the active `npcProfile` state:

| Format | File Extension | Target Pipelines & Engines | What Gets Generated |
| :--- | :---: | :--- | :--- |
| **Universal Engine JSON** | `.json` | Unity (`ScriptableObject`), Unreal Engine (`DataTable`), Godot (`Resource`) | Strongly-typed schema with `identity`, `enneagram_matrix`, `runtime_state`, `behavioral_thresholds`, `sample_encounter`, and `bark_bank`. |
| **Inkle Ink Script** | `.ink` | Inkle Ink, Unity Ink Integration | Valid `.ink` script with `VAR` stress/trust state, `CONST` notation, conditional `{ ... }` knots (`> 70` breaking point, `< 25 && trust >= 60` integration), choices, and `{ shuffle: }` barks. |
| **Yarn Spinner Script** | `.yarn` | Yarn Spinner (Unity / Godot) | Complete `.yarn` nodes (`_Start`, `_Barks`), `title:` & `tags:`, `<<declare>>` state variables, `<<if>>` stress branches, speaker prefixes, and `#state:` / `#bark:` metadata tags. |
| **AI Middleware System Prompt** | `.md` | Inworld, Convai, Gemini / Custom NPC Agents | Production-ready system prompt encoding core agenda, public mask, hidden vulnerability, dynamic stress rules (`0–30%`, `31–70%`, `71–100%`, High Trust), and canonical bark examples. |
| **Tabletop VTT / GM Card** | `.md` | Foundry VTT, Obsidian, GM Prep Binders | Formatted roleplay sheet with spoiler-tagged `||Hidden Vulnerability||`, a 4-tier Behavioral Escalation Clock table, and quick-reference GM barks. |

---

## Architecture & Tech Stack

SoulForge uses a clean client-server separation so model credentials never touch the browser bundle:

* **Frontend:** React 19, TypeScript, Vite, Tailwind CSS v4, Lucide icons, and custom SVG geometry (`EnneagramDiagram.tsx`, `GrimoireCard.tsx`).
* **Psychological Scoring Engine:** Pure TypeScript module (`src/engine/enneagram.ts`) computing Gaussian type affinities, wings, instinct stacks, stress/growth arrows, deterministic behavioral matrices, and Center Triad accent themes (`Solar Topaz`, `Orchid Quartz`, `Celestial Teal`).
* **Backend API Proxy (`server.ts`):** Express server serving Vite in development and static assets in production, exposing structured Gemini API routes (`POST /api/npc/generate-behavior-and-dialogue`, matrix refinement, and bark generation) backed by `@google/genai` with strict JSON `responseSchema` enforcement.
* **Exporters (`src/utils/npcExporters.ts`):** Deterministic serializers for `.json`, `.ink`, `.yarn`, and `.md` formats.

### Local Setup

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Configure environment variables:**
   Copy `.env.example` to `.env` (or configure secrets in your hosting environment) and supply your Gemini API key:
   ```bash
   GEMINI_API_KEY="your_gemini_api_key_here"
   ```

3. **Run the development server (Express + Vite on port `3000`):**
   ```bash
   npm run dev
   ```

4. **Type-check and build for production:**
   ```bash
   npm run lint
   npm run build
   ```

---

<div align="center">
  <sub>Built for writers who direct minds, and teams who ship living worlds.</sub>
</div>
