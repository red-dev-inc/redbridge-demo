// Import constants
import {
  DEFAULT_AMOUNT,
  CURRENCIES,
  BRIDGING_FEE,
  THEMES,
  DECIMAL_PLACES,
  PROGRESS_CONFIG,
  UI_COLORS,
  INPUT_VALIDATION
} from "../utils/constants.js";

import {
  getCurrentTheme,
  getNextThemes,
  updateThemeTooltip,
  setTheme
} from './themeManager.js';

import {
  setContinueButtonState,
  getCurrencyByName,
  safeSessionGet,
  safeSessionSet,
  safeLocalGet,
  validateAmountInput
} from '../utils/helpers.js';

// Global error handler
window.addEventListener('error', (event) => {
  console.error('Application error:', event.error);
  // In production, you might want to show a user-friendly error message
});

window.addEventListener('unhandledrejection', (event) => {
  console.error('Unhandled promise rejection:', event.reason);
});

// Wait for the DOM to be fully loaded before executing scripts
document.addEventListener("DOMContentLoaded", () => {
  setupEventListeners();
  setupThemeListeners();
  const savedTheme = safeLocalGet("theme", "red");
  setTheme(savedTheme);
  const { next, preview } = getNextThemes(savedTheme);
  updateThemeTooltip(next);
  // Call directly without setTimeout to avoid race condition
  updateInitialMaxBalance();
});

// Function to attach event listeners to various UI elements
function setupEventListeners() {
  // Help buttons - Show help popup when clicked
  document
    .getElementById("mbHelpButton")
    ?.addEventListener("click", showHelpPopup);
  document
    .getElementById("dsHelpButton")
    ?.addEventListener("click", showHelpPopup);

  // Help popup close button - Hide help popup when clicked
  document
    .getElementById("helpPopupCloseButton")
    ?.addEventListener("click", hideHelpPopup);

  // Continue button - Redirect to transaction page when clicked
  document
    .getElementById("continueButton")
    ?.addEventListener("click", redirectToTransaction);

  // Swap currency buttons - Swap selected currencies when clicked
  document
    .getElementById("dsSwapButton")
    ?.addEventListener("click", swapCurrencies);
  document
    .getElementById("mbSwapButton")
    ?.addEventListener("click", swapCurrencies);

  // Max balance button - Set the maximum available balance when clicked
  document
    .getElementById("maxButton")
    ?.addEventListener("click", updateMaxBalance);

  // Progress popup button - Show progress popup when clicked
  document
    .getElementById("progressPopupButton")
    ?.addEventListener("click", showPopup);

  // Progress popup close button - Hide progress popup when clicked
  document
    .getElementById("progressPopupCloseButton")
    ?.addEventListener("click", hidePopup);

  // Cancel button - Redirect user to the previous page when clicked
  document
    .getElementById("cancelButton")
    ?.addEventListener("click", redirectToBeforePage);

  // Bridge again button - Redirect user to the home page when clicked
  document
    .getElementById("bridgeAgainButton")
    ?.addEventListener("click", redirectToHome);

  // Get input fields for sending and receiving amounts
  const sendAmount = document.getElementById("sendAmount");
  const receiveAmount = document.getElementById("receiveAmount");

  sendAmount?.addEventListener("input", () => updateAmount("send"));
  sendAmount?.addEventListener("keydown", blockNegative);
  receiveAmount?.addEventListener("input", () => updateAmount("receive"));
  receiveAmount?.addEventListener("keydown", blockNegative);
}

/**
 * Setup theme switching event listeners
 */
function setupThemeListeners() {
  document.querySelector('#dsSwitchMode')?.addEventListener('click', () => {
    const current = getCurrentTheme() || 'red';
    const { next, preview } = getNextThemes(current);
    setTheme(next);
    updateThemeTooltip(preview);
  });

  document.querySelector('#mbSwitchMode')?.addEventListener('click', () => {
    const current = getCurrentTheme() || 'red';
    const { next, preview } = getNextThemes(current);
    setTheme(next);
    updateThemeTooltip(preview);
  });
}

/**
 * Initialize balance values in sessionStorage and update UI
 */
