// constants.js - Centralized constants for reusability

export const DEFAULT_AMOUNT = 10.0;

export const CURRENCIES = {
  ZCASH: {
    name: "Zcash",
    symbol: "ZEC",
    getIcon: (theme) =>
      ({
        red: "zcash.svg",
        dark: "zcash.svg",
        light: "zcash.svg",
        zebra: "zcash.svg",
      }[theme] || "zcash.svg"),
    balance: 1000.0,
  },
  AVALANCHE: {
    name: "Avalanche",
    symbol: "ZEC.rbr",
    getIcon: (theme) =>
        ({
          red: "avax.svg",
          dark: "avax.svg",
          light: "avax.svg",
          zebra: "avax_white.svg",
        }[theme] || "avax.svg"),
    balance: 700.0,
  },
  ETHEREUM: {
    name: "Ethereum",
    symbol: "ZEC.rbr",
    getIcon: (theme) =>
      ({
        red: "ethereum.svg",
        dark: "ethereum.svg",
        light: "ethereum_black.svg",
        zebra: "ethereum.svg",
      }[theme] || "ethereum.svg"),
    balance: 700.0,
  },
};

export const BRIDGING_FEE = 0.01;

export const THEMES = ["red", "dark", "light", "zebra"];

// Display and validation constants
export const DECIMAL_PLACES = 4;

// Input validation
export const INPUT_VALIDATION = {
  MIN_AMOUNT: 0,
  MAX_AMOUNT: 1000000,
  MAX_DECIMALS: 4,
  AMOUNT_REGEX: /^\d+\.?\d*$/
};

// Progress bar constants
export const PROGRESS_CONFIG = {
  TOTAL_TIME_MS: 12000,
  STEPS: 90,
  FALLBACK_BUFFER_MS: 1000,
  INITIAL_PROGRESS: 10
};

// UI Color constants
export const UI_COLORS = {
  CURRENCY_INACTIVE: "#c0c0c0",
  CURRENCY_ACTIVE: "#6e6e6e"
};
