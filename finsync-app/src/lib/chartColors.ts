import { EXPENSE_CATEGORIES } from "@/lib/categories";

export type Theme = "light" | "dark";

// Fixed categorical order (validated palette) — color follows the entity
// (its position in EXPENSE_CATEGORIES), never its rank in a given chart.
// Dark values are lightened/brightened steps of the same hues so each
// category stays identifiable across both themes.
const CATEGORICAL_LIGHT = [
  "#2a78d6", // blue
  "#eb6834", // orange
  "#1baf7a", // aqua
  "#eda100", // yellow
  "#e87ba4", // magenta
  "#008300", // green
  "#4a3aa7", // violet
  "#e34948", // red
];

const CATEGORICAL_DARK = [
  "#3987e5", // blue
  "#f0825a", // orange
  "#22d492", // aqua
  "#ffb833", // yellow
  "#f295bb", // magenta
  "#2ecc71", // green
  "#7c6bd9", // violet
  "#ff6b6a", // red
];

function palette(theme: Theme) {
  return theme === "dark" ? CATEGORICAL_DARK : CATEGORICAL_LIGHT;
}

const categoryIndex = new Map<string, number>(
  EXPENSE_CATEGORIES.map((category, i) => [category, i])
);

export function colorForCategory(category: string, theme: Theme = "light") {
  const i = categoryIndex.get(category);
  return i === undefined ? "#898781" : palette(theme)[i];
}

const INVESTMENT_TYPES = [
  "STOCK",
  "ETF",
  "MUTUAL_FUND",
  "CRYPTO",
  "REAL_ESTATE",
  "OTHER",
] as const;

const investmentTypeIndex = new Map<string, number>(
  INVESTMENT_TYPES.map((type, i) => [type, i])
);

export function colorForInvestmentType(type: string, theme: Theme = "light") {
  const i = investmentTypeIndex.get(type);
  return i === undefined ? "#898781" : palette(theme)[i];
}

export function seriesColors(theme: Theme = "light") {
  const p = palette(theme);
  return { income: p[0], expense: p[1] };
}

const CHART_INK_LIGHT = {
  primary: "#0b0b0b",
  secondary: "#52514e",
  muted: "#898781",
  gridline: "#e1e0d9",
  surface: "#fcfcfb",
};

const CHART_INK_DARK = {
  primary: "#f5f5f4",
  secondary: "#b5b3ac",
  muted: "#9c9a93",
  gridline: "#2c2c2a",
  surface: "#111827",
};

export function chartInk(theme: Theme = "light") {
  return theme === "dark" ? CHART_INK_DARK : CHART_INK_LIGHT;
}