function updateInitialMaxBalance() {
  // Initialize balances in sessionStorage if not already set
  if (!safeSessionGet("AvailableZcash")) {
    safeSessionSet("AvailableZcash", CURRENCIES.ZCASH.balance);
  }

  if (!safeSessionGet("AvailableAvalanche")) {
    safeSessionSet("AvailableAvalanche", CURRENCIES.AVALANCHE.balance);
  }

  if (!safeSessionGet("AvailableEthereum")) {
    safeSessionSet("AvailableEthereum", CURRENCIES.ETHEREUM.balance);
  }

  // Retrieve the available Zcash balance
  const availableZcash = safeSessionGet("AvailableZcash", CURRENCIES.ZCASH.balance);

  // Update the displayed available balance in the UI
  const availableBalanceAmount = document.getElementById("availableBalanceAmount");
  if (availableBalanceAmount) {
    availableBalanceAmount.textContent = parseFloat(availableZcash).toFixed(DECIMAL_PLACES);
  }

  // Update continue button state based on balance
  const sendAmountInput = document.getElementById("sendAmount")?.value;
  if (parseFloat(availableZcash) === 0) {
    setContinueButtonState(true);
  } else if (sendAmountInput && parseFloat(sendAmountInput) > parseFloat(availableZcash)) {
    setContinueButtonState(true);
  } else {
    setContinueButtonState(false);
  }
}

/**
 * Update the send/receive amount based on the input type
 * @param {string} inputType - Either "send" or "receive"
 */
function updateAmount(inputType) {
  // Get elements related to currency names and input fields
  const fromCurrencyName = document.querySelector("#fromCurrencyName");
  const toCurrencyName = document.querySelector("#toCurrencyName");
  const sendAmountInput = document.getElementById("sendAmount");
  const receiveAmountInput = document.getElementById("receiveAmount");
  const currencyName = document.getElementsByClassName("currency-name");

  // Retrieve available balances using safe storage access
  const availableZcash = safeSessionGet("AvailableZcash", CURRENCIES.ZCASH.balance);
  const availableAvalanche = safeSessionGet("AvailableAvalanche", CURRENCIES.AVALANCHE.balance);
  const availableEthereum = safeSessionGet("AvailableEthereum", CURRENCIES.ETHEREUM.balance);

  // Determine which currency is involved based on the input type
  const currencySymbol =
    inputType === "send"
      ? fromCurrencyName.textContent
      : toCurrencyName.textContent;

  // Choose the correct input and output elements based on the input type
  const inputElement =
    inputType === "send" ? sendAmountInput : receiveAmountInput;
  const outputElement =
    inputType === "send" ? receiveAmountInput : sendAmountInput;

  // Get the input value
  const inputValueStr = inputElement.value.trim();

  // If the input is empty, reset the currency names and output field
  if (inputValueStr === "") {
    currencyName[0].style.color = UI_COLORS.CURRENCY_INACTIVE;
    currencyName[1].style.color = UI_COLORS.CURRENCY_INACTIVE;
    outputElement.value = "";
    setContinueButtonState(true);
    return;
  }

  // Validate input format
  if (!INPUT_VALIDATION.AMOUNT_REGEX.test(inputValueStr)) {
    outputElement.value = "";
    setContinueButtonState(true);
    return;
  }

  const inputValue = parseFloat(inputValueStr);

  // Additional validation
  if (!isFinite(inputValue) || inputValue < 0) {
    outputElement.value = "";
    setContinueButtonState(true);
    return;
  }

  // Change currency name colors to active state when input is valid
  currencyName[0].style.color = UI_COLORS.CURRENCY_ACTIVE;
  currencyName[1].style.color = UI_COLORS.CURRENCY_ACTIVE;

  // Calculate the amount to be sent or received, considering the bridging fee
  const calculatedAmount =
    inputType === "send"
      ? (inputValue - BRIDGING_FEE)
      : (inputValue + BRIDGING_FEE);

  // If the calculated amount is greater than 0, update the output value
  if (calculatedAmount > 0) {
    outputElement.value = calculatedAmount.toFixed(DECIMAL_PLACES);

    // Determine the maximum allowable amount using a map
    const balanceMap = {
      [CURRENCIES.ZCASH.symbol]: availableZcash,
      [CURRENCIES.AVALANCHE.symbol]: availableAvalanche,
      [CURRENCIES.ETHEREUM.symbol]: availableEthereum
    };

    const maxAmount = parseFloat(balanceMap[currencySymbol] || 0);

    // Check if the input value exceeds the available balance
    const isExceedingLimit = inputValue > maxAmount;

    // Enable or disable the continue button based on the limit check
    setContinueButtonState(isExceedingLimit);
  } else {
    // If the calculated amount is 0 or less, reset the output field and disable the continue button
    outputElement.value = "0";
    setContinueButtonState(true);
  }
}

