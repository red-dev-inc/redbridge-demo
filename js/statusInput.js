import {
  DEFAULT_AMOUNT,
  CURRENCIES,
  BRIDGING_FEE,
} from "../utils/constants.js";

import {
  getCurrentTheme,
  getNextThemes,
  updateThemeTooltip,
  setTheme
} from './themeManager.js';

// Function to get query parameter value from the URL
function getQueryParam(param) {
  const urlParams = new URLSearchParams(window.location.search);
  return urlParams.get(param);
}

// Event listener for when the DOM content is fully loaded
document.addEventListener("DOMContentLoaded", function () {
  const sentAmount = getQueryParam("send");
  const receivedAmount = getQueryParam("receive");
  const currentTheme = getCurrentTheme();

  // Get currency names from URL parameters
  const fromCurrencyName = getQueryParam("fromCurrency");
  const toCurrencyName = getQueryParam("toCurrency");

  // Find currency objects from constants using names
  const sendCurrencyObj = Object.values(CURRENCIES).find(c => c.name === fromCurrencyName);
  const receiveCurrencyObj = Object.values(CURRENCIES).find(c => c.name === toCurrencyName);

  // Set FROM network dynamically
  if (sendCurrencyObj) {
    document.getElementById("fromNetwork").innerHTML = `
      <img src="./img/${sendCurrencyObj.getIcon(currentTheme)}" class="icon-coin-md" />
      <span>${sendCurrencyObj.name} Network</span>
    `;
  }

  // Set TO network dynamically
  if (receiveCurrencyObj) {
    document.getElementById("toNetwork").innerHTML = `
      <img src="./img/${receiveCurrencyObj.getIcon(currentTheme)}" class="icon-coin-md" />
      <span>${receiveCurrencyObj.name} Network</span>
    `;
  }

  document.getElementById("sentAmount").textContent = sentAmount;
  document.getElementById("receivedAmount").textContent = receivedAmount;
  document.getElementById(
    "receivedMessage"
  ).textContent = `You have successfully received ${receivedAmount}!`;
});
