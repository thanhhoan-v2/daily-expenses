export const ICON_KEYS = [
  "utensils", "soup", "pizza", "cake-slice", "coffee", "beer",
  "apple", "shopping-cart", "shopping-bag", "shirt", "scissors", "sparkles",
  "bus", "car", "bike", "fuel", "train-front", "plane",
  "square-parking", "house", "sofa", "wrench", "lightbulb", "droplet",
  "wifi", "smartphone", "laptop", "tv", "receipt", "credit-card",
  "piggy-bank", "hand-coins", "briefcase", "graduation-cap", "book-open", "package",
  "heart-pulse", "pill", "dumbbell", "film", "gamepad-2", "music",
  "gift", "heart", "users", "baby", "paw-print", "circle",
] as const;

export type IconKey = (typeof ICON_KEYS)[number];

export const DEFAULT_ICON: IconKey = "circle";

export const isIconKey = (v: unknown): v is IconKey =>
  typeof v === "string" && (ICON_KEYS as readonly string[]).includes(v);
