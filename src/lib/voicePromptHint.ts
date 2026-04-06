import type { VoiceLabPanel } from "./voiceGridConfig";
import { VOICE_GRID_SPECS } from "./voiceGridConfig";

/** Values within this band of 0.5 count as “neutral” for default copy. */
const NEUTRAL_EPS = 0.06;

function nearCenter(v: number): boolean {
  return Math.abs(v - 0.5) < NEUTRAL_EPS;
}

function padNeutral(pad: { x: number; y: number }): boolean {
  return nearCenter(pad.x) && nearCenter(pad.y);
}

function slidersNeutral(values: Record<string, number>): boolean {
  return Object.values(values).every(nearCenter);
}

export const VOICE_PROMPT_DEFAULTS: Record<VoiceLabPanel, string> = {
  tone:
    "A standard, mid-range female voice with a clean and balanced texture. Natural and clear timbre perfectly between sharp and deep with no noticeable grit or rasp.",
  delivery:
    "Delivery sits evenly between quiet and bold, and between animated expression and robotic control. Pacing, emphasis, articulation, and rhythm are balanced with no strong lean in any direction.",
  personality:
    "Personality reads as evenly warm and serious, casual and formal at once—approachable without being flippant, composed without feeling cold. Cheekiness, charisma, and intensity all sit at a comfortable middle.",
};

function strength(mag: number): string {
  if (mag < 0.18) return "Slightly";
  if (mag < 0.38) return "Moderately";
  return "Strongly";
}

function joinSentences(parts: string[]): string {
  return parts.map((p) => p.trim()).filter(Boolean).join(" ");
}

function toneSliderBits(s: Record<string, number>): string[] {
  const bits: string[] = [];
  const r = s.resonance ?? 0.5;
  const c = s.clarity ?? 0.5;
  const p = s.presence ?? 0.5;

  if (!nearCenter(r)) {
    bits.push(
      r < 0.5
        ? `${strength(0.5 - r)} guttural, chest-heavy resonance.`
        : `${strength(r - 0.5)} bright, forward resonance.`
    );
  }
  if (!nearCenter(c)) {
    bits.push(
      c < 0.5
        ? `${strength(0.5 - c)} distanced, roomier clarity.`
        : `${strength(c - 0.5)} close, studio-clear articulation.`
    );
  }
  if (!nearCenter(p)) {
    bits.push(
      p < 0.5
        ? `${strength(0.5 - p)} light, wispy presence.`
        : `${strength(p - 0.5)} solid, full-bodied presence.`
    );
  }
  return bits;
}

function toneFromPadAndSliders(
  pad: { x: number; y: number },
  s: Record<string, number>
): string {
  const gx = pad.x - 0.5;
  const gy = pad.y - 0.5;

  let texture: string;
  if (nearCenter(pad.x)) {
    texture =
      "a clean and balanced texture with no strong lean toward smooth or grit";
  } else if (gx < 0) {
    texture = `${strength(Math.abs(gx)).toLowerCase()} leaning toward smooth, clean articulation with minimal rasp`;
  } else {
    texture = `${strength(gx).toLowerCase()} gritty, textured grain and rasp`;
  }

  let timbre: string;
  if (nearCenter(pad.y)) {
    timbre =
      "natural and clear timbre sitting between sharp brightness and deep warmth";
  } else if (gy < 0) {
    timbre = `${strength(Math.abs(gy)).toLowerCase()} bright, sharp presence rather than deep or velvety`;
  } else {
    timbre = `${strength(gy).toLowerCase()} deep, warm resonance rather than bright or sharp`;
  }

  const head =
    "A standard, mid-range female voice with " +
    texture +
    ". " +
    timbre.charAt(0).toUpperCase() +
    timbre.slice(1) +
    ".";

  return joinSentences([head, ...toneSliderBits(s)]);
}