/**
 * Block negative sign input in number fields
 * @param {KeyboardEvent} event - The keyboard event
 */
function blockNegative(event) {
  if (event.key === "-") {
    event.preventDefault();
  }
}

/**
 * Update the maximum balance in the send amount field
 */
function updateMaxBalance() {
  const sendAmount = document.getElementById("sendAmount");
  const fromCurrencyName =
    document.querySelector("#fromCurrencyName")?.textContent;

  // Retrieve balances using safe storage access
  const balanceMap = {
    [CURRENCIES.ZCASH.symbol]: safeSessionGet("AvailableZcash", CURRENCIES.ZCASH.balance),
    [CURRENCIES.AVALANCHE.symbol]: safeSessionGet("AvailableAvalanche", CURRENCIES.AVALANCHE.balance),
    [CURRENCIES.ETHEREUM.symbol]: safeSessionGet("AvailableEthereum", CURRENCIES.ETHEREUM.balance)
  };

  const balance = balanceMap[fromCurrencyName];
  if (balance && sendAmount) {
    sendAmount.value = parseFloat(balance).toFixed(DECIMAL_PLACES);
  }

  // Call the updateAmount function to update the corresponding output field
  updateAmount("send");
}

/**
 * Swap currencies in the UI and update related elements
 */
function swapCurrencies() {
  // Create an object to store references to DOM elements and balances
  const elements = {
    fromCurrencyGroup: document.querySelector("#fromCurrencyGroup"),
    toCurrencyGroup: document.querySelector("#toCurrencyGroup"),
    fromAmountIcon: document.querySelector("#fromAmountIcon"),
    fromCurrencyName: document.querySelector("#fromCurrencyName"),
    toAmountIcon: document.querySelector("#toAmountIcon"),
    toCurrencyName: document.querySelector("#toCurrencyName"),
    availableBalanceAmount: document.querySelector("#availableBalanceAmount"),
    availableBalanceText: document.querySelector("#availableBalanceText"),
    receiveAmountNode: document.getElementById("receiveAmount"),
    sendAmountNode: document.getElementById("sendAmount"),
    currencyName: document.getElementsByClassName("currency-name"),
    availableZcash: safeSessionGet("AvailableZcash", CURRENCIES.ZCASH.balance),
    availableAvalanche: safeSessionGet("AvailableAvalanche", CURRENCIES.AVALANCHE.balance),
    availableEthereum: safeSessionGet("AvailableEthereum", CURRENCIES.ETHEREUM.balance),
  };

  elements.sendAmountNode.value = DEFAULT_AMOUNT.toFixed(DECIMAL_PLACES);

  // Get current "from" and "to" currency names
  const currentFromName = elements.fromCurrencyGroup.textContent.trim();
  const currentToName = elements.toCurrencyGroup.textContent.trim();

  // Use helper function to get currency objects
  const currentFromCurrency = getCurrencyByName(currentFromName);
  const currentToCurrency = getCurrencyByName(currentToName);

  // Safety check: ensure both currencies are valid
  if (!currentFromCurrency || !currentToCurrency) {
    console.error('Invalid currency detected during swap:', { currentFromName, currentToName });
    return;
  }

  const currentTheme = getCurrentTheme();

  // Swap the currencies: what was "To" becomes "From" and vice versa
  const fromCurrency = currentToCurrency;
  const toCurrency = currentFromCurrency;

  // Update the "from" currency group with the swapped currency
  elements.fromCurrencyGroup.innerHTML = `
    <img src="./img/${fromCurrency.getIcon(currentTheme)}" class="icon-coin-sm currency-icon-circle" />
    ${fromCurrency.name}
  `;
  elements.fromAmountIcon.src = `./img/${fromCurrency.getIcon(currentTheme)}`;

  // Update the "to" currency group with the swapped currency
  elements.toCurrencyGroup.innerHTML = `
    <img src="./img/${toCurrency.getIcon(currentTheme)}" class="icon-coin-sm currency-icon-circle" />
    ${toCurrency.name}
  `;
  elements.toAmountIcon.src = `./img/${toCurrency.getIcon(currentTheme)}`;

  // Update the "from" and "to" currency symbols
  elements.fromCurrencyName.textContent = fromCurrency.symbol;
  elements.toCurrencyName.textContent = toCurrency.symbol;

  // Change currency name colors to active state when input is not empty
  elements.currencyName[0].style.color = UI_COLORS.CURRENCY_ACTIVE;
  elements.currencyName[1].style.color = UI_COLORS.CURRENCY_ACTIVE;

  // Update the available balance amount using a map
  const balanceMap = {
    [CURRENCIES.ZCASH.symbol]: elements.availableZcash,
    [CURRENCIES.AVALANCHE.symbol]: elements.availableAvalanche,
    [CURRENCIES.ETHEREUM.symbol]: elements.availableEthereum
  };

  const currentBalance = balanceMap[fromCurrency.symbol];
  if (currentBalance !== undefined) {
    elements.availableBalanceAmount.textContent = parseFloat(currentBalance).toFixed(DECIMAL_PLACES);
  }

  elements.availableBalanceText.textContent = fromCurrency.symbol;

  const balanceValue = parseFloat(elements.availableBalanceAmount.textContent);
  const sendValue = parseFloat(elements.sendAmountNode.value);

  if (balanceValue === 0 || sendValue > balanceValue) {
    setContinueButtonState(true);
  } else {
    setContinueButtonState(false);
  }

  // Set the receive amount based on the default amount and the bridging fee
  elements.receiveAmountNode.value = (DEFAULT_AMOUNT - BRIDGING_FEE).toFixed(DECIMAL_PLACES);
}

