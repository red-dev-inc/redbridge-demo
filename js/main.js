// Import constants
import {
  DEFAULT_AMOUNT,
  CURRENCIES,
  BRIDGING_FEE,
  THEMES
} from "../utils/constants.js";

import {
  getCurrentTheme,
  getNextThemes,
  updateThemeTooltip,
  setTheme
} from './themeManager.js';

// Wait for the DOM to be fully loaded before executing scripts
document.addEventListener("DOMContentLoaded", () => {
  setupEventListeners();
  const savedTheme = localStorage.getItem("theme") || "red";
  setTheme(savedTheme);
  const { next, preview } = getNextThemes(savedTheme);
  updateThemeTooltip(next)
  setTimeout(() => {
    updateInitialMaxBalance();
  }, 100);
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
    ?.addEventListener("click", redirectTobeforePage);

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

document.querySelector('#dsSwitchMode').addEventListener('click', () => {
  const current = getCurrentTheme() || 'red';
  const { next, preview } = getNextThemes(current);
  setTheme(next);
  updateThemeTooltip(preview);
});

document.querySelector('#mbSwitchMode').addEventListener('click', () => {
  const current = getCurrentTheme() || 'red';
  const { next, preview } = getNextThemes(current);
  setTheme(next);
  updateThemeTooltip(preview);
});

// Function to update the initial max balance for Zcash, Avalanche, and Ethereum
function updateInitialMaxBalance() {
  // Check if AvailableZcash is not already stored in sessionStorage
  if (!sessionStorage.getItem("AvailableZcash")) {
    // If not, set AvailableZcash to the current Zcash balance from CURRENCIES object
    sessionStorage.setItem("AvailableZcash", CURRENCIES.ZCASH.balance);
  }

  // Check if AvailableAvalanche is not already stored in sessionStorage
  if (!sessionStorage.getItem("AvailableAvalanche")) {
    // If not, set AvailableAvalanche to the current Avalanche balance from CURRENCIES object
    sessionStorage.setItem("AvailableAvalanche", CURRENCIES.AVALANCHE.balance);
  }

  // Check if AvailableEthereum is not already stored in sessionStorage
  if (!sessionStorage.getItem("AvailableEthereum")) {
    // If not, set AvailableEthereum to the current Ethereum balance from CURRENCIES object
    sessionStorage.setItem("AvailableEthereum", CURRENCIES.ETHEREUM.balance);
  }

  // Retrieve the available Zcash balance from sessionStorage
  const availableZcash = sessionStorage.getItem("AvailableZcash");

  // Update the displayed available balance in the UI with the retrieved value
  // If AvailableZcash is found, display it rounded to 4 decimal places; otherwise, use the current balance from CURRENCIES
  let availableBalanceAmount = document.getElementById("availableBalanceAmount");
  if(availableBalanceAmount)
    availableBalanceAmount.textContent = availableZcash
    ? parseFloat(availableZcash).toFixed(4)
    : CURRENCIES.ZCASH.balance.toFixed(4);

  const sendAmountInput = document.getElementById("sendAmount")?.value;
  if (availableZcash && parseFloat(availableZcash) === 0) {
    setContinueButtonState(true);
  } else if (
    availableZcash &&
    parseFloat(sendAmountInput) > parseFloat(availableZcash)
  ) {
    setContinueButtonState(true);
  } else {
    setContinueButtonState(false);
  }
}

// Function to set the state of the continue button (disabled or enabled)
function setContinueButtonState(isDisabled) {
  const continueButton = document.getElementById("continueButton");
  if(continueButton) {
  continueButton.disabled = isDisabled;
  continueButton.style.opacity = isDisabled ? "40%" : "100%";
  continueButton.style.cursor = isDisabled ? "not-allowed" : "pointer";
  }
}

// Function to update the send/receive amount based on the input type
function updateAmount(inputType) {
  // Get elements related to currency names and input fields
  const fromCurrencyName = document.querySelector("#fromCurrencyName");
  const toCurrencyName = document.querySelector("#toCurrencyName");
  const sendAmountInput = document.getElementById("sendAmount");
  const receiveAmountInput = document.getElementById("receiveAmount");
  const currencyName = document.getElementsByClassName("currency-name");

  // Retrieve available balances for Zcash, Avalanche, and Ethereum from sessionStorage
  const availableZcash = sessionStorage.getItem("AvailableZcash");
  const availableAvalanche = sessionStorage.getItem("AvailableAvalanche");
  const availableEthereum = sessionStorage.getItem("AvailableEthereum");

  // Determine which currency is involved based on the input type (send or receive)
  const currencySymbol =
    inputType === "send"
      ? fromCurrencyName.textContent
      : toCurrencyName.textContent;

  // Choose the correct input and output elements based on the input type (send or receive)
  const inputElement =
    inputType === "send" ? sendAmountInput : receiveAmountInput;
  const outputElement =
    inputType === "send" ? receiveAmountInput : sendAmountInput;

  // Get the input value and parse it to a float
  const inputValue = parseFloat(inputElement.value);

  // If the input is empty, reset the currency names and output field
  if (inputElement.value === "") {
    currencyName[0].style.color = "#c0c0c0";
    currencyName[1].style.color = "#c0c0c0";
    outputElement.value = "";
    setContinueButtonState(true)
    return;
  }

  // Change currency name colors to active state when input is not empty
  currencyName[0].style.color = "#6e6e6e";
  currencyName[1].style.color = "#6e6e6e";

  // If input value is a valid number, proceed with the calculation
  if (!isNaN(inputValue)) {
    // If the input is "send" and the value is negative, reset it to 0
    if (inputType === "send" && inputValue < 0) {
      inputElement.value = "0";
    }

    // Calculate the amount to be sent or received, considering the bridging fee
    const calculatedAmount =
      inputType === "send"
        ? (inputValue - BRIDGING_FEE).toFixed(4)
        : (inputValue + BRIDGING_FEE).toFixed(4);

    // If the calculated amount is greater than 0, update the output value
    if (calculatedAmount > 0) {
      outputElement.value = calculatedAmount;

      // Determine the maximum allowable amount for the transaction (Zcash, Avalanche, or Ethereum)
      let maxAmount;
      if (currencySymbol === CURRENCIES.ZCASH.symbol) {
        maxAmount = availableZcash ? availableZcash : CURRENCIES.ZCASH.balance;
      } else if (currencySymbol === CURRENCIES.AVALANCHE.symbol) {
        maxAmount = availableAvalanche ? availableAvalanche : CURRENCIES.AVALANCHE.balance;
      } else if (currencySymbol === CURRENCIES.ETHEREUM.symbol) {
        maxAmount = availableEthereum ? availableEthereum : CURRENCIES.ETHEREUM.balance;
      }

      // Check if the input value exceeds the available balance
      const isExceedingLimit = inputValue > maxAmount;

      // Enable or disable the continue button based on the limit check
      setContinueButtonState(isExceedingLimit);
    } else {
      // If the calculated amount is 0 or less, reset the output field and disable the continue button
      outputElement.value = "0";
      setContinueButtonState(true);
    }
  } else {
    // If input is not a valid number, reset the output field
    outputElement.value = "";
  }
}

// Function to block negative sign input
function blockNegative(event) {
  if (event.key === "-") {
    event.preventDefault();
  }
}

// Function to update the maximum balance in the send amount field
function updateMaxBalance() {
  const sendAmount = document.getElementById("sendAmount");
  const fromCurrencyName =
    document.querySelector("#fromCurrencyName")?.textContent;

  // Retrieve the available Zcash, Avalanche, and Ethereum balances from sessionStorage
  const availableZcash = sessionStorage.getItem("AvailableZcash");
  const availableAvalanche = sessionStorage.getItem("AvailableAvalanche");
  const availableEthereum = sessionStorage.getItem("AvailableEthereum");

  if (fromCurrencyName === CURRENCIES.ZCASH.symbol) {
    sendAmount.value = availableZcash
      ? parseFloat(availableZcash).toFixed(4)
      : CURRENCIES.ZCASH.balance.toFixed(4);
  } else if (fromCurrencyName === CURRENCIES.AVALANCHE.symbol) {
    sendAmount.value = availableAvalanche
      ? parseFloat(availableAvalanche).toFixed(4)
      : CURRENCIES.AVALANCHE.balance.toFixed(4);
  } else if (fromCurrencyName === CURRENCIES.ETHEREUM.symbol) {
    sendAmount.value = availableEthereum
      ? parseFloat(availableEthereum).toFixed(4)
      : CURRENCIES.ETHEREUM.balance.toFixed(4);
  }

  // Call the updateAmount function to update the corresponding output field
  updateAmount("send");
}

// Function to swap currencies in the UI and update related elements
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
    availableZcash: sessionStorage.getItem("AvailableZcash")
      ? sessionStorage.getItem("AvailableZcash")
      : CURRENCIES.ZCASH.balance,
    availableAvalanche: sessionStorage.getItem("AvailableAvalanche")
      ? sessionStorage.getItem("AvailableAvalanche")
      : CURRENCIES.AVALANCHE.balance,
    availableEthereum: sessionStorage.getItem("AvailableEthereum")
      ? sessionStorage.getItem("AvailableEthereum")
      : CURRENCIES.ETHEREUM.balance,
  };

  elements.sendAmountNode.value = DEFAULT_AMOUNT.toFixed(4);

  // Get current "from" and "to" currency names
  const currentFromName = elements.fromCurrencyGroup.textContent.trim();
  const currentToName = elements.toCurrencyGroup.textContent.trim();

  // Determine current "from" and "to" currency objects
  let currentFromCurrency, currentToCurrency;

  if (currentFromName === CURRENCIES.ZCASH.name) {
    currentFromCurrency = CURRENCIES.ZCASH;
  } else if (currentFromName === CURRENCIES.AVALANCHE.name) {
    currentFromCurrency = CURRENCIES.AVALANCHE;
  } else if (currentFromName === CURRENCIES.ETHEREUM.name) {
    currentFromCurrency = CURRENCIES.ETHEREUM;
  }

  if (currentToName === CURRENCIES.ZCASH.name) {
    currentToCurrency = CURRENCIES.ZCASH;
  } else if (currentToName === CURRENCIES.AVALANCHE.name) {
    currentToCurrency = CURRENCIES.AVALANCHE;
  } else if (currentToName === CURRENCIES.ETHEREUM.name) {
    currentToCurrency = CURRENCIES.ETHEREUM;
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
  elements.currencyName[0].style.color = "#6e6e6e";
  elements.currencyName[1].style.color = "#6e6e6e";

  // Update the available balance amount and text based on the new "from" currency
  if (fromCurrency.symbol === CURRENCIES.ZCASH.symbol) {
    elements.availableBalanceAmount.textContent = parseFloat(elements.availableZcash).toFixed(4);
  } else if (fromCurrency.symbol === CURRENCIES.AVALANCHE.symbol) {
    elements.availableBalanceAmount.textContent = parseFloat(elements.availableAvalanche).toFixed(4);
  } else if (fromCurrency.symbol === CURRENCIES.ETHEREUM.symbol) {
    elements.availableBalanceAmount.textContent = parseFloat(elements.availableEthereum).toFixed(4);
  }

  elements.availableBalanceText.textContent = fromCurrency.symbol;

  if (parseFloat(elements.availableBalanceAmount.textContent) === 0) {
    setContinueButtonState(true);
  } else if (
    parseFloat(elements.sendAmountNode.value) >
    parseFloat(elements.availableBalanceAmount.textContent)
  ) {
    setContinueButtonState(true);
  } else {
    setContinueButtonState(false);
  }

  // Set the receive amount based on the default amount and the bridging fee
  elements.receiveAmountNode.value = (DEFAULT_AMOUNT - BRIDGING_FEE).toFixed(4);
}

function showHelpPopup() {
  document.getElementById("helpPopupOverlay").style.display = "flex";
}

function hideHelpPopup() {
  document.getElementById("helpPopupOverlay").style.display = "none";
}

let progressInterval;
let progress = 10;

function showPopup() {
  document.getElementById("popupOverlay").style.display = "flex";
  document.querySelector(".main-container").classList.add("blur-background");
  startProgress();
}

function hidePopup() {
  document.getElementById("popupOverlay").style.display = "none";
  document.querySelector(".main-container").classList.remove("blur-background");
  stopProgress();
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

function startProgress() {
  progress = 10;
  const totalTime = 12000;
  const steps = 90; // 100 - 10
  const intervalTime = totalTime / steps;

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
  }, totalTime + 1000);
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

// Function to redirect to the previous page
function redirectTobeforePage() {
  window.location.href = "index.html";
}

// Function to redirect to the home page
function redirectToHome() {
  window.location.href = "index.html";
}