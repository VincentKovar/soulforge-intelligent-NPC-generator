import "dotenv/config";
import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import { GoogleGenAI, Type } from "@google/genai";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const MODEL_NAME = "gemini-4-hydrogen";

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === "MY_GEMINI_API_KEY") {
    throw new Error("GEMINI_API_KEY is not configured. Add a valid key in Settings > Secrets.");
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
}

const LINGUISTIC_RULESET_BY_TYPE: Record<number, { label: string; syntaxRule: string; behaviorMechanic: string }> = {
  1: {
    label: "Type 1 (The Reformer)",
    syntaxRule:
      'Measured, corrective, moralizing, precise vocabulary; explicitly favors modal verbs of obligation ("should", "ought", "proper").',
    behaviorMechanic:
      "Polices procedure, suppresses anger behind clipped propriety, and corrects inaccuracies before answering emotional appeals.",
  },
  2: {
    label: "Type 2 (The Helper)",
    syntaxRule:
      "Relational, warm-but-leveraged; deflects own needs and subtly tracks favors owed.",
    behaviorMechanic:
      "Positions self as indispensable, recalls prior sacrifices as leverage, and wraps pressure inside solicitude.",
  },
  3: {
    label: "Type 3 (The Achiever)",
    syntaxRule:
      "Crisp, status- and outcome-oriented; pivots away from vulnerability, image-conscious.",
    behaviorMechanic:
      "Mirrors high-status vocabulary, reframes setbacks as tactical pivots, and refuses unscripted emotional exposure.",
  },
  4: {
    label: "Type 4 (The Individualist)",
    syntaxRule:
      "Expressive, comparative; highlights what is missing or misunderstood, emotionally textured.",
    behaviorMechanic:
      "Tests listener perceptiveness, contrasts hollow appearances against inner lack, and leans into pointed irony.",
  },
  5: {
    label: "Type 5 (The Investigator)",
    syntaxRule:
      "Economical, detached, analytical; hoards information and avoids emotional overcommitment.",
    behaviorMechanic:
      "Strips out filler, withholds critical leverage until necessary, and answers personal pressure with clinical distance.",
  },
  6: {
    label: "Type 6 (The Loyalist)",
    syntaxRule:
      'Vigilant, conditional ("what if," "unless"); tests loyalty and scans for hidden motives.',
    behaviorMechanic:
      "Probes for traps, poses worst-case contingencies, and demands verification before extending trust.",
  },
  7: {
    label: "Type 7 (The Enthusiast)",
    syntaxRule:
      "Fast-paced, tangential; reframes negatives into options and resists being pinned down.",
    behaviorMechanic:
      "Pivots laterally away from grim ultimatums, multiplies escape routes, and uses upbeat deflection to retain freedom.",
  },
  8: {
    label: "Type 8 (The Challenger)",
    syntaxRule:
      "Direct, imperative, territorial, blunt; respects strength and despises evasion.",
    behaviorMechanic:
      "Pushes straight against weak boundaries, cuts off hedging with flat commands, and tests resolve directly.",
  },
  9: {
    label: "Type 9 (The Peacemaker)",
    syntaxRule:
      "Accommodating, diffuse; avoids direct confrontation and uses passive deflection until pushed past breaking point.",
    behaviorMechanic:
      "Softens sharp edges, uses consensus phrasing to stall irreversible choices, and digs in quietly under pressure.",
  },
};

const CORE_SYSTEM_INSTRUCTION = [
  "You are a psychological dialogue architect, NOT a generic genre pulp writer.",
  "Enneagram psychology MUST strictly govern sentence syntax, clause structure, subtext, and interpersonal mechanics.",
  "BAN generic fantasy/sci-fi/noir clichés (no theatrical villain monologues, no generic tavern banter, no hollow melodrama).",
  "Every spoken line must sound unmistakably like the active Enneagram linguistic ruleset operating inside a grounded human mind.",
  "Always return valid JSON matching the exact schema.",
].join(" ");