function showHelpPopup() {
  document.getElementById("helpPopupOverlay").style.display = "flex";
}

function hideHelpPopup() {
  document.getElementById("helpPopupOverlay").style.display = "none";
}

let progressInterval;
let progress = PROGRESS_CONFIG.INITIAL_PROGRESS;

/**
 * Show the progress popup
 */
function showPopup() {
  document.getElementById("popupOverlay").style.display = "flex";
  document.querySelector(".main-container")?.classList.add("blur-background");
  startProgress();
}

/**
 * Hide the progress popup and reset state
 */
function hidePopup() {
  document.getElementById("popupOverlay").style.display = "none";
  document.querySelector(".main-container")?.classList.remove("blur-background");
  stopProgress();
  // Reset progress state when hiding
  clearInterval(progressInterval);
  progress = PROGRESS_CONFIG.INITIAL_PROGRESS;
}

function updateProgressElements(progress, opacity) {
  document.getElementById("progressText").textContent = `${progress}%`;
  document.getElementById("progressBarFill").style.width = `${progress}%`;
  document.getElementById("logo_loading").style.opacity = opacity;

  document.querySelector("#progressPopupCloseButton").style.visibility =
    progress >= 30 ? "hidden" : "visible";
  document.querySelector("#progressPopupCloseButton").style.pointerEvents =
    progress >= 30 ? "none" : "auto";

  document.getElementById("popupDescription").textContent =
    progress < 50
      ? "You will be asked to approve the bridge transaction using MetaMask or Core, and then bridging will begin."
      : "The actual bridging time will be ~30 minutes for version 1.0 and much faster in future versions.";
}

/**
 * Start the progress animation
 */
function startProgress() {
  progress = PROGRESS_CONFIG.INITIAL_PROGRESS;
  const intervalTime = PROGRESS_CONFIG.TOTAL_TIME_MS / PROGRESS_CONFIG.STEPS;

  progressInterval = setInterval(() => {
    if (progress >= 100) {
      completeProgress();
      return;
    }

    progress++;
    updateProgressElements(progress, progress / 100);
  }, intervalTime);

  // Fallback timeout to prevent hanging
  setTimeout(() => {
    if (progress < 100) {
      completeProgress();
    }
  }, PROGRESS_CONFIG.TOTAL_TIME_MS + PROGRESS_CONFIG.FALLBACK_BUFFER_MS);
}

function completeProgress() {
  clearInterval(progressInterval);
  progress = 100;
  updateProgressElements(progress, 1);
  stopProgress();
  redirectToNextPage();
}

function stopProgress() {
  clearInterval(progressInterval);
  document.getElementById("progressText").textContent = "100%";
  document.getElementById("progressBarFill").style.width = "100%";
}