function deliveryFromPadAndSliders(
  pad: { x: number; y: number },
  s: Record<string, number>
): string {
  const gx = pad.x - 0.5;
  const gy = pad.y - 0.5;

  let vol: string;
  if (nearCenter(pad.x)) {
    vol = "at moderate volume between quiet reserve and bold projection";
  } else if (gx < 0) {
    vol = `${strength(Math.abs(gx)).toLowerCase()} toward a quiet, understated register`;
  } else {
    vol = `${strength(gx).toLowerCase()} toward bold, forward projection`;
  }

  let expr: string;
  if (nearCenter(pad.y)) {
    expr = "expression balanced between animated life and robotic control";
  } else if (gy < 0) {
    expr = `${strength(Math.abs(gy)).toLowerCase()} animated, expressive delivery`;
  } else {
    expr = `${strength(gy).toLowerCase()} controlled, steady delivery`;
  }

  const head = `Delivery sits ${vol}, with ${expr}.`;

  return joinSentences([head, ...deliverySliderBits(s)]);
}

function deliverySliderBits(s: Record<string, number>): string[] {
  const keys = ["pacing", "emphasis", "articulation", "rhythm"] as const;
  const sliderBits: string[] = [];
  for (const key of keys) {
    const v = s[key] ?? 0.5;
    if (nearCenter(v)) continue;
    const spec = VOICE_GRID_SPECS.delivery.sliders.find((sl) => sl.key === key);
    if (!spec) continue;
    const neg = v < 0.5;
    const mag = neg ? 0.5 - v : v - 0.5;
    const side = neg ? spec.left : spec.right;
    const dim = key.charAt(0).toUpperCase() + key.slice(1);
    sliderBits.push(
      `${strength(mag)} biased toward ${side.toLowerCase()} for ${dim}.`
    );
  }
  return sliderBits;
}

function personalityFromPadAndSliders(
  pad: { x: number; y: number },
  s: Record<string, number>
): string {
  const gx = pad.x - 0.5;
  const gy = pad.y - 0.5;

  let social: string;
  if (nearCenter(pad.x)) {
    social = "social register between casual ease and formal polish";
  } else if (gx < 0) {
    social = `${strength(Math.abs(gx)).toLowerCase()} casual, conversational ease`;
  } else {
    social = `${strength(gx).toLowerCase()} formal, composed polish`;
  }

  let affect: string;
  if (nearCenter(pad.y)) {
    affect = "warmth and seriousness held in balance";
  } else if (gy < 0) {
    affect = `${strength(Math.abs(gy)).toLowerCase()} warmth and approachability`;
  } else {
    affect = `${strength(gy).toLowerCase()} seriousness and gravitas`;
  }

  const head = `Personality leans toward ${social}, with ${affect}.`;

  return joinSentences([head, ...personalitySliderBits(s)]);
}

function personalitySliderBits(s: Record<string, number>): string[] {
  const keys = ["cheekiness", "charisma", "intensity"] as const;
  const sliderBits: string[] = [];
  for (const key of keys) {
    const v = s[key] ?? 0.5;
    if (nearCenter(v)) continue;
    const spec = VOICE_GRID_SPECS.personality.sliders.find((sl) => sl.key === key);
    if (!spec) continue;
    const neg = v < 0.5;
    const mag = neg ? 0.5 - v : v - 0.5;
    const side = neg ? spec.left : spec.right;
    const dim = key.charAt(0).toUpperCase() + key.slice(1);
    sliderBits.push(
      `${strength(mag)} biased toward ${side.toLowerCase()} for ${dim}.`
    );
  }
  return sliderBits;
}

/**
 * Human-readable prompt hint for the active lab panel, reflecting pad + sliders.
 */
export function getVoicePromptHint(
  panel: VoiceLabPanel,
  pad: { x: number; y: number },
  sliders: Record<string, number>
): string {
  if (padNeutral(pad) && slidersNeutral(sliders)) {
    return VOICE_PROMPT_DEFAULTS[panel];
  }
  if (padNeutral(pad) && !slidersNeutral(sliders)) {
    const base = VOICE_PROMPT_DEFAULTS[panel];
    const extra =
      panel === "tone"
        ? toneSliderBits(sliders)
        : panel === "delivery"
          ? deliverySliderBits(sliders)
          : personalitySliderBits(sliders);
    return joinSentences([base, ...extra]);
  }
  switch (panel) {
    case "tone":
      return toneFromPadAndSliders(pad, sliders);
    case "delivery":
      return deliveryFromPadAndSliders(pad, sliders);
    case "personality":
      return personalityFromPadAndSliders(pad, sliders);
  }
}
