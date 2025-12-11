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
  const sendingNetwork = sentAmount?.split(" ")[1];
  const receivingNetwork = receivedAmount?.split(" ")[1];
  const currentTheme = getCurrentTheme();

  // Set FROM network based on sending currency
  if (sendingNetwork === CURRENCIES.ZCASH.symbol) {
    document.getElementById("fromNetwork").innerHTML = `
      <img src="./img/${CURRENCIES.ZCASH.getIcon(currentTheme)}" class="icon-coin-md" />
      <span>Zcash Network</span>
    `;
  } else if (sendingNetwork === CURRENCIES.AVALANCHE.symbol) {
    document.getElementById("fromNetwork").innerHTML = `
      <img src="./img/${CURRENCIES.AVALANCHE.getIcon(currentTheme)}" class="icon-coin-md" />
      <span>Avalanche Network</span>
    `;
  } else if (sendingNetwork === CURRENCIES.ETHEREUM.symbol) {
    document.getElementById("fromNetwork").innerHTML = `
      <img src="./img/${CURRENCIES.ETHEREUM.getIcon(currentTheme)}" class="icon-coin-md" />
      <span>Ethereum Network</span>
    `;
  }

  // Set TO network based on receiving currency
  if (receivingNetwork === CURRENCIES.ZCASH.symbol) {
    document.getElementById("toNetwork").innerHTML = `
      <img src="./img/${CURRENCIES.ZCASH.getIcon(currentTheme)}" class="icon-coin-md" />
      <span>Zcash Network</span>
    `;
  } else if (receivingNetwork === CURRENCIES.AVALANCHE.symbol) {
    document.getElementById("toNetwork").innerHTML = `
      <img src="./img/${CURRENCIES.AVALANCHE.getIcon(currentTheme)}" class="icon-coin-md" />
      <span>Avalanche Network</span>
    `;
  } else if (receivingNetwork === CURRENCIES.ETHEREUM.symbol) {
    document.getElementById("toNetwork").innerHTML = `
      <img src="./img/${CURRENCIES.ETHEREUM.getIcon(currentTheme)}" class="icon-coin-md" />
      <span>Ethereum Network</span>
    `;
  }

  document.getElementById("sentAmount").textContent = sentAmount;
  document.getElementById("receivedAmount").textContent = receivedAmount;
  document.getElementById(
    "receivedMessage"
  ).textContent = `You have successfully received ${receivedAmount}!`;
});
