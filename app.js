(() => {
  const config = window.LIPEX_CONFIG || {};
  const tr = (text) => window.LipexI18n?.t?.(text) || text;
  const msg = (pt, en) => window.LipexI18n?.getLanguage?.() === "en" ? en : pt;
  const configReady =
    typeof config.SUPABASE_URL === "string" &&
    config.SUPABASE_URL.startsWith("https://") &&
    typeof config.SUPABASE_PUBLISHABLE_KEY === "string" &&
    config.SUPABASE_PUBLISHABLE_KEY.length > 20 &&
    !config.SUPABASE_PUBLISHABLE_KEY.includes("COLE_AQUI");

  const accountButton = document.querySelector("#account-button");
  const accountMenu = document.querySelector("#account-menu");
  const accountEmail = document.querySelector("#account-email");
  const logoutButton = document.querySelector("#logout-button");
  const manageAccountButton = document.querySelector("#manage-account-button");
  const accountSettingsModal = document.querySelector("#account-settings-modal");
  const accountSettingsTitle = document.querySelector("#account-settings-title");
  const accountSettingsIntro = document.querySelector("#account-settings-intro");
  const accountSettingsClose = document.querySelector("#account-settings-close");
  const settingsAccountEmail = document.querySelector("#settings-account-email");
  const settingsUsernameForm = document.querySelector("#username-settings-form");
  const settingsUsernameInput = document.querySelector("#settings-username");
  const settingsUsernameSave = document.querySelector("#settings-username-save");
  const settingsUsernameFeedback = document.querySelector("#settings-username-feedback");
  const passAccountLoading = document.querySelector("#pass-account-loading");
  const passAccountEmpty = document.querySelector("#pass-account-empty");
  const passAccountDetails = document.querySelector("#pass-account-details");
  const passAccountStatus = document.querySelector("#pass-account-status");
  const passAccountProvider = document.querySelector("#pass-account-provider");
  const passAccountPlan = document.querySelector("#pass-account-plan");
  const passAccountPrice = document.querySelector("#pass-account-price");
  const passAccountRenewal = document.querySelector("#pass-account-renewal");
  const passAccountRenewalLabel = document.querySelector("#pass-account-renewal-label");
  const passAccountRenewalState = document.querySelector("#pass-account-renewal-state");
  const passAccountStarted = document.querySelector("#pass-account-started");
  const passAccountUpdated = document.querySelector("#pass-account-updated");
  const passAccountNote = document.querySelector("#pass-account-note");
  const passAccountFeedback = document.querySelector("#pass-account-feedback");
  const passCancelButton = document.querySelector("#pass-cancel-button");
  const passViewPlansButton = document.querySelector("#pass-view-plans");
  const passChangePlanButton = document.querySelector("#pass-change-plan");
  const changePasswordForm = document.querySelector("#change-password-form");
  const currentPasswordInput = document.querySelector("#current-password");
  const newPasswordInput = document.querySelector("#new-password");
  const confirmPasswordInput = document.querySelector("#confirm-password");
  const passwordFeedback = document.querySelector("#password-feedback");
  const changePasswordButton = document.querySelector("#change-password-button");
  const showDeleteAccountButton = document.querySelector("#show-delete-account");
  const deleteConfirmation = document.querySelector("#delete-confirmation");
  const deleteAccountForm = document.querySelector("#delete-account-form");
  const deleteCurrentPasswordInput = document.querySelector("#delete-current-password");
  const deleteConfirmationText = document.querySelector("#delete-confirmation-text");
  const deleteFeedback = document.querySelector("#delete-feedback");
  const deleteAccountButton = document.querySelector("#delete-account-button");
  const cancelDeleteAccountButton = document.querySelector("#cancel-delete-account");
  const authModal = document.querySelector("#auth-modal");
  const authClose = document.querySelector("#auth-close");
  const authForm = document.querySelector("#auth-form");
  const authTitle = document.querySelector("#auth-title");
  const authSubtitle = document.querySelector("#auth-subtitle");
  const authSubmit = document.querySelector("#auth-submit");
  const authSwitch = document.querySelector("#auth-switch");
  const authSwitchText = document.querySelector("#auth-switch-text");
  const authFeedback = document.querySelector("#auth-feedback");
  const emailInput = document.querySelector("#auth-email");
  const passwordInput = document.querySelector("#auth-password");
  const passwordField = document.querySelector("#auth-password-field");
  const forgotPasswordButton = document.querySelector("#forgot-password-button");
  const authRegisterFields = document.querySelector("#auth-register-fields");
  const authConfirmPassword = document.querySelector("#auth-confirm-password");
  const authUsername = document.querySelector("#auth-username");
  const settingsPasswordRecovery = document.querySelector("#settings-password-recovery");
  const lipexConfirmModal = document.querySelector("#lipex-confirm-modal");
  const lipexConfirmCard = lipexConfirmModal?.querySelector(".lipex-confirm-card");
  const lipexConfirmClose = document.querySelector("#lipex-confirm-close");
  const lipexConfirmCancel = document.querySelector("#lipex-confirm-cancel");
  const lipexConfirmOk = document.querySelector("#lipex-confirm-ok");
  const lipexConfirmTitle = document.querySelector("#lipex-confirm-title");
  const lipexConfirmIntro = document.querySelector("#lipex-confirm-intro");
  const lipexConfirmCurrentPlan = document.querySelector("#lipex-confirm-current-plan");
  const lipexConfirmCurrentProvider = document.querySelector("#lipex-confirm-current-provider");
  const lipexConfirmCurrentPrice = document.querySelector("#lipex-confirm-current-price");
  const lipexConfirmTargetPlan = document.querySelector("#lipex-confirm-target-plan");
  const lipexConfirmTargetProvider = document.querySelector("#lipex-confirm-target-provider");
  const lipexConfirmTargetPrice = document.querySelector("#lipex-confirm-target-price");
  const lipexConfirmImpact = document.querySelector("#lipex-confirm-impact");
  const toast = document.querySelector("#toast");
  const paymentBanner = document.querySelector("#payment-banner");
  const getBuyButtons = () => [...document.querySelectorAll("[data-buy-product]")];

  let mode = "login";
  let currentUser = null;
  let supabaseClient = null;
  let pendingDirectCheckout = null;
  let pendingPassPlan = null;
  let pendingPassCurrency = null;
  let pendingDirectCurrency = null;
  let pendingManagePass = false;
  let paddleInitialized = false;
  let activePaddleCheckoutButton = null;
  let activePaddleCheckoutKind = null;
  let mercadoPagoPassSyncPromise = null;
  let mercadoPagoPassSyncUserId = null;
  let lastMercadoPagoPassSyncAt = 0;
  let lastMercadoPagoPassSyncResult = null;
  let passAccountLoadPromise = null;
  let currentPassAccountSubscription = null;
  let currentPassPendingCheckout = null;
  let launcherHandoffInFlight = false;
  let launcherHandoffExpected = false;
  let accountIdentityRequest = 0;
  let lipexConfirmResolver = null;

  launcherHandoffExpected = new URLSearchParams(String(window.location.hash || "").replace(/^#/, "")).has("handoff");

  const UNAVAILABLE_PRODUCTS = new Set(["messi-vs-ronaldo", "android-vs-iphone"]);
  function captureDirectCheckoutRequest() {
    const params = new URLSearchParams(window.location.search);
    const requestedProduct = String(params.get("checkout") || "").trim();
    const requestedPass = String(params.get("pass") || "").trim().toLowerCase();
    const requestedManage = String(params.get("manage") || "").trim().toLowerCase();
    const requestedCurrency = String(params.get("currency") || "").trim().toUpperCase();

    // Jogos fora de venda (products.active=false no banco): o link ?checkout= não abre compra.
    if (requestedProduct && !UNAVAILABLE_PRODUCTS.has(requestedProduct)) {
      pendingDirectCheckout = requestedProduct;
      if (requestedCurrency === "BRL" || requestedCurrency === "USD") pendingDirectCurrency = requestedCurrency;
    }
    if (requestedPass === "monthly" || requestedPass === "annual") {
      pendingPassPlan = requestedPass;
      if (requestedCurrency === "BRL" || requestedCurrency === "USD") {
        pendingPassCurrency = requestedCurrency;
      }
    }
    if (requestedManage === "lipex-pass" || requestedManage === "pass") {
      pendingManagePass = true;
    }

    if (!requestedProduct && !pendingPassPlan && !pendingManagePass) return;

    // Deep links are one-shot. Removing them prevents refresh/back from reopening
    // checkout or account management unexpectedly.
    params.delete("checkout");
    params.delete("pass");
    params.delete("manage");
    params.delete("source");
    if (pendingPassCurrency || pendingDirectCurrency) params.delete("currency");
    const nextQuery = params.toString();
    const nextUrl = window.location.pathname + (nextQuery ? `?${nextQuery}` : "") + window.location.hash;
    window.history.replaceState({}, "", nextUrl);
  }

  function continueDirectCheckoutIfReady() {
    if (pendingManagePass) {
      if (!currentUser) {
        if (launcherHandoffExpected || launcherHandoffInFlight) return;
        openAuth("login");
        setAuthFeedback(
          tr("Entre na sua conta para gerenciar o LipeX Pass. Depois do login, abriremos sua assinatura automaticamente."),
          "info"
        );
        return;
      }
      pendingManagePass = false;
      openAccountSettings({ passFocus: true });
      window.setTimeout(() => document.querySelector("#pass-account-section")?.scrollIntoView({ behavior: "smooth", block: "start" }), 120);
      return;
    }

    if (pendingPassPlan) {
      const matchingPassButton = document.querySelector(`[data-pass-plan="${pendingPassPlan}"]`);
      if (matchingPassButton) {
        if (!currentUser) {
          if (launcherHandoffExpected || launcherHandoffInFlight) return;
          openAuth("login");
          setAuthFeedback(
            tr("Entre na sua conta para continuar. Depois do login, abriremos o checkout automaticamente."),
            "info"
          );
          return;
        }

        if (pendingPassCurrency && window.LipexCurrency?.setCurrency) {
          window.LipexCurrency.setCurrency(pendingPassCurrency, true);
        }
        pendingPassPlan = null;
        pendingPassCurrency = null;
        window.setTimeout(() => matchingPassButton.click(), 80);
        return;
      }
    }

    if (!pendingDirectCheckout) return;

    const matchingButton = getBuyButtons().find(
      (button) => button.dataset.buyProduct === pendingDirectCheckout
    );
    if (!matchingButton) return;

    if (!currentUser) {
      if (launcherHandoffExpected || launcherHandoffInFlight) return;
      openAuth("login");
      setAuthFeedback(
        tr("Entre na sua conta para continuar. Depois do login, abriremos o checkout automaticamente."),
        "info"
      );
      return;
    }

    if (pendingDirectCurrency && window.LipexCurrency?.setCurrency) {
      window.LipexCurrency.setCurrency(pendingDirectCurrency, true);
    }
    pendingDirectCheckout = null;
    pendingDirectCurrency = null;
    window.setTimeout(() => matchingButton.click(), 80);
  }

  captureDirectCheckoutRequest();

  // ?auth=signup (link do Discord "Criar conta LipeX"): abre a criação de conta.
  (function captureAuthRequest() {
    const params = new URLSearchParams(window.location.search);
    if (params.get("auth") !== "signup") return;
    params.delete("auth");
    const q = params.toString();
    window.history.replaceState({}, "", window.location.pathname + (q ? `?${q}` : "") + window.location.hash);
    window.setTimeout(() => { if (!currentUser) openAuth("register"); }, 700);
  })();

  function showToast(message, type = "info") {
    if (!toast) return;
    toast.textContent = message;
    toast.dataset.type = type;
    toast.classList.add("show");
    window.clearTimeout(showToast.timer);
    showToast.timer = window.setTimeout(() => toast.classList.remove("show"), 4400);
  }

  function setAuthFeedback(message = "", type = "") {
    if (!authFeedback) return;
    authFeedback.textContent = message;
    authFeedback.dataset.type = type;
  }

  function setAuthMode(nextMode) {
    mode = nextMode;
    setAuthFeedback();
    const isForgot = mode === "forgot";
    if (passwordField) passwordField.hidden = isForgot;
    if (passwordInput) {
      passwordInput.required = !isForgot;
      if (isForgot) passwordInput.value = "";
    }
    if (forgotPasswordButton) forgotPasswordButton.hidden = mode !== "login";
    // Login: "Ainda não tem conta? Criar conta" fica na linha da senha, ao lado de "Esqueci minha senha"
    const switchRow = authSwitch?.closest(".auth-switch-row");
    const forgotRow = forgotPasswordButton?.closest(".forgot-password-row");
    if (switchRow && forgotRow) {
      if (mode === "login") { if (switchRow.parentElement !== forgotRow) forgotRow.prepend(switchRow); switchRow.classList.add("inline-switch"); }
      else if (switchRow.classList.contains("inline-switch")) { switchRow.classList.remove("inline-switch"); document.querySelector("#auth-form")?.after(switchRow); }
    }
    if(authRegisterFields) authRegisterFields.hidden = mode !== "register";
    if(authConfirmPassword) authConfirmPassword.required = mode === "register";

    if (mode === "register") {
      authTitle.textContent = tr("Criar conta LipeX Interactive Games");
      authSubtitle.textContent = tr("Use o mesmo e-mail que você usará no LipeX Launcher.");
      authSubmit.textContent = tr("Criar conta");
      authSwitchText.textContent = tr("Já tem uma conta?");
      authSwitch.textContent = tr("Entrar");
    } else if (mode === "forgot") {
      authTitle.textContent = tr("Recuperar senha");
      authSubtitle.textContent = tr("Informe o e-mail da sua conta. Enviaremos um link para você criar uma nova senha.");
      authSubmit.textContent = tr("Enviar link de recuperação");
      authSwitchText.textContent = tr("Lembrou sua senha?");
      authSwitch.textContent = tr("Entrar");
    } else {
      authTitle.textContent = tr("Entrar na LipeX Interactive Games");
      authSubtitle.textContent = tr("A compra será vinculada à sua conta e liberada no launcher.");
      authSubmit.textContent = tr("Entrar");
      authSwitchText.textContent = tr("Ainda não tem conta?");
      authSwitch.textContent = tr("Criar conta");
    }
  }

  function openAuth(nextMode = "login") {
    setAuthMode(nextMode);
    authModal?.classList.add("open");
    authModal?.setAttribute("aria-hidden", "false");
    document.body.classList.add("modal-open");
    window.setTimeout(() => emailInput?.focus(), 60);
  }

  function closeAuth() {
    authModal?.classList.remove("open");
    authModal?.setAttribute("aria-hidden", "true");
    document.body.classList.remove("modal-open");
    setAuthFeedback();
  }

  function setSettingsFeedback(element, message = "", type = "") {
    if (!element) return;
    element.textContent = message;
    element.dataset.type = type;
  }

  function openAccountSettings(options = {}) {
    if (!currentUser || !accountSettingsModal) return;
    const passFocus = Boolean(options?.passFocus);
    accountSettingsModal.classList.toggle("pass-focus-mode", passFocus);
    if (accountSettingsTitle) accountSettingsTitle.textContent = passFocus ? msg("Gerenciar LipeX Pass", "Manage LipeX Pass") : tr("Gerenciar conta");
    if (accountSettingsIntro) accountSettingsIntro.textContent = passFocus
      ? msg("Acompanhe seu plano, cobrança e renovação em um só lugar.", "Review your plan, billing and renewal in one place.")
      : tr("Altere sua senha ou gerencie sua conta LipeX.");
    if (settingsAccountEmail) settingsAccountEmail.textContent = currentUser.email || tr("Conta LipeX Interactive Games");
    if (accountMenu) accountMenu.hidden = true;
    accountSettingsModal.classList.add("open");
    accountSettingsModal.setAttribute("aria-hidden", "false");
    document.body.classList.add("modal-open");
    changePasswordForm?.reset();
    deleteAccountForm?.reset();
    if (deleteConfirmation) deleteConfirmation.hidden = true;
    setSettingsFeedback(passwordFeedback);
    setSettingsFeedback(deleteFeedback);
    setSettingsFeedback(passAccountFeedback);
    setSettingsFeedback(settingsUsernameFeedback);
    refreshAccountIdentity(currentUser).catch(() => {});
    refreshPassAccount({ sync: true }).catch(() => {});
  }

  function closeAccountSettings() {
    accountSettingsModal?.classList.remove("open", "pass-focus-mode");
    accountSettingsModal?.setAttribute("aria-hidden", "true");
    document.body.classList.remove("modal-open");
    changePasswordForm?.reset();
    deleteAccountForm?.reset();
    if (deleteConfirmation) deleteConfirmation.hidden = true;
    setSettingsFeedback(passwordFeedback);
    setSettingsFeedback(deleteFeedback);
  }

  function setLoading(button, loading, label) {
    if (!button) return;
    if (loading) {
      button.dataset.originalText = button.textContent;
      button.textContent = label || tr("Aguarde...");
      button.disabled = true;
      button.classList.add("loading");
    } else {
      button.disabled = false;
      button.classList.remove("loading");
      if (button.dataset.originalText) {
        button.textContent = button.dataset.originalText;
        delete button.dataset.originalText;
      }
    }
  }

  function compactAccountIdentity(user, username = "") {
    const cleanUsername = String(username || "").trim();
    if (cleanUsername) return cleanUsername.startsWith("@") ? cleanUsername : `@${cleanUsername}`;
    const email = String(user?.email || "").trim();
    if (!email) return tr("Minha conta");
    const [local, domain] = email.split("@");
    if (!domain) return email.length > 18 ? `${email.slice(0, 15)}…` : email;
    const shortLocal = local.length > 11 ? `${local.slice(0, 9)}…` : local;
    const shortDomain = domain.length > 12 ? `${domain.slice(0, 10)}…` : domain;
    return `${shortLocal}@${shortDomain}`;
  }

  async function refreshAccountIdentity(user) {
    const requestId = ++accountIdentityRequest;
    if (!user?.id || !supabaseClient) return;
    let username = "";
    try {
      const { data } = await supabaseClient.from("profiles").select("username").eq("user_id", user.id).maybeSingle();
      username = String(data?.username || "");
    } catch (_) {}
    if (requestId !== accountIdentityRequest || currentUser?.id !== user.id) return;
    accountButton.textContent = compactAccountIdentity(user, username);
    accountButton.title = user.email || tr("Conta LipeX Interactive Games");
    if (settingsUsernameInput) settingsUsernameInput.value = username;
  }

  // Programa de divulgadores: ?ref=<convite> fica guardado no navegador e é gravado na conta (função affiliate-site-ref)
  // assim que a pessoa estiver logada e de novo antes de abrir o pagamento. A 1ª indicação da conta vale para sempre.
  const AFFILIATE_REF_KEY = "lipex_affiliate_ref";
  (function captureAffiliateRef() {
    try {
      const params = new URLSearchParams(window.location.search);
      const ref = String(params.get("ref") || "").trim();
      if (!/^[A-Za-z0-9-]{2,32}$/.test(ref)) return;
      if (!localStorage.getItem(AFFILIATE_REF_KEY)) localStorage.setItem(AFFILIATE_REF_KEY, ref);
      params.delete("ref");
      const query = params.toString();
      window.history.replaceState(null, "", window.location.pathname + (query ? "?" + query : "") + window.location.hash);
    } catch (_) {}
  })();

  async function submitAffiliateRef(user) {
    try {
      const ref = localStorage.getItem(AFFILIATE_REF_KEY);
      if (!ref || !user?.id) return;
      const sentKey = AFFILIATE_REF_KEY + "_sent_" + user.id;
      if (localStorage.getItem(sentKey) === ref) return;
      const { data, error } = await supabaseClient.functions.invoke("affiliate-site-ref", { body: { ref } });
      if (!error && data?.ok) localStorage.setItem(sentKey, ref);
    } catch (_) {}
  }

  function updateAccountUI(user) {
    currentUser = user || null;
    if (currentUser) {
      submitAffiliateRef(currentUser);
      accountButton.textContent = compactAccountIdentity(currentUser);
      accountButton.classList.add("logged-in");
      accountButton.setAttribute("aria-label", tr("Gerenciar conta"));
      accountEmail.textContent = currentUser.email || tr("Conta LipeX Interactive Games");
      if (settingsAccountEmail) settingsAccountEmail.textContent = currentUser.email || tr("Conta LipeX Interactive Games");
      accountMenu.hidden = true;
      refreshAccountIdentity(currentUser).catch(() => {});
    } else {
      accountIdentityRequest += 1;
      currentPassAccountSubscription = null;
      currentPassPendingCheckout = null;
      accountButton.textContent = tr("Entrar");
      accountButton.removeAttribute("title");
      accountButton.classList.remove("logged-in");
      accountEmail.textContent = "";
      accountMenu.hidden = true;
    }
  }

  async function callMercadoPagoPassSync() {
    if (!supabaseClient || !currentUser?.id) {
      return null;
    }

    const { data: sessionData, error: sessionError } =
      await supabaseClient.auth.getSession();

    if (sessionError) {
      console.error(
        "LipeX: erro lendo sessão para sincronizar Pass",
        sessionError
      );
      return null;
    }

    const accessToken = sessionData?.session?.access_token;
    if (!accessToken) return null;

    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 12000);

    try {
      const response = await fetch(
        `${config.SUPABASE_URL}/functions/v1/sync-mercadopago-pass-test`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${accessToken}`,
            "apikey": config.SUPABASE_PUBLISHABLE_KEY
          },
          body: "{}",
          signal: controller.signal
        }
      );

      const raw = await response.text();
      let payload = null;

      try {
        payload = raw ? JSON.parse(raw) : {};
      } catch (_) {
        payload = { error: raw || `HTTP ${response.status}` };
      }

      if (!response.ok) {
        console.error(
          "LipeX: sync Mercado Pago falhou",
          response.status,
          payload
        );
        throw new Error(payload?.error || `HTTP ${response.status}`);
      }

      console.log("LipeX Pass sincronizado:", payload);
      return payload;
    } catch (error) {
      if (error?.name === "AbortError") {
        console.error("LipeX: timeout sincronizando Mercado Pago Pass");
      } else {
        console.error("LipeX: falha sincronizando Mercado Pago Pass", error);
      }
      return null;
    } finally {
      window.clearTimeout(timeout);
    }
  }

  function wait(ms) {
    return new Promise((resolve) => window.setTimeout(resolve, ms));
  }

  async function syncMercadoPagoPassIfNeeded(options = {}) {
    if (!supabaseClient || !currentUser?.id) {
      return null;
    }

    const force = options?.force === true;
    const params = new URLSearchParams(window.location.search);
    const isMercadoPagoReturn =
      params.get("subscription") === "mercadopago_test_return";

    const now = Date.now();
    if (
      !force &&
      !isMercadoPagoReturn &&
      lastMercadoPagoPassSyncResult &&
      now - lastMercadoPagoPassSyncAt < 30000
    ) {
      return lastMercadoPagoPassSyncResult;
    }

    if (
      mercadoPagoPassSyncPromise &&
      mercadoPagoPassSyncUserId === currentUser.id
    ) {
      return mercadoPagoPassSyncPromise;
    }

    mercadoPagoPassSyncUserId = currentUser.id;

    mercadoPagoPassSyncPromise = (async () => {
      const delays = isMercadoPagoReturn ? [0, 1500, 3000, 5000] : [0];
      let result = null;

      for (const delay of delays) {
        if (delay > 0) await wait(delay);
        result = await callMercadoPagoPassSync();

        if (!result) continue;
        const status = String(result?.status || "");
        if (status && status !== "pending") break;
      }

      if (result) {
        lastMercadoPagoPassSyncAt = Date.now();
        lastMercadoPagoPassSyncResult = result;
      }

      if (isMercadoPagoReturn) {
        const status = String(result?.status || "");

        if (status === "active") {
          showToast(
            tr("LipeX Pass ativado. Seus jogos já estão disponíveis no launcher."),
            "success"
          );
        } else if (status === "pending") {
          showToast(
            tr("Seu LipeX Pass ainda está sendo confirmado pelo Mercado Pago."),
            "info"
          );
        } else if (status === "paused") {
          showToast(tr("Seu LipeX Pass está pausado."), "info");
        } else if (status === "canceled") {
          showToast(tr("Seu LipeX Pass foi cancelado."), "info");
        } else if (!result) {
          showToast(
            tr("Não conseguimos verificar o LipeX Pass agora. Tente atualizar a página."),
            "error"
          );
        }

        const cleanUrl = new URL(window.location.href);
        cleanUrl.searchParams.delete("subscription");
        window.history.replaceState(
          {},
          "",
          cleanUrl.pathname + cleanUrl.search + cleanUrl.hash
        );
      }

      return result;
    })();

    try {
      return await mercadoPagoPassSyncPromise;
    } finally {
      mercadoPagoPassSyncPromise = null;
    }
  }

  async function callAuthedEdgeFunction(functionName, body = {}) {
    if (!supabaseClient || !currentUser?.id) {
      throw new Error("Usuário não autenticado.");
    }

    const { data: sessionData, error: sessionError } =
      await supabaseClient.auth.getSession();

    if (sessionError) throw sessionError;
    const accessToken = sessionData?.session?.access_token;
    if (!accessToken) throw new Error("Sessão expirada.");

    const response = await fetch(
      `${config.SUPABASE_URL}/functions/v1/${functionName}`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${accessToken}`,
          "apikey": config.SUPABASE_PUBLISHABLE_KEY
        },
        body: JSON.stringify(body || {})
      }
    );

    const raw = await response.text();
    let payload = {};
    try {
      payload = raw ? JSON.parse(raw) : {};
    } catch (_) {
      payload = { error: raw || `HTTP ${response.status}` };
    }

    if (!response.ok) {
      throw new Error(payload?.error || payload?.details || `HTTP ${response.status}`);
    }

    return payload;
  }

  function passStatusLabel(status) {
    const labels = {
      active: "ATIVO",
      trialing: "ATIVO",
      paused: "PAUSADO",
      pending: "PENDENTE",
      past_due: "EM ATRASO",
      canceled: "CANCELADO",
      cancelled: "CANCELADO"
    };
    return tr(labels[String(status || "").toLowerCase()] || String(status || "—").toUpperCase());
  }

  function passPlanLabel(plan) {
    return String(plan || "").toLowerCase() === "annual" ? tr("Anual") : tr("Mensal");
  }

  function passPriceLabel(subscription) {
    const provider = String(subscription?.provider || "");
    const plan = String(subscription?.plan || "monthly");
    const amount = Number(subscription?.amount);
    const currency = String(subscription?.currency || (provider === "mercadopago" ? "BRL" : "USD"));

    if (Number.isFinite(amount) && amount > 0) {
      const formatted = new Intl.NumberFormat(
        currency === "BRL" ? "pt-BR" : "en-US",
        { style: "currency", currency }
      ).format(amount);
      return `${formatted}${plan === "annual" ? tr("/ano") : tr("/mês")}`;
    }

    if (provider === "mercadopago") return plan === "annual" ? "R$ 509,90/ano" : "R$ 54,90/mês";
    if (provider === "paddle") return plan === "annual" ? "US$ 79,99/ano" : "US$ 9,99/mês";
    return "—";
  }

  function formatPassDate(value) {
    if (!value) return tr("Sem data");
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return tr("Sem data");
    return new Intl.DateTimeFormat(
      window.LipexI18n?.getLanguage?.() === "en" ? "en-US" : "pt-BR",
      { day: "2-digit", month: "2-digit", year: "numeric" }
    ).format(date);
  }


  function passProviderLabel(provider) {
    return String(provider || "").toLowerCase() === "mercadopago" ? "Mercado Pago" : String(provider || "").toLowerCase() === "paddle" ? "Paddle" : String(provider || "—");
  }

  function passMoney(amount, currency, plan) {
    const numeric = Number(amount);
    if (!Number.isFinite(numeric)) return "—";
    const code = String(currency || "BRL").toUpperCase();
    const formatted = new Intl.NumberFormat(code === "BRL" ? "pt-BR" : "en-US", { style: "currency", currency: code }).format(numeric);
    return `${formatted}${String(plan || "monthly") === "annual" ? tr("/ano") : tr("/mês")}`;
  }

  function closeLipexConfirm(result) {
    if (lipexConfirmModal) {
      lipexConfirmModal.classList.remove("open");
      lipexConfirmModal.setAttribute("aria-hidden", "true");
    }
    const resolve = lipexConfirmResolver;
    lipexConfirmResolver = null;
    if (resolve) resolve(Boolean(result));
  }

  function openLipexConfirm(options = {}) {
    if (!lipexConfirmModal) return Promise.resolve(false);
    if (lipexConfirmResolver) closeLipexConfirm(false);
    lipexConfirmCard?.classList.toggle("cancel-mode", options.mode === "cancel");
    if (lipexConfirmTitle) lipexConfirmTitle.textContent = String(options.title || tr("Confirmar alteração"));
    if (lipexConfirmIntro) lipexConfirmIntro.textContent = String(options.intro || "");
    if (lipexConfirmCurrentPlan) lipexConfirmCurrentPlan.textContent = String(options.currentPlan || "—");
    if (lipexConfirmCurrentProvider) lipexConfirmCurrentProvider.textContent = String(options.currentProvider || "—");
    if (lipexConfirmCurrentPrice) lipexConfirmCurrentPrice.textContent = String(options.currentPrice || "—");
    if (lipexConfirmTargetPlan) lipexConfirmTargetPlan.textContent = String(options.targetPlan || "—");
    if (lipexConfirmTargetProvider) lipexConfirmTargetProvider.textContent = String(options.targetProvider || "—");
    if (lipexConfirmTargetPrice) lipexConfirmTargetPrice.textContent = String(options.targetPrice || "—");
    if (lipexConfirmImpact) lipexConfirmImpact.innerHTML = String(options.impactHtml || "");
    if (lipexConfirmOk) lipexConfirmOk.textContent = String(options.confirmText || tr("Confirmar"));
    if (lipexConfirmCancel) lipexConfirmCancel.textContent = tr("Voltar");
    lipexConfirmModal.classList.add("open");
    lipexConfirmModal.setAttribute("aria-hidden", "false");
    return new Promise((resolve) => { lipexConfirmResolver = resolve; });
  }

  lipexConfirmClose?.addEventListener("click", () => closeLipexConfirm(false));
  lipexConfirmCancel?.addEventListener("click", () => closeLipexConfirm(false));
  lipexConfirmOk?.addEventListener("click", () => closeLipexConfirm(true));
  bindBackdropClose(lipexConfirmModal, () => closeLipexConfirm(false));

  function pendingCheckoutCurrency(pending) {
    const explicit = String(pending?.currency || pending?.custom_data?.currency || "").toUpperCase();
    if (explicit === "USD" || explicit === "BRL") return explicit;
    return String(pending?.provider || "").toLowerCase() === "paddle" ? "USD" : "BRL";
  }

  function updatePassPlanButtons(subscription, pendingCheckout = currentPassPendingCheckout) {
    const monthlyButton = document.querySelector('[data-pass-plan="monthly"]');
    const annualButton = document.querySelector('[data-pass-plan="annual"]');
    for (const button of [monthlyButton, annualButton]) {
      if (!button) continue;
      button.disabled = false;
      button.classList.remove("current-plan", "pending-plan", "replace-plan");
    }

    const selectedCurrency = String(window.LipexCurrency?.getCurrency?.() || "BRL").toUpperCase();
    const pendingPlan = String(pendingCheckout?.plan || "").toLowerCase();
    const pendingCurrency = pendingCheckoutCurrency(pendingCheckout);
    if (pendingCheckout && ["monthly", "annual"].includes(pendingPlan)) {
      const pendingButton = pendingPlan === "annual" ? annualButton : monthlyButton;
      const otherButton = pendingPlan === "annual" ? monthlyButton : annualButton;
      if (selectedCurrency === pendingCurrency) {
        if (pendingButton) {
          pendingButton.textContent = msg("CONTINUAR CHECKOUT", "CONTINUE CHECKOUT");
          pendingButton.classList.add("pending-plan");
        }
        if (otherButton) {
          otherButton.textContent = pending.plan === "monthly" ? msg("MIGRAR PARA ANUAL", "MIGRATE TO ANNUAL") : msg("MIGRAR PARA MENSAL", "MIGRATE TO MONTHLY");
          otherButton.classList.add("replace-plan");
        }
        return;
      }
      // Changing provider/currency while an attempt is pending also replaces it.
      if (monthlyButton) { monthlyButton.textContent = msg("MIGRAR PARA MENSAL", "MIGRATE TO MONTHLY"); monthlyButton.classList.remove("replace-plan"); }
      if (annualButton) { annualButton.textContent = msg("MIGRAR PARA ANUAL", "MIGRATE TO ANNUAL"); annualButton.classList.remove("replace-plan"); }
      return;
    }

    const status = String(subscription?.status || "").toLowerCase();
    const currentPlan = String(subscription?.plan || "").toLowerCase();
    const renewalCanceled = Boolean(subscription?.renewal_canceled);
    const currentCurrency = String(subscription?.provider || "") === "paddle" ? "USD" : String(subscription?.provider || "") === "mercadopago" ? "BRL" : "";
    const effective = ["active", "trialing", "past_due"].includes(status);
    if (!subscription || !effective) {
      if (monthlyButton) monthlyButton.textContent = tr("Assinar mensal");
      if (annualButton) annualButton.textContent = tr("Assinar anual");
      return;
    }

    if (String(subscription?.provider || "") === "admin") {
      if (monthlyButton) { monthlyButton.textContent = msg("PASS CORTESIA ATIVO", "COMPLIMENTARY PASS ACTIVE"); monthlyButton.disabled = true; }
      if (annualButton) { annualButton.textContent = msg("PASS CORTESIA ATIVO", "COMPLIMENTARY PASS ACTIVE"); annualButton.disabled = true; }
      return;
    }

    if (renewalCanceled) {
      if (monthlyButton) { monthlyButton.textContent = tr("RENOVAÇÃO CANCELADA"); monthlyButton.disabled = true; }
      if (annualButton) { annualButton.textContent = tr("RENOVAÇÃO CANCELADA"); annualButton.disabled = true; }
      return;
    }

    const sameProviderCurrency = selectedCurrency === currentCurrency;
    if (monthlyButton) {
      if (sameProviderCurrency && currentPlan === "monthly") {
        monthlyButton.textContent = tr("PLANO ATUAL"); monthlyButton.disabled = true; monthlyButton.classList.add("current-plan");
      } else monthlyButton.textContent = currentPlan === "annual" && sameProviderCurrency ? tr("ALTERAR PARA MENSAL") : msg(`ASSINAR MENSAL EM ${selectedCurrency}`, `MONTHLY IN ${selectedCurrency}`);
    }
    if (annualButton) {
      if (sameProviderCurrency && currentPlan === "annual") {
        annualButton.textContent = tr("PLANO ATUAL"); annualButton.disabled = true; annualButton.classList.add("current-plan");
      } else annualButton.textContent = currentPlan === "monthly" && sameProviderCurrency ? tr("ALTERAR PARA ANUAL") : msg(`ASSINAR ANUAL EM ${selectedCurrency}`, `ANNUAL IN ${selectedCurrency}`);
    }
  }

  function renderPassAccount(subscription) {
    currentPassAccountSubscription = subscription || null;
    updatePassPlanButtons(subscription, currentPassPendingCheckout);
    if (passAccountLoading) passAccountLoading.hidden = true;
    setSettingsFeedback(passAccountFeedback);

    if (!subscription) {
      if (passAccountEmpty) passAccountEmpty.hidden = false;
      if (passAccountDetails) passAccountDetails.hidden = true;
      return;
    }

    if (passAccountEmpty) passAccountEmpty.hidden = true;
    if (passAccountDetails) passAccountDetails.hidden = false;

    const status = String(subscription.status || "pending").toLowerCase();
    const provider = String(subscription.provider || "");
    const renewalCanceled = Boolean(subscription.renewal_canceled);
    const accessUntil = subscription.access_until || subscription.current_period_ends_at || null;

    if (passAccountStatus) {
      passAccountStatus.textContent = passStatusLabel(status);
      passAccountStatus.dataset.status = status;
    }
    if (passAccountProvider) {
      passAccountProvider.textContent = provider === "mercadopago" ? tr("Mercado Pago") : provider === "paddle" ? tr("Paddle") : provider;
    }
    if (passAccountRenewalState) {
      passAccountRenewalState.hidden = !renewalCanceled;
      passAccountRenewalState.textContent = renewalCanceled ? tr("RENOVAÇÃO CANCELADA") : "";
    }
    if (passAccountPlan) passAccountPlan.textContent = passPlanLabel(subscription.plan);
    if (passAccountPrice) passAccountPrice.textContent = passPriceLabel(subscription);
    if (passAccountRenewalLabel) {
      passAccountRenewalLabel.textContent = renewalCanceled ? tr("Acesso até") : tr("Próxima cobrança");
    }
    if (passAccountRenewal) {
      passAccountRenewal.textContent = (status === "active" || status === "past_due")
        ? formatPassDate(accessUntil)
        : "—";
    }
    if (passAccountStarted) passAccountStarted.textContent = formatPassDate(subscription.current_period_starts_at);
    if (passAccountUpdated) passAccountUpdated.textContent = formatPassDate(subscription.updated_at);

    const canManageMp = provider === "mercadopago" && subscription.environment === "test";
    const canManagePaddle = provider === "paddle" && subscription.environment === "test";
    const canCancelRenewal = (canManageMp || canManagePaddle) && status === "active" && !renewalCanceled;
    if (passChangePlanButton) {
      passChangePlanButton.hidden = !["active", "trialing", "past_due"].includes(status) || renewalCanceled;
      passChangePlanButton.textContent = msg("Alterar plano ou moeda", "Change plan or currency");
    }
    if (passCancelButton) {
      passCancelButton.hidden = !canCancelRenewal;
      passCancelButton.textContent = tr("Cancelar renovação");
    }
    if (passAccountNote) {
      passAccountNote.textContent = renewalCanceled
        ? msg(`A renovação automática foi cancelada. Seus jogos e benefícios continuam disponíveis até ${formatPassDate(accessUntil)}. Não haverá nova cobrança.`, `Automatic renewal is canceled. Your games and benefits remain available until ${formatPassDate(accessUntil)}. There will be no new charge.`)
        : (canManageMp || canManagePaddle)
          ? tr("A cobrança é renovada automaticamente. Se cancelar a renovação, seus benefícios continuam até o fim do período já pago.")
          : "";
    }
  }

  async function refreshPassAccount(options = {}) {
    if (!currentUser?.id) return null;
    if (passAccountLoadPromise) return passAccountLoadPromise;

    passAccountLoadPromise = (async () => {
      if (passAccountLoading) passAccountLoading.hidden = false;
      try {
        if (options?.sync !== false) {
          await syncMercadoPagoPassIfNeeded({ force: options?.forceSync === true });
        }
        const data = await callAuthedEdgeFunction("get-lipex-pass-status-test", {});
        currentPassPendingCheckout = data?.pending_checkout || null;
        renderPassAccount(data?.primary || null);
        return data;
      } catch (error) {
        console.error("LipeX: falha carregando Pass da conta", error);
        if (passAccountLoading) passAccountLoading.hidden = true;
        renderPassAccount(null);
        setSettingsFeedback(
          passAccountFeedback,
          String(error?.message || tr("Não foi possível gerenciar sua assinatura agora.")),
          "error"
        );
        return null;
      }
    })();

    try {
      return await passAccountLoadPromise;
    } finally {
      passAccountLoadPromise = null;
    }
  }

  async function managePassAccount(action, button) {
    if (!currentUser?.id || action !== "cancel_at_period_end") return;
    const subscription = currentPassAccountSubscription || {};
    const accessUntil = subscription?.access_until || subscription?.current_period_ends_at;
    const formattedDate = formatPassDate(accessUntil);
    const confirmed = await openLipexConfirm({
      mode: "cancel",
      title: msg("Cancelar renovação?", "Cancel renewal?"),
      intro: msg("Você está cancelando apenas a renovação automática. O período já pago continua válido.", "You are canceling automatic renewal only. Your already-paid period remains valid."),
      currentPlan: passPlanLabel(subscription.plan),
      currentProvider: passProviderLabel(subscription.provider),
      currentPrice: passPriceLabel(subscription),
      impactHtml: msg(`<strong>Sem nova cobrança.</strong> Seus jogos e benefícios continuarão disponíveis até <strong>${formattedDate}</strong>.`, `<strong>No new charge.</strong> Your games and benefits remain available until <strong>${formattedDate}</strong>.`),
      confirmText: msg("Cancelar renovação", "Cancel renewal")
    });
    if (!confirmed) return;

    setLoading(button, true, tr("Cancelando renovação..."));
    setSettingsFeedback(passAccountFeedback, tr("Cancelando renovação..."), "info");
    try {
      const functionName = String(subscription?.provider || "") === "paddle"
        ? "manage-paddle-pass-test"
        : "manage-mercadopago-pass-test";
      await callAuthedEdgeFunction(functionName, { action: "cancel_at_period_end" });
      await refreshPassAccount({ sync: true, forceSync: true });
      setSettingsFeedback(passAccountFeedback, msg(`Renovação cancelada. Seu acesso continua até ${formattedDate}.`, `Renewal canceled. Your access remains active until ${formattedDate}.`), "success");
    } catch (error) {
      console.error("LipeX: falha cancelando renovação do Pass", error);
      setSettingsFeedback(passAccountFeedback, String(error?.message || tr("Não foi possível cancelar a renovação agora.")), "error");
    } finally {
      setLoading(button, false);
    }
  }

  async function loadPublicPassPrices() {
    if (!config?.SUPABASE_URL) return;
    try {
      const response = await fetch(`${config.SUPABASE_URL}/functions/v1/get-lipex-pass-prices`, {
        method: "GET",
        headers: { apikey: config.SUPABASE_PUBLISHABLE_KEY || "" }
      });
      if (!response.ok) return;
      const payload = await response.json().catch(() => null);
      const plans = payload?.plans || {};
      const availability = { monthly: payload?.availability?.monthly !== false, annual: payload?.availability?.annual === true };
      // Venda do LipeX Pass controlada por lipex_pass_plan_availability: sem plano à venda, a seção fica oculta
      // (o <body> já começa com pass-sales-off; só reaparece quando o backend confirma um plano ligado).
      document.body.classList.toggle("pass-sales-off", !(availability.monthly || availability.annual));
      for (const plan of ["monthly", "annual"]) {
        const button = document.querySelector(`[data-pass-plan="${plan}"]`);
        const card = button?.closest(".lipex-pass-card");
        const available = availability[plan] !== false;
        if (card) {
          card.hidden = !available;
          card.classList.toggle("is-plan-unavailable", !available);
          card.dataset.planAvailable = String(available);
          card.setAttribute("aria-hidden", String(!available));
        }
        if (button) {
          button.disabled = !available;
          button.setAttribute("aria-disabled", String(!available));
        }
      }
      document.body.classList.toggle("annual-pass-enabled", availability.annual === true);
      document.querySelector(".lipex-pass-grid")?.classList.toggle("single-plan", availability.monthly !== availability.annual);
      for (const plan of ["monthly", "annual"]) {
        const button = document.querySelector(`[data-pass-plan="${plan}"]`);
        const card = button?.closest(".lipex-pass-card");
        const priceEl = card?.querySelector(".lipex-pass-price strong");
        if (!priceEl) continue;
        const brl = Number(plans?.[plan]?.BRL);
        const usd = Number(plans?.[plan]?.USD);
        if (Number.isFinite(brl) && brl > 0) priceEl.dataset.priceBrl = String(brl);
        if (Number.isFinite(usd) && usd > 0) priceEl.dataset.priceUsd = String(usd);
      }
      const brlMonthly = Number(plans?.monthly?.BRL);
      const brlAnnual = Number(plans?.annual?.BRL);
      if (Number.isFinite(brlMonthly) && Number.isFinite(brlAnnual)) {
        const monthlyEquivalent = brlAnnual / 12;
        const yearlySaving = Math.max(0, brlMonthly * 12 - brlAnnual);
        const savingEl = document.querySelector(".lipex-pass-saving-brl");
        if (savingEl) {
          const eq = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(monthlyEquivalent);
          const save = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(yearlySaving);
          savingEl.textContent = `Equivale a cerca de ${eq} por mês. Economize ${save} por ano.`;
        }
      }
      const usdMonthly = Number(plans?.monthly?.USD);
      const usdAnnual = Number(plans?.annual?.USD);
      if (Number.isFinite(usdMonthly) && Number.isFinite(usdAnnual)) {
        const savingUsd = document.querySelector(".lipex-pass-saving-usd");
        const saving = Math.max(0, usdMonthly * 12 - usdAnnual);
        if (savingUsd) savingUsd.textContent = `Equivale a cerca de US$ ${(usdAnnual / 12).toFixed(2)} por mês. Economize US$ ${saving.toFixed(2)} por ano.`;
      }

      // O currency.js usa os data-price-*; forçamos atualização visual no valor atual.
      const currency = window.LipexCurrency?.getCurrency?.() || "BRL";
      document.querySelectorAll(".lipex-pass-price strong[data-price-brl]").forEach((el) => {
        const amount = Number(currency === "USD" ? el.dataset.priceUsd : el.dataset.priceBrl);
        if (!Number.isFinite(amount)) return;
        el.textContent = new Intl.NumberFormat(currency === "USD" ? "en-US" : "pt-BR", {
          style: "currency", currency
        }).format(amount);
      });
    } catch (error) {
      console.warn("LipeX: não foi possível atualizar preços do Pass", error);
    }
  }

  function showPaymentReturnMessage() {
    const params = new URLSearchParams(window.location.search);
    const payment = params.get("payment");
    // Compra de jogo aprovada: leva direto para o tutorial (primeiros passos).
    if (payment === "success" || payment === "hotmart_success") {
      const lang = String(window.LipexI18n?.getLanguage?.() || "").startsWith("en") ? "en" : "pt";
      window.location.replace(`primeiros-passos.html?payment=${payment}&lang=${lang}`);
      return;
    }
    if (!payment || !paymentBanner) return;

    const messages = {
      success: {
        title: tr("Pagamento enviado com sucesso"),
        text: tr("O Mercado Pago confirmou o retorno. A licença é liberada pelo servidor após a confirmação final do pagamento. Atualize o LipeX Launcher em alguns instantes."),
        type: "success"
      },
      pending: {
        title: tr("Pagamento pendente"),
        text: tr("Seu pagamento ainda está em processamento. A licença será liberada automaticamente quando o provedor confirmar a aprovação."),
        type: "pending"
      },
      failure: {
        title: tr("Pagamento não concluído"),
        text: tr("A compra não foi concluída. Você pode tentar novamente quando quiser."),
        type: "error"
      },
      paddle_success: {
        title: tr("Pagamento Paddle concluído"),
        text: tr("O Paddle confirmou o checkout. A licença é liberada automaticamente pelo servidor após o webhook de pagamento. Atualize o LipeX Launcher em alguns instantes."),
        type: "success"
      },
      hotmart_success: {
        title: tr("Pagamento concluído"),
        text: tr("A Hotmart confirmou o pagamento. O jogo é adicionado à sua conta LipeX automaticamente em alguns instantes. Abra a Minha Biblioteca no launcher da LipeX Interactive Games."),
        type: "success"
      },
      paddle_pass_success: {
        title: tr("LipeX Pass assinado"),
        text: tr("O Paddle confirmou a assinatura. O acesso aos jogos incluídos será liberado automaticamente no launcher em alguns instantes."),
        type: "success"
      }
    };

    const message = messages[payment];
    if (!message) return;

    paymentBanner.innerHTML = `<strong>${message.title}</strong><span>${message.text}</span><button type="button" aria-label="${tr("Fechar aviso")}">×</button>`;
    paymentBanner.dataset.type = message.type;
    paymentBanner.hidden = false;
    paymentBanner.querySelector("button")?.addEventListener("click", () => {
      paymentBanner.hidden = true;
      const url = new URL(window.location.href);
      url.searchParams.delete("payment");
      url.searchParams.delete("session_id");
      url.searchParams.delete("transaction_id");
      window.history.replaceState({}, "", url.pathname + url.search + url.hash);
    });
  }

  // Modo do Paddle: "production" (venda real em USD) só com token público live_; "sandbox" só com test_.
  function paddleCheckoutMode() {
    const mode = String(config.PADDLE_CHECKOUT_MODE || "disabled").toLowerCase();
    if (mode === "production" && String(config.PADDLE_PRODUCTION_CLIENT_TOKEN || "").trim().startsWith("live_")) return "production";
    if (mode === "sandbox" && String(config.PADDLE_SANDBOX_CLIENT_TOKEN || "").trim().startsWith("test_")) return "sandbox";
    return "disabled";
  }

  function initializePaddleSandbox() {
    if (paddleInitialized) return true;

    const mode = paddleCheckoutMode();
    const token = String((mode === "production" ? config.PADDLE_PRODUCTION_CLIENT_TOKEN : config.PADDLE_SANDBOX_CLIENT_TOKEN) || "").trim();

    if (mode === "disabled") {
      console.error("LipeX: checkout Paddle não configurado.");
      return false;
    }
    if (!window.Paddle) {
      console.error("LipeX: Paddle.js não carregou.");
      return false;
    }

    try {
      if (mode === "sandbox") window.Paddle.Environment.set("sandbox");
      window.Paddle.Initialize({
        token,
        eventCallback(event) {
          const eventName = String(event?.name || "");

          if (eventName === "checkout.completed") {
            const transactionId = String(event?.data?.transaction_id || "");
            const isPassCheckout = activePaddleCheckoutKind === "pass";
            const url = new URL(window.location.href);
            url.searchParams.set("payment", isPassCheckout ? "paddle_pass_success" : "paddle_success");
            if (transactionId) url.searchParams.set("transaction_id", transactionId);
            window.history.replaceState({}, "", url.pathname + url.search + url.hash);
            showPaymentReturnMessage();
  loadPublicPassPrices();
            showToast(
              isPassCheckout
                ? tr("Assinatura concluída. O acesso será liberado automaticamente no launcher.")
                : tr("Pagamento concluído. A licença será liberada automaticamente no launcher."),
              "success"
            );
          }

          if (eventName === "checkout.closed" || eventName === "checkout.completed") {
            if (activePaddleCheckoutButton) {
              setLoading(activePaddleCheckoutButton, false);
              activePaddleCheckoutButton = null;
            }
            activePaddleCheckoutKind = null;
          }
        }
      });
      paddleInitialized = true;
      return true;
    } catch (error) {
      console.error("LipeX: falha ao inicializar Paddle Sandbox:", error);
      return false;
    }
  }

  if (!configReady) {
    console.warn("LipeX: SUPABASE_PUBLISHABLE_KEY ainda não foi configurada em config.js.");
  } else if (window.supabase?.createClient) {
    supabaseClient = window.supabase.createClient(
      config.SUPABASE_URL,
      config.SUPABASE_PUBLISHABLE_KEY,
      {
        auth: {
          persistSession: true,
          autoRefreshToken: true,
          detectSessionInUrl: true
        }
      }
    );
  }

  function installPasswordVisibilityToggles(root = document) {
    root.querySelectorAll('input[type="password"]').forEach((input) => {
      if (input.dataset.visibilityToggleInstalled === "true") return;
      input.dataset.visibilityToggleInstalled = "true";
      const wrap = document.createElement("span");
      wrap.className = "password-input-wrap";
      input.parentNode.insertBefore(wrap, input);
      wrap.appendChild(input);
      const button = document.createElement("button");
      button.type = "button";
      button.className = "password-visibility-toggle";
      button.setAttribute("aria-label", tr("Mostrar senha"));
      button.setAttribute("aria-pressed", "false");
      const renderEye = (visible) => {
        button.innerHTML = visible
          ? '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 3l18 18"/><path d="M10.6 10.7a2 2 0 0 0 2.7 2.7"/><path d="M9.9 4.2A10.7 10.7 0 0 1 12 4c5.2 0 8.7 4.4 9 7.5a10.8 10.8 0 0 1-2.3 4.5"/><path d="M6.2 6.2C4.3 7.5 3.2 9.5 3 11.5 3.3 14.6 6.8 19 12 19c1.4 0 2.7-.3 3.8-.8"/></svg>'
          : '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 12s3.3-6 9-6 9 6 9 6-3.3 6-9 6-9-6-9-6Z"/><circle cx="12" cy="12" r="2.5"/></svg>';
      };
      renderEye(false);
      button.addEventListener("click", () => {
        const showing = input.type === "text";
        input.type = showing ? "password" : "text";
        button.setAttribute("aria-pressed", String(!showing));
        button.setAttribute("aria-label", tr(showing ? "Mostrar senha" : "Ocultar senha"));
        renderEye(!showing);
        input.focus({ preventScroll: true });
      });
      wrap.appendChild(button);
    });
  }
  installPasswordVisibilityToggles();

  accountButton?.addEventListener("click", () => {
    if (!configReady) {
      showToast(tr("A conexão com o Supabase ainda precisa ser finalizada."), "error");
      return;
    }
    if (currentUser) {
      accountMenu.hidden = !accountMenu.hidden;
    } else {
      openAuth("login");
    }
  });

  document.addEventListener("click", (event) => {
    if (!accountMenu || !accountButton) return;
    if (!accountMenu.contains(event.target) && !accountButton.contains(event.target) && currentUser) {
      accountMenu.hidden = true;
    }
  });

  authClose?.addEventListener("click", closeAuth);
  function bindBackdropClose(modal, closeFn) {
    if (!modal) return;
    let pressStartedOnBackdrop = false;
    modal.addEventListener("pointerdown", (event) => { pressStartedOnBackdrop = event.target === modal; });
    modal.addEventListener("pointerup", (event) => {
      const shouldClose = pressStartedOnBackdrop && event.target === modal;
      pressStartedOnBackdrop = false;
      if (shouldClose) closeFn();
    });
    modal.addEventListener("pointercancel", () => { pressStartedOnBackdrop = false; });
  }
  bindBackdropClose(authModal, closeAuth);
  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape") return;
    if (accountSettingsModal?.classList.contains("open")) { closeAccountSettings(); return; }
    if (authModal?.classList.contains("open")) closeAuth();
  });

  authSwitch?.addEventListener("click", () => {
    setAuthMode(mode === "login" ? "register" : "login");
  });

  forgotPasswordButton?.addEventListener("click", () => {
    setAuthMode("forgot");
    window.setTimeout(() => emailInput?.focus(), 40);
  });

  authForm?.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (!supabaseClient) {
      setAuthFeedback(tr("A conexão com o Supabase ainda não foi configurada."), "error");
      return;
    }

    const email = emailInput.value.trim().toLowerCase();
    const password = passwordInput?.value || "";

    if (!email) {
      setAuthFeedback(tr("Informe seu e-mail."), "error");
      return;
    }
    if (mode !== "forgot" && !password) {
      setAuthFeedback(tr("Preencha e-mail e senha."), "error");
      return;
    }
    if (mode !== "forgot" && password.length < 6) {
      setAuthFeedback(tr("A senha precisa ter pelo menos 6 caracteres."), "error");
      return;
    }

    const loadingLabel = mode === "register" ? tr("Criando conta...") : mode === "forgot" ? tr("Enviando link...") : tr("Entrando...");
    setLoading(authSubmit, true, loadingLabel);
    setAuthFeedback();

    try {
      if (mode === "register") {
        const confirmPassword = authConfirmPassword?.value || "";
        const usernameRaw = String(authUsername?.value || "");
        const username = usernameRaw.trim();
        if(password !== confirmPassword){ setAuthFeedback(tr("As senhas não coincidem."), "error"); return; }
        if(usernameRaw !== username || (username && !/^[^\s\x00-\x1F\x7F]{1,24}$/u.test(username))){ setAuthFeedback(tr("O nome de usuário é opcional, pode ter até 24 caracteres e não pode conter espaços."), "error"); return; }
        if(username){ const {data:available,error:usernameError}=await supabaseClient.rpc("username_available",{p_username:username}); if(usernameError)throw usernameError; if(!available){setAuthFeedback(tr("Esse nome de usuário já está em uso."),"error");return;} }
        const redirectUrl = window.location.origin + window.location.pathname;
        const { data, error } = await supabaseClient.auth.signUp({
          email,
          password,
          options: { emailRedirectTo: redirectUrl, data: username ? {username} : {} }
        });

        if (error) throw error;

        if (data?.session) {
          updateAccountUI(data.user);
          closeAuth();
          showToast(tr("Conta criada e login realizado."), "success");
          continueDirectCheckoutIfReady();
        } else {
          setAuthFeedback(tr("Conta criada. Confira seu e-mail para confirmar o cadastro antes de entrar."), "success");
        }
      } else if (mode === "forgot") {
        const redirectUrl = new URL("reset-password.html", window.location.href).href;
        const { error } = await supabaseClient.auth.resetPasswordForEmail(email, { redirectTo: redirectUrl });
        if (error) throw error;
        setAuthFeedback(tr("Se esse e-mail estiver cadastrado, enviaremos um link de recuperação. Confira sua caixa de entrada e o spam."), "success");
      } else {
        const { data, error } = await supabaseClient.auth.signInWithPassword({ email, password });
        if (error) throw error;
        updateAccountUI(data.user);
        closeAuth();
        showToast(tr("Login realizado com sucesso."), "success");
        continueDirectCheckoutIfReady();
      }
    } catch (error) {
      console.error(error);
      const raw = String(error?.message || "");
      const message = raw.toLowerCase().includes("invalid login credentials")
        ? tr("E-mail ou senha incorretos.")
        : raw.toLowerCase().includes("already registered")
          ? tr("Esse e-mail já possui uma conta. Tente entrar.")
          : raw || tr("Não foi possível concluir a autenticação.");
      setAuthFeedback(message, "error");
    } finally {
      setLoading(authSubmit, false);
    }
  });

  settingsUsernameForm?.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (!supabaseClient || !currentUser?.id) return;
    const usernameRaw = String(settingsUsernameInput?.value || "");
    const username = usernameRaw.trim();
    if (usernameRaw !== username || (username && !/^[^\s\x00-\x1F\x7F]{1,24}$/u.test(username))) {
      setSettingsFeedback(settingsUsernameFeedback, tr("Use até 24 caracteres e não use espaços."), "error");
      return;
    }
    setLoading(settingsUsernameSave, true, tr("Salvando..."));
    setSettingsFeedback(settingsUsernameFeedback);
    try {
      if (username) {
        const { data: available, error: availableError } = await supabaseClient.rpc("username_available", { p_username: username });
        if (availableError) throw availableError;
        if (!available) throw new Error(tr("Esse nome de usuário já está em uso."));
      }
      const { error } = await supabaseClient.from("profiles").update({ username: username || null }).eq("user_id", currentUser.id);
      if (error) throw error;
      await refreshAccountIdentity(currentUser);
      setSettingsFeedback(settingsUsernameFeedback, username ? tr("Nome de usuário atualizado.") : tr("Nome de usuário removido."), "success");
      showToast(username ? tr("Nome de usuário atualizado.") : tr("Nome de usuário removido."), "success");
    } catch (error) {
      setSettingsFeedback(settingsUsernameFeedback, String(error?.message || tr("Não foi possível atualizar o nome de usuário.")), "error");
    } finally { setLoading(settingsUsernameSave, false); }
  });

  settingsPasswordRecovery?.addEventListener("click", async()=>{
    if(!currentUser?.email){setSettingsFeedback(passwordFeedback,tr("Entre na sua conta para recuperar a senha."),"error");return;}
    settingsPasswordRecovery.disabled=true;setSettingsFeedback(passwordFeedback,tr("Enviando e-mail de recuperação..."));
    try{const redirectUrl=new URL("reset-password.html",window.location.href).href;const {error}=await supabaseClient.auth.resetPasswordForEmail(currentUser.email,{redirectTo:redirectUrl});if(error)throw error;setSettingsFeedback(passwordFeedback,tr("E-mail de recuperação enviado. Confira sua caixa de entrada e o spam."),"success");}
    catch(error){setSettingsFeedback(passwordFeedback,String(error?.message||tr("Não foi possível enviar o e-mail de recuperação.")),"error");}
    finally{settingsPasswordRecovery.disabled=false;}
  });

  manageAccountButton?.addEventListener("click", openAccountSettings);
  accountSettingsClose?.addEventListener("click", closeAccountSettings);
  bindBackdropClose(accountSettingsModal, closeAccountSettings);


  passCancelButton?.addEventListener("click", () => managePassAccount("cancel_at_period_end", passCancelButton));
  passViewPlansButton?.addEventListener("click", () => {
    closeAccountSettings();
    document.querySelector("#lipex-pass")?.scrollIntoView({ behavior: "smooth", block: "start" });
  });
  passChangePlanButton?.addEventListener("click", () => {
    closeAccountSettings();
    document.querySelector("#lipex-pass")?.scrollIntoView({ behavior: "smooth", block: "start" });
  });

  showDeleteAccountButton?.addEventListener("click", () => {
    if (!deleteConfirmation) return;
    deleteConfirmation.hidden = false;
    setSettingsFeedback(deleteFeedback);
    window.setTimeout(() => deleteCurrentPasswordInput?.focus(), 40);
  });

  cancelDeleteAccountButton?.addEventListener("click", () => {
    if (deleteConfirmation) deleteConfirmation.hidden = true;
    deleteAccountForm?.reset();
    setSettingsFeedback(deleteFeedback);
  });

  changePasswordForm?.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (!supabaseClient || !currentUser?.email) return;
    const currentPassword = currentPasswordInput?.value || "";
    const newPassword = newPasswordInput?.value || "";
    const confirmPassword = confirmPasswordInput?.value || "";
    if (!currentPassword || !newPassword || !confirmPassword) { setSettingsFeedback(passwordFeedback, tr("Preencha todos os campos de senha."), "error"); return; }
    if (newPassword.length < 6) { setSettingsFeedback(passwordFeedback, tr("A nova senha precisa ter pelo menos 6 caracteres."), "error"); return; }
    if (newPassword !== confirmPassword) { setSettingsFeedback(passwordFeedback, tr("As novas senhas não coincidem."), "error"); return; }
    if (newPassword === currentPassword) { setSettingsFeedback(passwordFeedback, tr("A nova senha deve ser diferente da senha atual."), "error"); return; }
    setLoading(changePasswordButton, true, tr("Alterando senha...")); setSettingsFeedback(passwordFeedback);
    try {
      const { error: verifyError } = await supabaseClient.auth.signInWithPassword({ email: currentUser.email, password: currentPassword });
      if (verifyError) throw new Error("CURRENT_PASSWORD_INVALID");
      const { error } = await supabaseClient.auth.updateUser({ password: newPassword });
      if (error) throw error;
      changePasswordForm.reset(); setSettingsFeedback(passwordFeedback, tr("Senha alterada com sucesso."), "success"); showToast(tr("Senha alterada com sucesso."), "success");
    } catch (error) {
      console.error(error); const raw = String(error?.message || "");
      const message = raw === "CURRENT_PASSWORD_INVALID" || raw.toLowerCase().includes("invalid login credentials") ? tr("Senha atual incorreta.") : raw || tr("Não foi possível alterar a senha.");
      setSettingsFeedback(passwordFeedback, message, "error");
    } finally { setLoading(changePasswordButton, false); }
  });

  deleteAccountForm?.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (!supabaseClient || !currentUser?.email) return;
    const currentPassword = deleteCurrentPasswordInput?.value || "";
    const typed = (deleteConfirmationText?.value || "").trim().toUpperCase();
    const expected = window.LipexI18n?.getLanguage?.() === "en" ? "DELETE" : "EXCLUIR";
    if (!currentPassword) { setSettingsFeedback(deleteFeedback, tr("Preencha todos os campos de senha."), "error"); return; }
    if (typed !== expected) { setSettingsFeedback(deleteFeedback, tr("Digite EXCLUIR para confirmar."), "error"); return; }
    setLoading(deleteAccountButton, true, tr("Excluindo conta...")); setSettingsFeedback(deleteFeedback);
    try {
      const { error: verifyError } = await supabaseClient.auth.signInWithPassword({ email: currentUser.email, password: currentPassword });
      if (verifyError) throw new Error("CURRENT_PASSWORD_INVALID");
      const { data, error } = await supabaseClient.functions.invoke("delete-account", { body: { confirmation: "EXCLUIR" } });
      if (error) {
        const status = error?.context?.status; if (status === 404) throw new Error("FUNCTION_NOT_DEPLOYED");
        let serverMessage = ""; try { if (error?.context && typeof error.context.json === "function") { const parsed = await error.context.json(); serverMessage = parsed?.error || parsed?.details || ""; } } catch (_) {}
        throw new Error(serverMessage || error.message || tr("Não foi possível excluir a conta."));
      }
      if (!data?.ok) throw new Error(data?.error || tr("Não foi possível excluir a conta."));
      await supabaseClient.auth.signOut({ scope: "local" }).catch(() => {});
      closeAccountSettings(); updateAccountUI(null); showToast(tr("Sua conta foi excluída."), "success");
    } catch (error) {
      console.error(error); const raw = String(error?.message || "");
      const message = raw === "CURRENT_PASSWORD_INVALID" || raw.toLowerCase().includes("invalid login credentials") ? tr("Senha atual incorreta.") : raw === "FUNCTION_NOT_DEPLOYED" ? tr("A função de exclusão da conta ainda não foi publicada no servidor.") : raw || tr("Não foi possível excluir a conta.");
      setSettingsFeedback(deleteFeedback, message, "error");
    } finally { setLoading(deleteAccountButton, false); }
  });

  logoutButton?.addEventListener("click", async () => {
    if (!supabaseClient) return;
    await supabaseClient.auth.signOut();
    accountMenu.hidden = true;
    updateAccountUI(null);
    showToast(tr("Você saiu da conta."), "info");
  });

  document.addEventListener("click", async (event) => {
    const button = event.target.closest("[data-buy-product]");
    if (!button) return;
    event.preventDefault();

      if (!supabaseClient || !configReady) {
        showToast(tr("A conexão do site com o Supabase ainda não foi finalizada."), "error");
        return;
      }

      if (!currentUser) {
        openAuth("login");
        setAuthFeedback(tr("Entre na sua conta antes de comprar. A licença será vinculada a ela."), "info");
        return;
      }

      const productSlug = button.dataset.buyProduct;
      if (UNAVAILABLE_PRODUCTS.has(productSlug)) { showToast(tr("Indisponível no momento"), "info"); return; }
      setLoading(button, true, tr("Abrindo checkout..."));

      try {
        await submitAffiliateRef(currentUser);
        const selectedCurrency = window.LipexCurrency?.getCurrency?.() || "BRL";
        const usdProvider = window.LipexCurrency?.getUsdProvider?.() || "paddle";
        const isHotmart = selectedCurrency === "USD" && usdProvider === "hotmart";
        const isPaddle = selectedCurrency === "USD" && !isHotmart;
        const checkoutFunction = isHotmart
          ? "create-checkout-hotmart"
          : isPaddle
          ? (paddleCheckoutMode() === "production" ? "create-checkout-paddle-prod" : "create-checkout-paddle")
          : "create-checkout-prod";

        if (isPaddle && !initializePaddleSandbox()) {
          throw new Error(
            tr("O pagamento internacional ainda não está disponível nesta página.")
          );
        }

        const { data, error } = await supabaseClient.functions.invoke(
          checkoutFunction,
          { body: { product_slug: productSlug } }
        );

        if (error) {
          const context = error?.context;
          let serverMessage = "";
          try {
            if (context && typeof context.json === "function") {
              const parsed = await context.json();
              serverMessage = parsed?.error || parsed?.details || "";
            }
          } catch (_) {}
          throw new Error(serverMessage || error.message || tr("Falha ao criar checkout."));
        }

        if (isPaddle) {
          const transactionId = String(data?.transaction_id || "");
          if (!transactionId.startsWith("txn_")) {
            throw new Error(data?.error || tr("O Paddle não retornou uma transação válida."));
          }

          activePaddleCheckoutButton = button;
          activePaddleCheckoutKind = "game";
          window.Paddle.Checkout.open({
            transactionId,
            settings: {
              displayMode: "overlay",
              theme: "dark",
              locale: window.LipexI18n?.getLanguage?.() === "en" ? "en" : "pt"
            }
          });
          return;
        }

        if (!data?.checkout_url) {
          throw new Error(data?.error || tr("O checkout não retornou uma URL válida."));
        }

        window.location.assign(data.checkout_url);
      } catch (error) {
        console.error(error);
        const message = String(error?.message || tr("Não foi possível abrir o checkout."));
        showToast(message, message.includes("biblioteca") ? "info" : "error");
        setLoading(button, false);
      }

  });


  async function openPassCheckout(plan, currency, button) {
    const isBrl = currency === "BRL";
    if (!isBrl && (paddleCheckoutMode() !== "sandbox" || !initializePaddleSandbox())) throw new Error(tr("O checkout do LipeX Pass ainda não está disponível nesta página."));
    setLoading(button, true, tr("Abrindo checkout..."));
    const functionName = isBrl ? "create-checkout-mercadopago-pass-test" : "create-checkout-paddle-pass";
    const { data, error } = await supabaseClient.functions.invoke(functionName, { body: { plan } });
    if (error) {
      const context = error?.context;
      let serverMessage = "";
      try { if (context && typeof context.json === "function") { const parsed = await context.json(); serverMessage = parsed?.error || parsed?.details || ""; } } catch (_) {}
      throw new Error(serverMessage || error.message || tr("Falha ao criar checkout."));
    }
    if (isBrl) {
      const url = String(data?.checkout_url || "");
      if (!url.startsWith("https://")) throw new Error(data?.error || tr("O Mercado Pago não retornou um checkout válido."));
      window.location.assign(url);
      return;
    }
    const transactionId = String(data?.transaction_id || "");
    if (!transactionId.startsWith("txn_")) throw new Error(data?.error || tr("O Paddle não retornou uma transação válida."));
    activePaddleCheckoutButton = button;
    activePaddleCheckoutKind = "pass";
    window.Paddle.Checkout.open({ transactionId, settings: { displayMode: "overlay", theme: "dark", locale: window.LipexI18n?.getLanguage?.() === "en" ? "en" : "pt" } });
  }

  document.addEventListener("click", async (event) => {
    const button = event.target.closest("[data-pass-plan]");
    if (!button) return;
    event.preventDefault();
    if (!supabaseClient || !configReady) { showToast(tr("A conexão do site com o Supabase ainda não foi finalizada."), "error"); return; }
    const plan = String(button.dataset.passPlan || "").toLowerCase();
    if (!["monthly", "annual"].includes(plan)) return;
    if (button.closest(".lipex-pass-card")?.dataset.planAvailable === "false" || button.closest(".lipex-pass-card")?.hidden) {
      showToast(tr("Este plano do LipeX Pass está temporariamente indisponível para novas assinaturas."), "info");
      return;
    }
    if (!currentUser) { pendingPassPlan = plan; openAuth("login"); setAuthFeedback(tr("Entre na sua conta antes de assinar. O LipeX Pass será vinculado a ela."), "info"); return; }

    const selectedCurrency = String(pendingPassCurrency || window.LipexCurrency?.getCurrency?.() || "BRL").toUpperCase() === "USD" ? "USD" : "BRL";
    pendingPassCurrency = null;
    setLoading(button, true, tr("Verificando assinatura..."));
    try {
      const statusData = await callAuthedEdgeFunction("get-lipex-pass-status-test", {});
      const existing = statusData?.primary || null;
      currentPassPendingCheckout = statusData?.pending_checkout || null;
      const existingStatus = String(existing?.status || "").toLowerCase();
      if (existing && existingStatus === "paused") {
        throw new Error(tr("Você já possui um LipeX Pass pausado. Reative ou cancele a assinatura existente antes de iniciar outra cobrança."));
      }

      const pending = currentPassPendingCheckout;
      if (pending) {
        const pendingCurrency = pendingCheckoutCurrency(pending);
        const pendingPlan = String(pending?.plan || "").toLowerCase();
        const samePendingTarget = pendingCurrency === selectedCurrency && pendingPlan === plan;
        if (samePendingTarget) {
          setLoading(button, true, msg("Continuando checkout...", "Continuing checkout..."));
          await openPassCheckout(plan, selectedCurrency, button);
          return;
        }
        const replaceConfirmed = await openLipexConfirm({
          title: msg("Substituir checkout pendente?", "Replace pending checkout?"),
          intro: msg("Você ainda não pagou a tentativa anterior. Ela pode ser substituída agora sem alterar sua assinatura atual.", "You have not paid the previous attempt. It can be replaced now without changing your current subscription."),
          currentPlan: passPlanLabel(pendingPlan),
          currentProvider: passProviderLabel(pending?.provider),
          currentPrice: passMoney(pending?.amount, pendingCurrency, pendingPlan),
          targetPlan: passPlanLabel(plan),
          targetProvider: selectedCurrency === "USD" ? "Paddle" : "Mercado Pago",
          targetPrice: "—",
          impactHtml: msg("<strong>O checkout anterior será cancelado/substituído.</strong> Nenhuma assinatura já paga perde a renovação por causa desta ação. Somente um novo plano confirmado como ativo pode concluir uma troca de provedor.", "<strong>The previous checkout will be canceled/replaced.</strong> No paid subscription loses renewal because of this action. Only a new plan confirmed active can complete a provider switch."),
          confirmText: msg("Substituir checkout", "Replace checkout")
        });
        if (!replaceConfirmed) return;
      }

      const preview = await callAuthedEdgeFunction("prepare-lipex-pass-switch", { action: "preview", target_plan: plan, target_currency: selectedCurrency });
      if (preview?.mode === "continue_pending_checkout") {
        await openPassCheckout(plan, selectedCurrency, button);
        return;
      }
      if (preview?.mode === "replace_pending_checkout") {
        setLoading(button, true, msg("Substituindo checkout...", "Replacing checkout..."));
        await callAuthedEdgeFunction("prepare-lipex-pass-switch", { action: "commit", target_plan: plan, target_currency: selectedCurrency });
        currentPassPendingCheckout = null;
        await openPassCheckout(plan, selectedCurrency, button);
        return;
      }
      if (preview?.mode === "new_subscription") {
        await openPassCheckout(plan, selectedCurrency, button);
        return;
      }
      if (preview?.mode === "unchanged") {
        throw new Error(tr("Você já possui este LipeX Pass ativo neste provedor e moeda."));
      }

      const currentPrice = passMoney(preview?.current_amount, preview?.current_currency, preview?.current_plan);
      const targetPrice = passMoney(preview?.target_amount, preview?.target_currency, preview?.target_plan);
      const currentProvider = passProviderLabel(preview?.current_provider);
      const targetProvider = passProviderLabel(preview?.target_provider);
      const accessUntil = formatPassDate(preview?.access_until);
      const providerChanges = String(preview?.current_provider) !== String(preview?.target_provider);
      const immediateCharge = Boolean(preview?.immediate_charge);
      const impact = msg(`<strong>${providerChanges ? `O provedor mudará de ${currentProvider} para ${targetProvider} somente se o novo checkout for pago.` : `A assinatura será substituída no ${targetProvider} somente após a confirmação do novo pagamento.`}</strong> Apenas abrir ou fechar o checkout <strong>não altera a renovação atual</strong>. O novo plano exige um checkout real e pode cobrar o valor do novo período imediatamente. Depois que o novo plano for ativado, a LipeX encerra a próxima renovação do plano antigo para evitar duas cobranças recorrentes. Seu acesso atual permanece protegido.`, `<strong>${providerChanges ? `The provider will change from ${currentProvider} to ${targetProvider} only if the new checkout is paid.` : `The subscription will be replaced on ${targetProvider} only after the new payment is confirmed.`}</strong> Merely opening or closing checkout <strong>does not change your current renewal</strong>. The new plan requires a real checkout and may charge the new billing period immediately. Once the new plan activates, LipeX stops the next renewal on the old plan to prevent two recurring charges. Your current access remains protected.`);

      const confirmed = await openLipexConfirm({
        title: msg("Confirmar alteração do LipeX Pass", "Confirm LipeX Pass change"),
        intro: msg("Confira o plano, moeda e provedor antes de continuar.", "Review the plan, currency, and provider before continuing."),
        currentPlan: passPlanLabel(preview?.current_plan), currentProvider, currentPrice,
        targetPlan: passPlanLabel(preview?.target_plan), targetProvider, targetPrice,
        impactHtml: impact,
        confirmText: msg("Continuar para checkout", "Continue to checkout")
      });
      if (!confirmed) return;

      setLoading(button, true, tr("Preparando troca..."));
      await callAuthedEdgeFunction("prepare-lipex-pass-switch", { action: "commit", target_plan: plan, target_currency: selectedCurrency });
      await openPassCheckout(plan, selectedCurrency, button);
    } catch (error) {
      console.error(error);
      const message = String(error?.message || tr("Não foi possível abrir o checkout."));
      showToast(message, /já possui|already|renovação|renewal|pausad|pending|aguardando/i.test(message) ? "info" : "error");
    } finally {
      if (activePaddleCheckoutButton !== button) setLoading(button, false);
    }
  });



  document.addEventListener("click", (event) => {
    const card = event.target.closest("[data-product-page]");
    if (!card || event.target.closest("a,button,input,select,textarea")) return;
    const target = card.dataset.productPage;
    if (target) window.location.assign(target);
  });

  document.addEventListener("keydown", (event) => {
    if (event.key !== "Enter" && event.key !== " ") return;
    const card = event.target.closest?.("[data-product-page]");
    if (!card) return;
    event.preventDefault();
    const target = card.dataset.productPage;
    if (target) window.location.assign(target);
  });

  window.addEventListener("lipex:siteconfigapplied", () => {
    continueDirectCheckoutIfReady();
  });


  const productMainImage = document.querySelector("#product-main-image");
  const productThumbs = [...document.querySelectorAll("[data-gallery-image]")];
  productThumbs.forEach((button) => {
    button.addEventListener("click", () => {
      if (!productMainImage) return;
      const nextSrc = button.dataset.galleryImage;
      const nextAlt = button.dataset.galleryAlt || productMainImage.alt;
      if (!nextSrc) return;
      productMainImage.src = nextSrc;
      productMainImage.alt = nextAlt;
      productThumbs.forEach((thumb) => thumb.classList.toggle("active", thumb === button));
    });
  });

  const siteHeader = document.querySelector(".site-header");
  const syncHeaderScrollState = () => {
    if (!siteHeader) return;
    siteHeader.classList.toggle("scrolled", window.scrollY > 18);
  };
  syncHeaderScrollState();
  window.addEventListener("scroll", syncHeaderScrollState, { passive: true });

  window.addEventListener("lipex:languagechange", () => {
    setAuthMode(mode);
    updateAccountUI(currentUser);
    if (accountSettingsModal?.classList.contains("open") && currentUser) {
      refreshPassAccount({ sync: false }).catch(() => {});
    }
  });

  window.addEventListener("lipex:currencychange", () => {
    updatePassPlanButtons(currentPassAccountSubscription, currentPassPendingCheckout);
  });

  async function consumeLauncherHandoff() {
    if (!supabaseClient) return { handled: false, ok: false };
    const rawHash = String(window.location.hash || "").replace(/^#/, "");
    const hashParams = new URLSearchParams(rawHash);
    const tokenHash = String(hashParams.get("handoff") || "");
    const expectedUserId = String(hashParams.get("uid") || "");
    if (!tokenHash) { launcherHandoffExpected = false; return { handled: false, ok: false }; }
    launcherHandoffExpected = true;
    launcherHandoffInFlight = true;
    try {
      // A launcher handoff always wins over an old browser session.
      await supabaseClient.auth.signOut({ scope: "local" }).catch(() => {});
      const { data, error } = await supabaseClient.auth.verifyOtp({ token_hash: tokenHash, type: "email" });
      if (error) throw error;
      const actualUserId = String(data?.user?.id || data?.session?.user?.id || "");
      if (!actualUserId || actualUserId !== expectedUserId) {
        await supabaseClient.auth.signOut({ scope: "local" }).catch(() => {});
        throw new Error("ACCOUNT_HANDOFF_MISMATCH");
      }
      const clean = new URL(window.location.href);
      clean.hash = "lipex-pass";
      window.history.replaceState({}, "", clean.pathname + clean.search + clean.hash);
      launcherHandoffExpected = false;
      return { handled: true, ok: true, user: data?.user || data?.session?.user || null };
    } catch (error) {
      console.error("LipeX launcher→site handoff:", error);
      const clean = new URL(window.location.href); clean.hash = "lipex-pass";
      window.history.replaceState({}, "", clean.pathname + clean.search + clean.hash);
      showToast(tr("Não foi possível confirmar no site a mesma conta usada no launcher. Entre novamente antes de comprar."), "error");
      launcherHandoffExpected = false;
      return { handled: true, ok: false };
    } finally {
      launcherHandoffInFlight = false;
    }
  }

  async function initializeAuth() {
    showPaymentReturnMessage();
    if (!supabaseClient) {
      updateAccountUI(null);
      return;
    }

    const handoff = await consumeLauncherHandoff();
    if (handoff?.ok && authModal?.classList.contains("open")) closeAuth();
    const { data } = await supabaseClient.auth.getSession();
    updateAccountUI(data?.session?.user || null);
    if (currentUser) {
      await syncMercadoPagoPassIfNeeded();
      await refreshPassAccount({ sync: false }).catch(() => null);
    } else {
      renderPassAccount(null);
    }
    continueDirectCheckoutIfReady();

    supabaseClient.auth.onAuthStateChange((event, session) => {
      updateAccountUI(session?.user || null);
      if (session?.user) {
        if (event === "SIGNED_IN" || event === "USER_UPDATED") {
          syncMercadoPagoPassIfNeeded().then(() => refreshPassAccount({ sync: false })).catch(() => {});
        }
        continueDirectCheckoutIfReady();
      }
    });
  }

  function initSiteAnimations() {
    if (document.getElementById('lipex-motion-bootstrap-v0133')) return;
    const reduceMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
    const groups = [
      ['.hero-copy > *', 'motion-up', 75],
      ['#inicio .community-hub', 'motion-right', 0],
      ['#recursos .section-label, #como-funciona .section-heading, #jogos .section-heading, #lipex-pass .section-heading, #comunidade .section-heading, .faq-section .section-heading', 'motion-clip', 0],
      ['#recursos .feature-card', 'motion-up', 85],
      ['#como-funciona .step', 'motion-up', 95],
      ['#jogos .game-card', 'motion-scale', 105],
      ['#lipex-pass .lipex-pass-card', 'motion-up', 115],
      ['#comunidade .social-card:nth-child(odd)', 'motion-left', 90],
      ['#comunidade .social-card:nth-child(even)', 'motion-right', 90],
      ['.faq-section details', 'motion-up', 70],
      ['.footer > *', 'motion-up', 65],
    ];
    const revealTargets = [];
    for (const [selector, motion, stagger] of groups) {
      [...document.querySelectorAll(selector)].forEach((el, index) => {
        if (el.dataset.motionBound === '1') return;
        el.dataset.motionBound = '1';
        el.classList.add('site-motion', motion);
        el.style.setProperty('--motion-delay', `${Math.min(index, 6) * stagger}ms`);
        revealTargets.push(el);
      });
    }

    // Decorative background lights move independently from the content. This is
    // intentionally subtle: the page feels alive without looking like a template.
    const armAnimations = () => {
      document.body.classList.add('site-motion-ready');
      if (reduceMotion || !('IntersectionObserver' in window)) {
        revealTargets.forEach(el => el.classList.add('is-visible'));
        return;
      }

      // Paint the hidden state for one complete frame before observing. Some
      // browsers otherwise coalesce hidden + visible into a single paint, which
      // makes the page look static even though the transition rules exist.
      requestAnimationFrame(() => {
        const observer = new IntersectionObserver((entries) => {
          for (const entry of entries) {
            if (!entry.isIntersecting) continue;
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        }, { threshold: .13, rootMargin: '0px 0px -9% 0px' });
        revealTargets.forEach(el => observer.observe(el));
      });
    };
    requestAnimationFrame(armAnimations);

    // A tiny scroll-linked drift in the hero gives the same "the page is moving
    // with me" feeling as modern product sites, but is capped to avoid nausea.
    const heroPanel = document.querySelector('#inicio .community-hub');
    const heroCopy = document.querySelector('.hero-copy');
    let ticking = false;
    const updateHeroDrift = () => {
      ticking = false;
      const y = Math.max(0, Math.min(window.scrollY || 0, 720));
      const progress = y / 720;
      if (heroPanel) heroPanel.style.setProperty('--scroll-drift', `${Math.round(progress * 18)}px`);
      if (heroCopy) heroCopy.style.setProperty('--scroll-drift', `${Math.round(progress * 10)}px`);
    };
    window.addEventListener('scroll', () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(updateHeroDrift);
    }, { passive: true });
    updateHeroDrift();
  }

  initSiteAnimations();
  initializeAuth();
  // Antes só era chamada após um checkout Paddle concluído; sem isto o site nunca lia a disponibilidade dos planos.
  loadPublicPassPrices();
})();
