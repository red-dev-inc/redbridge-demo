// Import constants
import {
  DEFAULT_AMOUNT,
  CURRENCIES,
  BRIDGING_FEE,
} from "../utils/constants.js";

let currentTheme = localStorage.getItem("theme") || "red";

// Initialize dropdown options dynamically from CURRENCIES constant
function initializeDropdownOptions() {
  const fromOptions = document.getElementById("fromOptions");
  const toOptions = document.getElementById("toOptions");

  // Generate options from CURRENCIES object
  Object.values(CURRENCIES).forEach(currency => {
    const optionHTML = `
      <div class="custom-option" data-value="${currency.name.toLowerCase()}" data-img="./img/${currency.getIcon(currentTheme)}">
        <img src="./img/${currency.getIcon(currentTheme)}" class="icon-coin-sm currency-icon-circle ${currency.name.toLowerCase() === 'avalanche' ? 'avax-currency' : ''}" />
        ${currency.name}
      </div>
    `;

    fromOptions.innerHTML += optionHTML;
    toOptions.innerHTML += optionHTML;
  });
}

// Initialize options when DOM is ready
document.addEventListener('DOMContentLoaded', initializeDropdownOptions);

// Function to set the state of the continue button (disabled or enabled)
function setContinueButtonState(isDisabled) {
  const continueButton = document.getElementById("continueButton");
  continueButton.disabled = isDisabled;
  continueButton.style.opacity = isDisabled ? "40%" : "100%";
  continueButton.style.cursor = isDisabled ? "not-allowed" : "pointer";
}

