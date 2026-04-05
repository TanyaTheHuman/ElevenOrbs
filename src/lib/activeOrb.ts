export type ActiveOrb = "texture" | "pitch" | "energy";

export const ORB_SEGMENTS: { id: ActiveOrb; label: string }[] = [
  { id: "texture", label: "Texture" },
  { id: "pitch", label: "Pitch & tone" },
  { id: "energy", label: "Energy" },
];
