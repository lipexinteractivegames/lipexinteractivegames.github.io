(() => {
  const STORAGE_KEY = "lipex_site_currency";
  const ONBOARD_KEY = "lipex_site_language_onboarding_v1";
  const qs = new URLSearchParams(window.location.search);
  const requestedCurrency = String(qs.get("currency") || "").toUpperCase();
  const requestedLanguage = String(qs.get("lang") || "").toLowerCase();
  // Venda em USD pela Hotmart (create-checkout-hotmart + hotmart-webhook). Desligar: HOTMART_USD_ENABLED = false
  // (aí o USD só volta se o Paddle estiver ligado em config.js). Stripe: create-checkout-stripe-prod (pausado).
  const HOTMART_USD_ENABLED = true;
  const usdProvider = HOTMART_USD_ENABLED ? "hotmart" : ["sandbox", "production"].includes(String(window.LIPEX_CONFIG?.PADDLE_CHECKOUT_MODE || "").toLowerCase()) ? "paddle" : "";
  const usdEnabled = Boolean(usdProvider);
  document.documentElement.classList.toggle("usd-off", !usdEnabled);
  // A moeda segue o idioma: inglês = dólar (Hotmart), português = real (Mercado Pago). A troca manual vale só
  // enquanto a página está aberta; a escolha antiga salva (que prendia gringos em BRL) é descartada.
  try { localStorage.removeItem(STORAGE_KEY); } catch {}
  const currencyForLanguage = (lang) => (usdEnabled && String(lang || "").toLowerCase().startsWith("en") ? "USD" : "BRL");
  let currentCurrency = !usdEnabled ? "BRL" : requestedCurrency === "USD" ? "USD" : requestedCurrency === "BRL" ? "BRL" : currencyForLanguage(requestedLanguage || window.LipexI18n?.getLanguage?.() || document.documentElement.lang);

  if (requestedLanguage === "pt" || requestedLanguage === "en") {
    window.LipexI18n?.setLanguage?.(requestedLanguage);
    localStorage.setItem(ONBOARD_KEY, "1");
  }

  function format(amount, currency) {
    return new Intl.NumberFormat(currency === "USD" ? "en-US" : "pt-BR", { style: "currency", currency }).format(amount);
  }
  function closeMenus(except = null) {
    document.querySelectorAll(".currency-menu").forEach((menu) => { if (menu !== except) menu.hidden = true; });
    document.querySelectorAll("[data-currency-toggle]").forEach((button) => {
      const own = button.closest(".currency-wrap")?.querySelector(".currency-menu");
      if (own !== except) button.setAttribute("aria-expanded", "false");
    });
  }
  function applyCurrency() {
    document.documentElement.dataset.currency = currentCurrency.toLowerCase();
    document.querySelectorAll("[data-currency-current]").forEach((el) => { el.textContent = currentCurrency; });
    document.querySelectorAll("[data-currency-provider]").forEach((el) => { el.textContent = currentCurrency === "USD" ? (usdProvider === "hotmart" ? "Hotmart" : "Paddle") : "Mercado Pago"; });
    document.querySelectorAll("[data-currency-option]").forEach((button) => {
      const active = String(button.dataset.currencyOption || "").toUpperCase() === currentCurrency;
      button.classList.toggle("active", active); button.setAttribute("aria-checked", active ? "true" : "false");
    });
    document.querySelectorAll("[data-price-brl][data-price-usd]").forEach((el) => {
      const amount = Number(currentCurrency === "USD" ? el.dataset.priceUsd : el.dataset.priceBrl);
      if (Number.isFinite(amount)) el.textContent = format(amount, currentCurrency);
    });
    applyApprox();
  }
  // Sem valor aproximado em dólar (pedido do dono): o preço aparece só na moeda escolhida.
  try { localStorage.removeItem("lipex_site_brl_usd_rate"); } catch {}
  function applyApprox() {
    document.querySelectorAll(".usd-approx").forEach((tag) => tag.remove());
  }
  // Trocou o idioma: a moeda acompanha (português = real, inglês = dólar).
  window.addEventListener("lipex:languagechange", (event) => {
    const wanted = currencyForLanguage(event?.detail?.language || window.LipexI18n?.getLanguage?.() || "");
    if (wanted !== currentCurrency) { setCurrency(wanted, false); return; }
    applyApprox();
  });

  function setCurrency(currency) {
    currentCurrency = usdEnabled && String(currency).toUpperCase() === "USD" ? "USD" : "BRL";
    applyCurrency();
    window.dispatchEvent(new CustomEvent("lipex:currencychange", { detail: { currency: currentCurrency } }));
  }
  document.addEventListener("click", (event) => {
    const toggle = event.target.closest?.("[data-currency-toggle]");
    if (toggle) {
      event.preventDefault(); event.stopPropagation();
      const menu = toggle.closest(".currency-wrap")?.querySelector(".currency-menu"); if (!menu) return;
      const willOpen = menu.hidden; closeMenus(menu); menu.hidden = !willOpen; toggle.setAttribute("aria-expanded", willOpen ? "true" : "false"); return;
    }
    const option = event.target.closest?.("[data-currency-option]");
    if (option) { event.preventDefault(); event.stopPropagation(); setCurrency(option.dataset.currencyOption); closeMenus(); return; }
    if (!event.target.closest?.(".currency-wrap")) closeMenus();
  });
  window.addEventListener("lipex:siteconfigapplied", applyCurrency);
  window.LipexCurrency = { getCurrency: () => currentCurrency, getUsdProvider: () => usdProvider, setCurrency, apply: applyCurrency };
  applyCurrency();

  const modal = document.getElementById("first-visit-language");
  const fromLauncher = qs.get("source") === "launcher";
  if (modal && !fromLauncher && !localStorage.getItem(ONBOARD_KEY)) {
    modal.hidden = false; modal.setAttribute("aria-hidden", "false"); document.body.classList.add("first-visit-open");
  }
  modal?.querySelectorAll("[data-first-language]").forEach((button) => button.addEventListener("click", () => {
    const language = button.dataset.firstLanguage === "en" ? "en" : "pt";
    window.LipexI18n?.setLanguage?.(language); localStorage.setItem(ONBOARD_KEY, "1"); modal.hidden = true; modal.setAttribute("aria-hidden", "true"); document.body.classList.remove("first-visit-open");
  }));
})();
