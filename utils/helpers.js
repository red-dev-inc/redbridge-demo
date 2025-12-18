// Shared utility functions for the RedBridge application
import { CURRENCIES } from "./constants.js";

/**
 * Set the state of the continue button (disabled or enabled)
 * @param {boolean} isDisabled - Whether the button should be disabled
 */
export function setContinueButtonState(isDisabled) {
  const continueButton = document.getElementById("continueButton");
  if (continueButton) {
    continueButton.disabled = isDisabled;
    continueButton.style.opacity = isDisabled ? "40%" : "100%";
    continueButton.style.cursor = isDisabled ? "not-allowed" : "pointer";
  }
}

/**
 * Find a currency by its name
 * @param {string} name - The currency name to find
 * @returns {Object|undefined} The currency object or undefined if not found
 */
export function getCurrencyByName(name) {
  return Object.values(CURRENCIES).find(c => c.name === name);
}

/**
 * Find a currency by its symbol
 * @param {string} symbol - The currency symbol to find
 * @returns {Object|undefined} The currency object or undefined if not found
 */
export function getCurrencyBySymbol(symbol) {
  return Object.values(CURRENCIES).find(c => c.symbol === symbol);
}

/**
 * Safely get item from sessionStorage with error handling
 * @param {string} key - The storage key
 * @param {*} defaultValue - Default value if key doesn't exist or error occurs
 * @returns {*} The stored value or default
 */
export function safeSessionGet(key, defaultValue = null) {
  try {
    const value = sessionStorage.getItem(key);
    return value !== null ? value : defaultValue;
  } catch (e) {
    console.warn(`sessionStorage.getItem failed for key "${key}":`, e);
    return defaultValue;
  }
}

/**
 * Safely set item in sessionStorage with error handling
 * @param {string} key - The storage key
 * @param {*} value - The value to store
 * @returns {boolean} True if successful, false otherwise
 */
export function safeSessionSet(key, value) {
  try {
    sessionStorage.setItem(key, value);
    return true;
  } catch (e) {
    console.warn(`sessionStorage.setItem failed for key "${key}":`, e);
    return false;
  }
}

/**
 * Safely get item from localStorage with error handling
 * @param {string} key - The storage key
 * @param {*} defaultValue - Default value if key doesn't exist or error occurs
 * @returns {*} The stored value or default
 */
export function safeLocalGet(key, defaultValue = null) {
  try {
    const value = localStorage.getItem(key);
    return value !== null ? value : defaultValue;
  } catch (e) {
    console.warn(`localStorage.getItem failed for key "${key}":`, e);
    return defaultValue;
  }
}

/**
 * Safely set item in localStorage with error handling
 * @param {string} key - The storage key
 * @param {*} value - The value to store
 * @returns {boolean} True if successful, false otherwise
 */
export function safeLocalSet(key, value) {
  try {
    localStorage.setItem(key, value);
    return true;
  } catch (e) {
    console.warn(`localStorage.setItem failed for key "${key}":`, e);
    return false;
  }
}

/**
 * Get query parameter value from URL
 * @param {string} param - The parameter name
 * @returns {string|null} The parameter value or null
 */
export function getQueryParam(param) {
  const urlParams = new URLSearchParams(window.location.search);
  return urlParams.get(param);
}

/**
 * Validate if a string is a valid currency name
 * @param {string} name - The currency name to validate
 * @returns {boolean} True if valid currency name
 */
export function isValidCurrencyName(name) {
  return Object.values(CURRENCIES).some(c => c.name === name);
}

/**
 * Create a currency display element safely (avoiding XSS)
 * @param {Object} currency - The currency object
 * @param {string} theme - The current theme
 * @param {string} className - Additional CSS class for the container
 * @returns {HTMLElement} The created element
 */
export function createCurrencyElement(currency, theme, className = "") {
  const container = document.createElement('div');
  if (className) {
    container.className = className;
  }

  const img = document.createElement('img');
  img.src = `./img/${currency.getIcon(theme)}`;
  img.className = 'icon-coin-sm currency-icon-circle';

  const text = document.createTextNode(currency.name);

  container.appendChild(img);
  container.appendChild(document.createTextNode(' '));
  container.appendChild(text);

  return container;
}

/**
 * Validate amount input
 * @param {string} input - The input value
 * @param {number} maxAmount - Maximum allowed amount
 * @returns {{valid: boolean, value: number|null, error: string|null}}
 */
export function validateAmountInput(input, maxAmount) {
  const trimmed = input.trim();

  if (trimmed === '') {
    return { valid: false, value: null, error: 'Amount is required' };
  }

  if (!/^\d+\.?\d*$/.test(trimmed)) {
    return { valid: false, value: null, error: 'Invalid number format' };
  }

  const value = parseFloat(trimmed);

  if (!isFinite(value)) {
    return { valid: false, value: null, error: 'Invalid number' };
  }

  if (value < 0) {
    return { valid: false, value: null, error: 'Amount must be positive' };
  }

  if (value > maxAmount) {
    return { valid: false, value: null, error: `Amount exceeds maximum of ${maxAmount}` };
  }

  return { valid: true, value, error: null };
}
