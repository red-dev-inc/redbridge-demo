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
  let urlParams = new URLSearchParams(window.location.search);
  return urlParams.get(param);
}

// Event listener for when the DOM content is fully loaded
document.addEventListener("DOMContentLoaded", function () {
  document.getElementById("sendingAmount").textContent = getQueryParam("send");
  document.getElementById("receivingAmount").textContent =
    getQueryParam("receive");

  const currentTheme = getCurrentTheme();

  const sendCurrency = getQueryParam("send").split(" ")[1];
  const receiveCurrency = getQueryParam("receive").split(" ")[1];

  // Set FROM network based on sending currency
  if (sendCurrency === CURRENCIES.ZCASH.symbol) {
    document.getElementById("fromNetwork").innerHTML = `
      <img src="./img/${CURRENCIES.ZCASH.getIcon(currentTheme)}" class="icon-coin-md" />
      <span>Zcash Network</span>
    `;
  } else if (sendCurrency === CURRENCIES.AVALANCHE.symbol) {
    document.getElementById("fromNetwork").innerHTML = `
      <img src="./img/${CURRENCIES.AVALANCHE.getIcon(currentTheme)}" class="icon-coin-md" />
      <span>Avalanche Network</span>
    `;
  } else if (sendCurrency === CURRENCIES.ETHEREUM.symbol) {
    document.getElementById("fromNetwork").innerHTML = `
      <img src="./img/${CURRENCIES.ETHEREUM.getIcon(currentTheme)}" class="icon-coin-md" />
      <span>Ethereum Network</span>
    `;
  }

  // Set TO network based on receiving currency
  if (receiveCurrency === CURRENCIES.ZCASH.symbol) {
    document.getElementById("toNetwork").innerHTML = `
      <img src="./img/${CURRENCIES.ZCASH.getIcon(currentTheme)}" class="icon-coin-md" />
      <span>Zcash Network</span>
    `;
  } else if (receiveCurrency === CURRENCIES.AVALANCHE.symbol) {
    document.getElementById("toNetwork").innerHTML = `
      <img src="./img/${CURRENCIES.AVALANCHE.getIcon(currentTheme)}" class="icon-coin-md" />
      <span>Avalanche Network</span>
    `;
  } else if (receiveCurrency === CURRENCIES.ETHEREUM.symbol) {
    document.getElementById("toNetwork").innerHTML = `
      <img src="./img/${CURRENCIES.ETHEREUM.getIcon(currentTheme)}" class="icon-coin-md" />
      <span>Ethereum Network</span>
    `;
  }
});