// Function to redirect to the transaction page (without deducting balance yet)
function redirectToTransaction() {
  // Retrieve the sending and receiving currency names from the DOM
  const sendingCurrencySymbol =
    document.getElementById("fromCurrencyName")?.textContent;
  const sendAmount = document.getElementById("sendAmount")?.value;

  const receivingCurrencySymbol =
    document.getElementById("toCurrencyName")?.textContent;
  const receiveAmount = document.getElementById("receiveAmount")?.value;

  // Check if both send and receive amounts are provided; if not, show an alert
  if (!sendAmount || !receiveAmount)
    return alert("Please enter a valid amount.");

  // Find the actual currency objects by name from the DOM
  const sendingCurrencyName = document.querySelector("#fromCurrencyGroup").textContent.trim();
  const receivingCurrencyName = document.querySelector("#toCurrencyGroup").textContent.trim();

  // Redirect to the transaction page, passing amounts with currency names for identification
  // Balance will be deducted only after user confirms by clicking "Bridge Now"
  window.location.href = `transaction.html?send=${encodeURIComponent(
    sendAmount
  )} ${encodeURIComponent(sendingCurrencySymbol)}&receive=${encodeURIComponent(
    receiveAmount
  )} ${encodeURIComponent(receivingCurrencySymbol)}&fromCurrency=${encodeURIComponent(sendingCurrencyName)}&toCurrency=${encodeURIComponent(receivingCurrencyName)}`;
}

// Function to redirect to the next page and update balances after transaction confirmation
function redirectToNextPage() {
  const sendAmount = document.getElementById("sendingAmount").textContent;
  const receiveAmount = `${
    document.getElementById("receivingAmount").textContent
  }`;

  // Get currency names from URL parameters
  const urlParams = new URLSearchParams(window.location.search);
  const fromCurrency = urlParams.get("fromCurrency");
  const toCurrency = urlParams.get("toCurrency");

  // Now update the balances since the transaction is confirmed
  const sendAmountValue = parseFloat(sendAmount.split(" ")[0]);
  const receiveAmountValue = parseFloat(receiveAmount.split(" ")[0]);

  // Retrieve the previous available balance for Zcash, Avalanche, and Ethereum from sessionStorage (or use default balance)
  const prevAvailableZcash = sessionStorage.getItem("AvailableZcash")
    ? sessionStorage.getItem("AvailableZcash")
    : CURRENCIES.ZCASH.balance;
  const prevAvailableAvalanche = sessionStorage.getItem("AvailableAvalanche")
    ? sessionStorage.getItem("AvailableAvalanche")
    : CURRENCIES.AVALANCHE.balance;
  const prevAvailableEthereum = sessionStorage.getItem("AvailableEthereum")
    ? sessionStorage.getItem("AvailableEthereum")
    : CURRENCIES.ETHEREUM.balance;

  // Update sending currency balance (deduct)
  if (fromCurrency === CURRENCIES.ZCASH.name) {
    sessionStorage.setItem(
      "AvailableZcash",
      parseFloat(prevAvailableZcash) - sendAmountValue
    );
  } else if (fromCurrency === CURRENCIES.AVALANCHE.name) {
    sessionStorage.setItem(
      "AvailableAvalanche",
      parseFloat(prevAvailableAvalanche) - sendAmountValue
    );
  } else if (fromCurrency === CURRENCIES.ETHEREUM.name) {
    sessionStorage.setItem(
      "AvailableEthereum",
      parseFloat(prevAvailableEthereum) - sendAmountValue
    );
  }

  // Update receiving currency balance (add)
  if (toCurrency === CURRENCIES.ZCASH.name) {
    sessionStorage.setItem(
      "AvailableZcash",
      parseFloat(prevAvailableZcash) + receiveAmountValue
    );
  } else if (toCurrency === CURRENCIES.AVALANCHE.name) {
    sessionStorage.setItem(
      "AvailableAvalanche",
      parseFloat(prevAvailableAvalanche) + receiveAmountValue
    );
  } else if (toCurrency === CURRENCIES.ETHEREUM.name) {
    sessionStorage.setItem(
      "AvailableEthereum",
      parseFloat(prevAvailableEthereum) + receiveAmountValue
    );
  }

  const url = `transaction-status.html?send=${encodeURIComponent(
    sendAmount
  )}&receive=${encodeURIComponent(receiveAmount)}&fromCurrency=${encodeURIComponent(fromCurrency)}&toCurrency=${encodeURIComponent(toCurrency)}`;
  window.location.href = url;
}

/**
 * Redirect to the previous page
 */
function redirectToBeforePage() {
  window.location.href = "index.html";
}

// Function to redirect to the home page
function redirectToHome() {
  window.location.href = "index.html";
}