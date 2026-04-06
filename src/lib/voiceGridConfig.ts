export type VoiceLabPanel = "tone" | "delivery" | "personality";

export const VOICE_LAB_SEGMENTS: { id: VoiceLabPanel; label: string }[] = [
  { id: "tone", label: "Tone" },
  { id: "delivery", label: "Delivery" },
  { id: "personality", label: "Personality" },
];

export type SliderSpec = {
  key: string;
  left: string;
  right: string;
};

export type GridSpec = {
  top: string;
  bottom: string;
  left: string;
  right: string;
};

export const VOICE_GRID_SPECS: Record<
  VoiceLabPanel,
  { grid: GridSpec; sliders: SliderSpec[] }
> = {
  tone: {
    grid: {
      top: "Sharp",
      bottom: "Deep",
      left: "Smooth",
      right: "Gritty",
    },
    sliders: [
      { key: "resonance", left: "Guttural", right: "Bright" },
      { key: "clarity", left: "Distanced", right: "Studio" },
      { key: "presence", left: "Wispy", right: "Solid" },
    ],
  },
  delivery: {
    grid: {
      top: "Robotic",
      bottom: "Animated",
      left: "Quiet",
      right: "Bold",
    },
    sliders: [
      { key: "pacing", left: "Slow / measured", right: "Fast / urgent" },
      { key: "emphasis", left: "Flowing", right: "Punchy" },
      { key: "articulation", left: "Relaxed", right: "Precise" },
      { key: "rhythm", left: "Steady", right: "Erratic" },
    ],
  },
  personality: {
    grid: {
      top: "Warm",
      bottom: "Serious",
      left: "Casual",
      right: "Formal",
    },
    sliders: [
      { key: "cheekiness", left: "Subdued", right: "Playful" },
      { key: "charisma", left: "Reserved", right: "Charming" },
      { key: "intensity", left: "Mellow", right: "High-strung" },
    ],
  },
};

/** Initial 0–1 state for pads and sliders per panel */
export function createInitialVoiceLabState(): {
  pads: Record<VoiceLabPanel, { x: number; y: number }>;
  sliders: Record<VoiceLabPanel, Record<string, number>>;
} {
  const panels: VoiceLabPanel[] = ["tone", "delivery", "personality"];
  const pads = {} as Record<VoiceLabPanel, { x: number; y: number }>;
  const sliders = {} as Record<VoiceLabPanel, Record<string, number>>;

  for (const p of panels) {
    pads[p] = { x: 0.5, y: 0.5 };
    const s: Record<string, number> = {};
    for (const spec of VOICE_GRID_SPECS[p].sliders) {
      s[spec.key] = 0.5;
    }
    sliders[p] = s;
  }

  return { pads, sliders };
}