function buildSystemInstructionWithTelemetry(
  npcProfile: Record<string, any>,
  enneagramTelemetry?: Record<string, any>
): string {
  const e = npcProfile.enneagram ?? {};
  const payload = {
    notation: enneagramTelemetry?.notation ?? e.notation ?? e.typeLabel ?? "6w5",
    instinctStack: enneagramTelemetry?.instinctStack ?? e.instinctStack ?? "sp/so",
    stressArrow:
      enneagramTelemetry?.stressArrow ?? e.stressArrow?.targetType ?? 3,
    growthArrow:
      enneagramTelemetry?.growthArrow ?? e.growthArrow?.targetType ?? 9,
    healthLevel:
      enneagramTelemetry?.healthLevel ??
      e.healthLevel ??
      npcProfile.calibration?.mentalHealthLevel ??
      5,
  };
  return `${CORE_SYSTEM_INSTRUCTION}\n\nACTIVE ENNEAGRAM TELEMETRY JSON:\n${JSON.stringify(payload)}`;
}

function getStressPhase(stressLevel: number): string {
  if (stressLevel <= 30) return "Baseline Behavior (0-30% Stress)";
  if (stressLevel <= 70) return "Defensive Escalation (31-70% Stress)";
  return "Breaking Point / Disintegration (71-100% Stress)";
}

function getLinguisticDirective(typeNum: number): string {
  const rule = LINGUISTIC_RULESET_BY_TYPE[typeNum] ?? LINGUISTIC_RULESET_BY_TYPE[6];
  return `${rule.label} — Syntax: ${rule.syntaxRule} Mechanics: ${rule.behaviorMechanic}`;
}

function formatNpcContext(npcProfile: Record<string, any>): string {
  const seed = npcProfile.seed ?? {};
  const enneagram = npcProfile.enneagram ?? {};
  const speech = enneagram.speechCadence ?? {};
  const coreType = Number(enneagram.coreType) || 6;
  const stressTarget = Number(enneagram.stressArrow?.targetType) || 3;
  const growthTarget = Number(enneagram.growthArrow?.targetType) || 9;

  return [
    `CHARACTER: ${seed.name || "Unnamed NPC"} — ${seed.role || "Unknown Role"}`,
    `GENRE / WORLD TONE (background texture only, never override psychology with genre clichés): ${seed.genre === "Custom" ? seed.customGenre || "Custom" : seed.genre || "Unspecified"}`,
    `CORE GOAL / IMMEDIATE DESIRE: ${seed.goal || "None specified"}`,
    `PUBLIC MASK: ${seed.publicMask || "None specified"}`,
    `HIDDEN VULNERABILITY: ${seed.hiddenVulnerability || "None specified"}`,
    `CORE ENNEAGRAM PROFILE: Type ${enneagram.typeLabel || "?"} (${enneagram.archetypeTitle || ""})`,
    `INSTINCTUAL STACK: ${enneagram.instinctStack || "sp/so"}`,
    `MENTAL HEALTH LEVEL: ${npcProfile.calibration?.mentalHealthLevel ?? 5}/9 (${enneagram.healthBand || "Average"})`,
    `CORE FEAR: ${enneagram.coreFear || ""}`,
    `CORE DESIRE: ${enneagram.coreDesire || ""}`,
    `CORE LINGUISTIC RULESET: ${getLinguisticDirective(coreType)}`,
    `CUSTOM SPEECH CADENCE: Length="${speech.sentenceLength || ""}" | VerbBias="${speech.verbBias || ""}" | Subtext="${speech.subtextHabit || ""}" | Tell="${speech.verbalTell || ""}"`,
    `DISINTEGRATION (STRESS > 70%) TARGET: ${getLinguisticDirective(stressTarget)} (${enneagram.stressArrow?.manifestation || ""})`,
    `INTEGRATION (HIGH-TRUST) TARGET: ${getLinguisticDirective(growthTarget)} (${enneagram.growthArrow?.manifestation || ""})`,
  ].join("\n");
}

