export const ICON_KEYS = [
  "utensils", "coffee", "shopping-cart", "shopping-bag", "bus",
  "car", "fuel", "house", "receipt", "heart-pulse",
  "shirt", "film", "gift", "plane", "graduation-cap",
  "dumbbell", "smartphone", "paw-print", "baby", "circle",
] as const;

export type IconKey = (typeof ICON_KEYS)[number];

export const DEFAULT_ICON: IconKey = "circle";

export const isIconKey = (v: unknown): v is IconKey =>
  typeof v === "string" && (ICON_KEYS as readonly string[]).includes(v);