// Update the dropdown
document.querySelectorAll(".custom-select").forEach((select) => {
  const trigger = select.querySelector(".custom-select-trigger");
  const fromOptions = select.querySelectorAll("#fromOptions");
  const toOptions = select.querySelectorAll("#toOptions");
  const nodeOptions = select.querySelectorAll("#nodeOptions");

  const elements = {
    fromCurrencyGroup: document.querySelector("#fromCurrencyGroup"),
    toCurrencyGroup: document.querySelector("#toCurrencyGroup"),
    fromAmountIcon: document.querySelector("#fromAmountIcon"),
    fromCurrencyName: document.querySelector("#fromCurrencyName"),
    toAmountIcon: document.querySelector("#toAmountIcon"),
    toCurrencyName: document.querySelector("#toCurrencyName"),
    currencyName: document.getElementsByClassName("currency-name"),
    availableBalanceAmount: document.querySelector("#availableBalanceAmount"),
    availableBalanceText: document.querySelector("#availableBalanceText"),
    receiveAmountNode: document.getElementById("receiveAmount"),
    sendAmountNode: document.getElementById("sendAmount"),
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

  // Toggle dropdown visibility
  trigger.addEventListener("click", () => {
    select.classList.toggle("open");
    currentTheme = localStorage.getItem("theme") || "red";
  });

  // Function to update UI for currency selection
  function updateCurrencyUI(selectedCurrency, isFromOption) {
    const {
      fromCurrencyGroup,
      toCurrencyGroup,
      fromAmountIcon,
      fromCurrencyName,
      toAmountIcon,
      toCurrencyName,
      currencyName,
      availableBalanceAmount,
      availableBalanceText,
      receiveAmountNode,
      sendAmountNode,
    } = elements;

    // Get the selected currency details
    let selectedCurrencyDetails;
    if (selectedCurrency === CURRENCIES.ZCASH.name) {
      selectedCurrencyDetails = CURRENCIES.ZCASH;
    } else if (selectedCurrency === CURRENCIES.AVALANCHE.name) {
      selectedCurrencyDetails = CURRENCIES.AVALANCHE;
    } else if (selectedCurrency === CURRENCIES.ETHEREUM.name) {
      selectedCurrencyDetails = CURRENCIES.ETHEREUM;
    }

    // Determine the opposite currency based on pairing rules
    let oppositeCurrencyDetails;
    if (isFromOption) {
      // When selecting "From" currency, auto-select the "To" currency
      if (selectedCurrency === CURRENCIES.ZCASH.name) {
        oppositeCurrencyDetails = CURRENCIES.ETHEREUM; // Zcash → Ethereum (default)
      } else if (selectedCurrency === CURRENCIES.ETHEREUM.name) {
        oppositeCurrencyDetails = CURRENCIES.ZCASH; // Ethereum → Zcash
      } else if (selectedCurrency === CURRENCIES.AVALANCHE.name) {
        oppositeCurrencyDetails = CURRENCIES.ZCASH; // Avalanche → Zcash
      }
    } else {
      // When selecting "To" currency, auto-select the "From" currency
      if (selectedCurrency === CURRENCIES.ZCASH.name) {
        // If "To" is Zcash, default "From" to Ethereum
        oppositeCurrencyDetails = CURRENCIES.ETHEREUM;
      } else if (selectedCurrency === CURRENCIES.ETHEREUM.name) {
        oppositeCurrencyDetails = CURRENCIES.ZCASH; // To Ethereum → From Zcash
      } else if (selectedCurrency === CURRENCIES.AVALANCHE.name) {
        oppositeCurrencyDetails = CURRENCIES.ZCASH; // To Avalanche → From Zcash
      }
    }

    // Set selected currency UI
    if (isFromOption) {
      // Update "From" currency
      fromCurrencyGroup.innerHTML = createCurrencyHTML(selectedCurrencyDetails);
      fromAmountIcon.src = createIconHTML(selectedCurrencyDetails.getIcon(currentTheme));
      fromCurrencyName.textContent = selectedCurrencyDetails.symbol;

      // Auto-update "To" currency
      toCurrencyGroup.innerHTML = createCurrencyHTML(oppositeCurrencyDetails);
      toAmountIcon.src = createIconHTML(oppositeCurrencyDetails.getIcon(currentTheme));
      toCurrencyName.textContent = oppositeCurrencyDetails.symbol;

      // Update available balance for the selected 'from' currency
      if (selectedCurrencyDetails.symbol === CURRENCIES.ZCASH.symbol) {
        availableBalanceAmount.textContent = parseFloat(elements.availableZcash).toFixed(4);
      } else if (selectedCurrencyDetails.symbol === CURRENCIES.AVALANCHE.symbol) {
        availableBalanceAmount.textContent = parseFloat(elements.availableAvalanche).toFixed(4);
      } else if (selectedCurrencyDetails.symbol === CURRENCIES.ETHEREUM.symbol) {
        availableBalanceAmount.textContent = parseFloat(elements.availableEthereum).toFixed(4);
      }
      availableBalanceText.textContent = selectedCurrencyDetails.symbol;
    } else {
      // Update "To" currency
      toCurrencyGroup.innerHTML = createCurrencyHTML(selectedCurrencyDetails);
      toAmountIcon.src = createIconHTML(selectedCurrencyDetails.getIcon(currentTheme));
      toCurrencyName.textContent = selectedCurrencyDetails.symbol;

      // Auto-update "From" currency
      fromCurrencyGroup.innerHTML = createCurrencyHTML(oppositeCurrencyDetails);
      fromAmountIcon.src = createIconHTML(oppositeCurrencyDetails.getIcon(currentTheme));
      fromCurrencyName.textContent = oppositeCurrencyDetails.symbol;

      // Update available balance for the auto-selected 'from' currency
      if (oppositeCurrencyDetails.symbol === CURRENCIES.ZCASH.symbol) {
        availableBalanceAmount.textContent = parseFloat(elements.availableZcash).toFixed(4);
      } else if (oppositeCurrencyDetails.symbol === CURRENCIES.AVALANCHE.symbol) {
        availableBalanceAmount.textContent = parseFloat(elements.availableAvalanche).toFixed(4);
      } else if (oppositeCurrencyDetails.symbol === CURRENCIES.ETHEREUM.symbol) {
        availableBalanceAmount.textContent = parseFloat(elements.availableEthereum).toFixed(4);
      }
      availableBalanceText.textContent = oppositeCurrencyDetails.symbol;
    }

    // Change currency name colors to active state when input is not empty
    elements.currencyName[0].style.color = "#6e6e6e";
    elements.currencyName[1].style.color = "#6e6e6e";

    if (parseFloat(availableBalanceAmount.textContent) === 0) {
      setContinueButtonState(true);
    } else if (
      parseFloat(elements.sendAmountNode.value) >
      parseFloat(availableBalanceAmount.textContent)
    ) {
      setContinueButtonState(true);
    } else {
      setContinueButtonState(false);
    }

    sendAmountNode.value = DEFAULT_AMOUNT.toFixed(4);
    receiveAmountNode.value = (DEFAULT_AMOUNT - BRIDGING_FEE).toFixed(4);
  }

  // Create HTML for currency display
  function createCurrencyHTML(currency) {
    return `
      <img src="./img/${currency.getIcon(currentTheme)}" class="icon-coin-sm currency-icon-circle" />
      ${currency.name}
    `;
  }

  function createIconHTML(icon) {
    return `./img/${icon}`;
  }

  // Event Listener for From Options
  fromOptions.forEach((option) => {
    option.addEventListener("click", (e) => {
      const selectedOption = e.target.closest("div");
      if (!selectedOption) return;

      const currencyName = selectedOption.textContent.trim();
      updateCurrencyUI(currencyName, true);
      select.classList.remove("open");
    });
  });

  // Event Listener for To Options
  toOptions.forEach((option) => {
    option.addEventListener("click", (e) => {
      const selectedOption = e.target.closest("div");
      if (!selectedOption) return;

      const currencyName = selectedOption.textContent.trim();
      updateCurrencyUI(currencyName, false);
      select.classList.remove("open");
    });
  });

  nodeOptions.forEach((option) => {
    option.addEventListener("click", (e) => {
      let value = e.target.textContent.trim();
      if (window.innerWidth < 1200 && value.length >= 35) {
        value = `${value.slice(0, 6)}...${value.slice(-4)}`;
      }
      trigger.querySelector("span").textContent = value;
      select.classList.remove("open");
    });
  });

  // Close dropdown if clicked outside
  document.addEventListener("click", (e) => {
    if (!select.contains(e.target)) {
      select.classList.remove("open");
    }
  });
});