function extractErrorDetails(err: unknown): { status: number; message: string } {
  if (err instanceof Error) {
    const msg = err.message || "Gemini API request failed.";
    if (msg.includes("GEMINI_API_KEY is not configured")) {
      return { status: 400, message: msg };
    }
    if (msg.includes("403") || msg.includes("PERMISSION_DENIED") || msg.includes("API_KEY_INVALID")) {
      return {
        status: 403,
        message: "Gemini API key was rejected or is missing permissions. Please verify it in Settings > Secrets.",
      };
    }
    if (msg.includes("429") || msg.includes("RESOURCE_EXHAUSTED")) {
      return {
        status: 429,
        message: "Gemini API rate limit or quota exceeded. Please wait a moment and try again.",
      };
    }
    return { status: 500, message: msg };
  }
  return { status: 500, message: "Unexpected error communicating with Gemini API." };
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: "1mb" }));

  app.post("/api/npc/dialogue", async (req, res) => {
    try {
      const { npcProfile, enneagramTelemetry, playerAction, stressLevel, externalTrigger, isHighTrust } =
        req.body ?? {};
      if (!npcProfile || !playerAction || typeof playerAction !== "string") {
        return res.status(400).json({ error: "npcProfile and playerAction are required." });
      }

      const ai = getGeminiClient();
      const level = typeof stressLevel === "number" ? Math.max(0, Math.min(100, stressLevel)) : 35;
      const coreType = Number(npcProfile.enneagram?.coreType) || 6;
      const stressTarget =
        Number(enneagramTelemetry?.stressArrow ?? npcProfile.enneagram?.stressArrow?.targetType) || 3;
      const growthTarget =
        Number(enneagramTelemetry?.growthArrow ?? npcProfile.enneagram?.growthArrow?.targetType) || 9;

      const isStressShift = !isHighTrust && level > 70;
      const arrowShiftDirection: "none" | "stress" | "growth" = isHighTrust
        ? "growth"
        : isStressShift
          ? "stress"
          : "none";
      const activeBehavioralType = isHighTrust
        ? growthTarget
        : isStressShift
          ? stressTarget
          : coreType;

      const phase = isHighTrust ? "Growth / High-Trust Integration" : getStressPhase(level);
      const triggerText = externalTrigger || "None";

      const arrowInstruction = isStressShift
        ? [
            `CRITICAL STRESS ARROW SHIFT (STRESS ${level}% > 70%):`,
            `This NPC has crossed their breaking point and MUST disintegrate from Type ${coreType} toward Type ${stressTarget}.`,
            `OVERRIDE baseline calmness/habits and actively write their spokenLine, subtext, and bodyLanguage using Type ${stressTarget}'s syntax and mechanics:`,
            getLinguisticDirective(stressTarget),
            `Explicitly demonstrate the psychological snap (e.g. a calm Type 9 snapping into anxious, conditional Type 6 suspicion; a composed Type 3 collapsing into flat, apathetic Type 9 deflection).`,
          ].join("\n")
        : isHighTrust
          ? [
              `CRITICAL GROWTH ARROW SHIFT (HIGH-TRUST ACTIVE):`,
              `The player has earned loyalty. Integrate from Type ${coreType} toward Type ${growthTarget}:`,
              getLinguisticDirective(growthTarget),
            ].join("\n")
          : [
              `ACTIVE SYNTAX & MECHANICS (Type ${coreType}${level > 30 ? " — Defensive Escalation" : " — Baseline"}):`,
              getLinguisticDirective(coreType),
              level > 30
                ? `Because Stress is ${level}% (31–70%), sharpen their defensive coping tells and public mask armor without yet triggering full disintegration.`
                : `At ${level}% Stress, let their baseline syntax and public mask hold cleanly.`,
            ].join("\n");

      const prompt = [
        "Simulate this NPC's immediate behavioral and spoken reaction to the player's action.",
        "",
        formatNpcContext(npcProfile),
        "",
        `CURRENT SCENE TENSION / STRESS LEVEL: ${level}%`,
        `ACTIVE BEHAVIORAL PHASE: ${phase}`,
        `ACTIVE EXTERNAL TRIGGER: ${triggerText}`,
        arrowInstruction,
        "",
        `PLAYER ACTION / DIALOGUE: "${playerAction.trim()}"`,
        "",
        "Strict Output Rules:",
        "- internalSubtext: 1-2 razor-sharp sentences revealing the hidden motive, core fear reaction, or mask-vs-vulnerability friction.",
        "- bodyLanguage: 1-2 concrete physical tells grounded in the scene—no melodramatic clichés.",
        `- spokenLine: Must strictly obey the active Type ${activeBehavioralType} linguistic syntax ruleset above (sentence structure, verb bias, hedging/imperatives, subtext). Never mention Enneagram numbers in spokenLine.`,
        "- syntaxNotes: Name the exact syntactic choices used (e.g., conditional 'unless', imperative verbs, moralizing 'ought', passive deflection, or information hoarding) and explain how the active type or arrow shift shaped the line.",
        "- shiftSummary: Concise 1-sentence annotation of the active psychological state or arrow shift (e.g., 'Disintegration Shift: Type 9 -> Type 6 vigilant conditional scanning at 84% stress').",
      ].join("\n");

      const response = await ai.models.generateContent({
        model: MODEL_NAME,
        contents: prompt,
        config: {
          systemInstruction: buildSystemInstructionWithTelemetry(npcProfile, enneagramTelemetry),
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              internalSubtext: {
                type: Type.STRING,
                description: "The NPC's hidden internal motivation, fear response, or tactical calculation.",
              },
              bodyLanguage: {
                type: Type.STRING,
                description: "Physical micro-expression, posture shift, or environmental tell.",
              },
              spokenLine: {
                type: Type.STRING,
                description: "Exact spoken dialogue line obeying the active Enneagram linguistic ruleset.",
              },
              appliedPhase: {
                type: Type.STRING,
                description: "Short label of the psychological state driving this reaction.",
              },
              syntaxNotes: {
                type: Type.STRING,
                description: "Designer note detailing exact syntactic patterns and behavioral mechanics applied.",
              },
              shiftSummary: {
                type: Type.STRING,
                description: "One-line annotation summarizing the active Core or Stress/Growth Arrow behavioral shift.",
              },
            },
            required: [
              "internalSubtext",
              "bodyLanguage",
              "spokenLine",
              "appliedPhase",
              "syntaxNotes",
              "shiftSummary",
            ],
          },
        },
      });

      const rawText = (response.text ?? "{}").trim();
      const parsed = JSON.parse(rawText);
      return res.json({
        ...parsed,
        arrowShiftDirection,
        activeBehavioralType,
      });
    } catch (err) {
      const { status, message } = extractErrorDetails(err);
      return res.status(status).json({ error: message });
    }
  });

  app.post("/api/npc/barks", async (req, res) => {
    try {
      const { npcProfile, enneagramTelemetry, stressLevel, externalTrigger } = req.body ?? {};
      if (!npcProfile) {
        return res.status(400).json({ error: "npcProfile is required." });
      }

      const ai = getGeminiClient();
      const level = typeof stressLevel === "number" ? Math.max(0, Math.min(100, stressLevel)) : 35;
      const triggerText = externalTrigger || "None";
      const coreType = Number(npcProfile.enneagram?.coreType) || 6;
      const stressTarget =
        Number(enneagramTelemetry?.stressArrow ?? npcProfile.enneagram?.stressArrow?.targetType) || 3;
      const growthTarget =
        Number(enneagramTelemetry?.growthArrow ?? npcProfile.enneagram?.growthArrow?.targetType) || 9;

      const prompt = [
        "Generate a batch of 5 distinct, game-ready in-game barks for this NPC.",
        "",
        formatNpcContext(npcProfile),
        "",
        `CURRENT STRESS CALIBRATION: ${level}% | EXTERNAL TRIGGER: ${triggerText}`,
        "",
        "You must generate exactly 5 barks covering these exact 5 categories in order, enforcing the exact Enneagram syntax & arrow shifts:",
        `1. Combat / Alert — Governed by Type ${coreType} under immediate threat (${LINGUISTIC_RULESET_BY_TYPE[coreType]?.syntaxRule ?? ""}).`,
        `2. Idle / Ambient — Governed by Type ${coreType} baseline syntax and their Public Mask.`,
        `3. Shop / Trade Refusal — Governed by Type ${coreType} defensive subtext (e.g., Type 2 ledger-keeping, Type 5 hoarding, Type 1 procedural moralizing).`,
        `4. High-Trust Greeting — Must reflect Integration toward Type ${growthTarget}: ${LINGUISTIC_RULESET_BY_TYPE[growthTarget]?.syntaxRule ?? ""}`,
        `5. Breaking-Point Threat — Must reflect Disintegration toward Type ${stressTarget}: ${LINGUISTIC_RULESET_BY_TYPE[stressTarget]?.syntaxRule ?? ""}`,
        "",
        "Zero generic fantasy/sci-fi filler. Keep every bark punchy, playable in-engine (1-2 sentences max), and unmistakably structured by the Enneagram linguistic ruleset.",
      ].join("\n");

      const response = await ai.models.generateContent({
        model: MODEL_NAME,
        contents: prompt,
        config: {
          systemInstruction: buildSystemInstructionWithTelemetry(npcProfile, enneagramTelemetry),
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              barks: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    category: {
                      type: Type.STRING,
                      description: "Bark category name.",
                    },
                    line: {
                      type: Type.STRING,
                      description: "The spoken in-game bark line.",
                    },
                    deliveryNote: {
                      type: Type.STRING,
                      description: "Brief voice/syntax context note explaining the Enneagram rule or arrow applied.",
                    },
                  },
                  required: ["category", "line", "deliveryNote"],
                },
              },
            },
            required: ["barks"],
          },
        },
      });

      const rawText = (response.text ?? "{\"barks\":[]}").trim();
      const parsed = JSON.parse(rawText);
      return res.json(parsed);
    } catch (err) {
      const { status, message } = extractErrorDetails(err);
      return res.status(status).json({ error: message });
    }
  });

  app.post("/api/npc/behavioral-matrix", async (req, res) => {
    try {
      const { npcProfile, enneagramTelemetry, externalTrigger } = req.body ?? {};
      if (!npcProfile) {
        return res.status(400).json({ error: "npcProfile is required." });
      }

      const ai = getGeminiClient();
      const triggerText = externalTrigger || "Loss of Control";
      const coreType = Number(npcProfile.enneagram?.coreType) || 6;
      const stressTarget =
        Number(enneagramTelemetry?.stressArrow ?? npcProfile.enneagram?.stressArrow?.targetType) || 3;
      const growthTarget =
        Number(enneagramTelemetry?.growthArrow ?? npcProfile.enneagram?.growthArrow?.targetType) || 9;

      const prompt = [
        "Synthesize a deeply character-specific 4-state Behavioral Stress & Growth Matrix for this NPC.",
        "",
        formatNpcContext(npcProfile),
        "",
        `PRIMARY EXTERNAL TRIGGER BEING STRESS-TESTED: ${triggerText}`,
        "",
        "Ground each state in concrete linguistic syntax and interpersonal mechanics rather than generic genre clichés:",
        `- baseline: Type ${coreType} goal pursuit and syntax at 0-30% stress.`,
        `- defensiveEscalation: Type ${coreType} coping mechanisms, verbal tells, and negotiation shifts at 31-70% stress.`,
        `- breakingPoint: Disintegration from Type ${coreType} into Type ${stressTarget} at 71-100% stress (${LINGUISTIC_RULESET_BY_TYPE[stressTarget]?.syntaxRule ?? ""}).`,
        `- growthState: Integration from Type ${coreType} into Type ${growthTarget} when trust is earned (${LINGUISTIC_RULESET_BY_TYPE[growthTarget]?.syntaxRule ?? ""}).`,
        "Keep each field 2-3 crisp, actionable sentences for narrative designers.",
      ].join("\n");

      const response = await ai.models.generateContent({
        model: MODEL_NAME,
        contents: prompt,
        config: {
          systemInstruction: buildSystemInstructionWithTelemetry(npcProfile, enneagramTelemetry),
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              baseline: {
                type: Type.STRING,
                description: "Baseline Behavior (0-30% Stress): how they pursue goals normally.",
              },
              defensiveEscalation: {
                type: Type.STRING,
                description: "Defensive Escalation (31-70% Stress): coping mechanisms, verbal tells, negotiation shifts.",
              },
              breakingPoint: {
                type: Type.STRING,
                description: "Breaking Point / Disintegration (71-100% Stress): how worst traits manifest along the stress arrow.",
              },
              growthState: {
                type: Type.STRING,
                description: "Growth / High-Trust State: how they act along the integration arrow when loyalty is earned.",
              },
            },
            required: ["baseline", "defensiveEscalation", "breakingPoint", "growthState"],
          },
        },
      });

      const rawText = (response.text ?? "{}").trim();
      const parsed = JSON.parse(rawText);
      return res.json(parsed);
    } catch (err) {
      const { status, message } = extractErrorDetails(err);
      return res.status(status).json({ error: message });
    }
  });

  const ENNEAGRAM_VOICE_RULES: Record<number, string> = {
    1: "Measured, corrective, principled. Uses precise diction, moral framing ('should', 'proper', 'order'), and tightly suppressed frustration.",
    2: "Relational, warm-yet-leveraged. Deflects own needs while subtly tracking favors owed and emotional reciprocity.",
    3: "Crisp, outcome- and status-oriented. Pivots away from vulnerability, projects competence, and frames interactions around success or reputation.",
    4: "Expressive, emotionally textured, comparative. Highlights what is missing, misunderstood, or authentic beneath surface appearances.",
    5: "Economical, detached, analytical. Hoards information, speaks in concise observations, and avoids emotional overcommitment.",
    6: "Vigilant, conditional ('what if', 'unless'). Scans for hidden motives, tests loyalty, and hedges against worst-case outcomes.",
    7: "Fast-paced, associative, reframing. Pivots negatives into options, uses wit or distraction, and resists being cornered.",
    8: "Direct, imperative, territorial. Blunt phrasing, zero tolerance for evasion, respects strength and challenges weakness.",
    9: "Accommodating, diffuse, soothing. Uses passive deflection and consensus language to avoid friction—unless pushed past breaking point.",
  };

  app.post("/api/npc/generate-behavior-and-dialogue", async (req, res) => {
    try {
      const {
        identity,
        enneagram,
        stressLevel = 50,
        externalTrigger = "Loss of Control",
        playerInput = "I step closer and ask what they're hiding.",
        isHighTrust = false,
      } = req.body ?? {};

      if (!identity || !enneagram) {
        return res.status(400).json({ error: "identity and enneagram are required." });
      }

      const ai = getGeminiClient();
      const level = typeof stressLevel === "number" ? Math.max(0, Math.min(100, stressLevel)) : 50;
      const coreType = Number(enneagram.coreType) || 6;
      const wing = Number(enneagram.wing) || 5;
      const stressArrow = Number(enneagram.stressArrow) || 3;
      const growthArrow = Number(enneagram.growthArrow) || 9;

      const isStressShift = !isHighTrust && level > 70;
      const isGrowthShift = Boolean(isHighTrust) || level < 25;
      const arrowShiftDirection: "none" | "stress" | "growth" = isStressShift
        ? "stress"
        : isGrowthShift
          ? "growth"
          : "none";
      const activeBehavioralType = isStressShift
        ? stressArrow
        : isGrowthShift
          ? growthArrow
          : coreType;

      let activeVectorNote = `Operating at baseline Type ${coreType}w${wing}.`;
      if (isStressShift) {
        activeVectorNote = `BREAKING POINT (Stress > 70%): Character is disintegrating toward Type ${stressArrow}. Blend Type ${coreType}'s core fear with the worst defensive habits of Type ${stressArrow} (${ENNEAGRAM_VOICE_RULES[stressArrow]}).`;
      } else if (isGrowthShift) {
        activeVectorNote = `INTEGRATED / HIGH TRUST (${isHighTrust ? "High-Trust Active" : "Stress < 25%"}): Character is integrating toward Type ${growthArrow}. Blend Type ${coreType}'s strengths with the healthy traits of Type ${growthArrow} (${ENNEAGRAM_VOICE_RULES[growthArrow]}).`;
      }

      const telemetryPayload = {
        notation: enneagram.notation || `${coreType}w${wing}`,
        instinctStack: enneagram.instinctStack || "sp/so",
        stressArrow,
        growthArrow,
        healthLevel: enneagram.healthLevel ?? 5,
      };

      const systemInstruction = [
        "You are an expert narrative designer and psychological dialogue engine.",
        "Generate authentic, subtext-rich NPC behavior and dialogue strictly governed by the Enneagram profile provided.",
        `Never write generic exposition or clichés. Every spoken line must reflect the character's linguistic rules, instinctual stack (${telemetryPayload.instinctStack}), and current stress vector.`,
        "",
        `CORE LINGUISTIC RULE (Type ${coreType}): ${ENNEAGRAM_VOICE_RULES[coreType]}`,
        `WING FLAVOR (Wing ${wing}): Subtle influence of ${ENNEAGRAM_VOICE_RULES[wing]}`,
        `ACTIVE STATE DIRECTIVE: ${activeVectorNote}`,
        "",
        `ACTIVE ENNEAGRAM TELEMETRY JSON:\n${JSON.stringify(telemetryPayload)}`,
      ].join("\n");

      const userPrompt = [
        "### NPC IDENTITY",
        `- Name & Role: ${identity.name || "Unnamed NPC"} (${identity.role || "Unassigned Role"})`,
        `- Genre / World Tone: ${identity.genre || "Unspecified"}`,
        `- Immediate Goal: ${identity.goal || "None specified"}`,
        `- Public Mask: ${identity.publicMask || "None specified"}`,
        `- Hidden Vulnerability: ${identity.hiddenVulnerability || "None specified"}`,
        "",
        "### ENNEAGRAM PROFILE",
        `- Notation: ${telemetryPayload.notation} (${enneagram.typeName || ""})`,
        `- Instinctual Stack: ${telemetryPayload.instinctStack} (Dominant: ${enneagram.dominantInstinct?.label || "Self-Preservation"})`,
        `- Health Level: ${telemetryPayload.healthLevel}/9 (${enneagram.healthBand || "Average / Defensive"})`,
        `- Stress Arrow: Type ${stressArrow} | Growth Arrow: Type ${growthArrow}`,
        "",
        "### CURRENT SCENE STATE",
        `- Stress Level: ${level}%${isHighTrust ? " (High-Trust Loyalty Override Active)" : ""}`,
        `- Active External Trigger: ${externalTrigger}`,
        `- Player Speech / Action: "${String(playerInput).trim()}"`,
        "",
        "Generate the structured psychological readout, immediate dialogue response to the player, and 5 distinct in-game barks tailored to this exact character and tone.",
      ].join("\n");

      const response = await ai.models.generateContent({
        model: MODEL_NAME,
        contents: userPrompt,
        config: {
          systemInstruction,
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              activeStateLabel: {
                type: Type.STRING,
                description:
                  "Short tag summarizing current psychological state (e.g., 'Defensive Vigilance — Disintegrating to Type 3').",
              },
              dialogueResponse: {
                type: Type.OBJECT,
                properties: {
                  internalSubtext: {
                    type: Type.STRING,
                    description:
                      "What the NPC is actually thinking or fearing in this moment (1-2 sentences).",
                  },
                  bodyLanguageTell: {
                    type: Type.STRING,
                    description:
                      "Visible physical micro-expression, posture shift, or prop interaction.",
                  },
                  spokenLine: {
                    type: Type.STRING,
                    description:
                      "The exact spoken dialogue line delivered to the player.",
                  },
                },
                required: ["internalSubtext", "bodyLanguageTell", "spokenLine"],
              },
              behavioralThresholds: {
                type: Type.OBJECT,
                properties: {
                  calmBaseline: {
                    type: Type.STRING,
                    description:
                      "How this NPC pursues goals and negotiates at 0-30% stress.",
                  },
                  defensiveEscalation: {
                    type: Type.STRING,
                    description:
                      "Verbal tells and coping mechanisms at 31-70% stress.",
                  },
                  breakingPoint: {
                    type: Type.STRING,
                    description: `How they snap when disintegrating toward Type ${stressArrow} at 71-100% stress.`,
                  },
                  growthState: {
                    type: Type.STRING,
                    description: `How they act when integrating toward Type ${growthArrow} under high trust.`,
                  },
                },
                required: [
                  "calmBaseline",
                  "defensiveEscalation",
                  "breakingPoint",
                  "growthState",
                ],
              },
              barks: {
                type: Type.OBJECT,
                properties: {
                  combatAlert: {
                    type: Type.STRING,
                    description: "Short bark when spotting danger or entering combat.",
                  },
                  idleAmbient: {
                    type: Type.STRING,
                    description: "Muttered line when unobserved or waiting.",
                  },
                  tradeRefusal: {
                    type: Type.STRING,
                    description:
                      "Refusal when player makes an unacceptable offer or request.",
                  },
                  highTrustGreeting: {
                    type: Type.STRING,
                    description:
                      "Warm/guarded greeting once player has earned loyalty.",
                  },
                  breakingPointThreat: {
                    type: Type.STRING,
                    description:
                      "Ultimatum or snap reaction at maximum stress.",
                  },
                },
                required: [
                  "combatAlert",
                  "idleAmbient",
                  "tradeRefusal",
                  "highTrustGreeting",
                  "breakingPointThreat",
                ],
              },
            },
            required: [
              "activeStateLabel",
              "dialogueResponse",
              "behavioralThresholds",
              "barks",
            ],
          },
        },
      });

      const rawText = (response.text ?? "{}").trim();
      const parsed = JSON.parse(rawText);
      return res.json({
        ...parsed,
        arrowShiftDirection,
        activeBehavioralType,
      });
    } catch (err) {
      const { status, message } = extractErrorDetails(err);
      return res.status(status).json({ error: message });
    }
  });

  if (process.env.NODE_ENV !== "production") {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, "dist");
    app.use(express.static(distDir));
    app.get("/{*splat}", (_req, res) => {
      res.sendFile(path.join(distDir, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`SoulForge server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
