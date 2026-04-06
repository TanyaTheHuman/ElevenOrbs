/** First segment = tone grid; second = pitch & tone orb. */
export type VoiceExperienceId = "toneGrid" | "pitchOrb";

export const PATH_TONE_GRID = "/lab";
export const PATH_PITCH_ORB = "/studio";

export const VOICE_EXPERIENCE_SEGMENTS: {
  id: VoiceExperienceId;
  label: string;
}[] = [
  { id: "toneGrid", label: "Grid" },
  { id: "pitchOrb", label: "Orb" },
];

export function experienceIdFromPath(pathname: string): VoiceExperienceId {
  if (pathname === PATH_PITCH_ORB) return "pitchOrb";
  return "toneGrid";
}
