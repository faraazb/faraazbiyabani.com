// Icon names usable from content (e.g. skills in home.json).
// Kept free of component imports so content schemas can use it.
export const iconNames = [
  "sun",
  "moon",
  "hamburger",
  "javascript",
  "typescript",
  "database",
  "git",
  "react",
  "html",
  "css",
  "flask",
  "python",
  "graphql",
  "paperPlane",
] as const;

export type Name = (typeof iconNames)[number];
