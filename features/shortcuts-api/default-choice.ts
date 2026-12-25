const LABEL = "Default";

/** First item of the category list a Shortcut shows, naming the category it stands for. */
export const defaultChoice = (name: string) => `${LABEL} (${name})`;

/** "Default" and "Default (Em)" both mean the default category from Settings. */
export const isDefaultChoice = (ref: string) => /^default(\s*\(.*\))?$/i.test(ref.trim());
