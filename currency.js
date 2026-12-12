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
  // Valor aproximado em dólar (só no site em inglês, cobrança continua em BRL).
  // Cotação do Banco Central Europeu via Frankfurter (sem chave), guardada por 12 h; sem cotação = não mostra nada.
  const RATE_KEY = "lipex_site_brl_usd_rate";
  let usdRate = null;
  try { const saved = JSON.parse(localStorage.getItem(RATE_KEY) || "null"); if (Number(saved?.rate) > 0) usdRate = Number(saved.rate); if (!(Date.now() - Number(saved?.at) < 12 * 3600e3)) loadRate(); } catch { loadRate(); }
  function loadRate() {
    fetch("https://api.frankfurter.dev/v1/latest?from=BRL&to=USD").then((r) => r.ok ? r.json() : null).then((data) => {
      const rate = Number(data?.rates?.USD);
      if (!(rate > 0)) return;
      usdRate = rate; localStorage.setItem(RATE_KEY, JSON.stringify({ rate, at: Date.now() })); applyApprox();
    }).catch(() => {});
  }
  function applyApprox() {
    const english = (window.LipexI18n?.getLanguage?.() || document.documentElement.lang || "").toLowerCase().startsWith("en");
    document.querySelectorAll("[data-price-brl][data-price-usd]").forEach((el) => {
      let tag = el.parentElement?.querySelector(":scope > .usd-approx");
      const brl = Number(el.dataset.priceBrl);
      const show = english && currentCurrency === "BRL" && usdRate > 0 && brl > 0;
      if (!show) { if (tag) tag.hidden = true; return; }
      if (!tag) { tag = document.createElement("span"); tag.className = "usd-approx"; el.insertAdjacentElement("afterend", tag); }
      tag.hidden = false;
      tag.textContent = "≈ US$ " + (brl * usdRate).toFixed(2);
      tag.title = "Approximate value in US dollars at today's exchange rate. You are charged in BRL; your bank sets the final amount.";
    });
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
