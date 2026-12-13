www/monetization.js
/* =====================================================================
   monetization.js  —  AdMob (intersticial + recompensado) e
   Google Play Billing (remove_ads, starter_pack) para o Pérolas.

   - Dentro do app Android (Capacitor): usa os plugins nativos.
   - No navegador (sem Capacitor): NÃO quebra. Anúncio premiado vira uma
     simulação de 3 s, intersticial é ignorado e compras avisam que só
     funcionam no app.
   - Enquanto um anúncio está aberto, chama GameHooks.pause('ad') para
     parar o loop do Canvas e suspender o WebAudio; ao fechar, retoma.
   ===================================================================== */
(function () {
  'use strict';

  /* ---------------------------- CONFIGURAÇÃO --------------------------- */
  var CFG = {
    testMode: true, // IDs de teste oficiais do Google. Troque antes de publicar.
    // ID do APP (só referência: o valor real vai no AndroidManifest,
    // escrito pelo scripts/patch-android.js).
    admobAppId: 'ca-app-pub-3940256099942544~3347511713',
    units: {
      interstitial: 'ca-app-pub-3940256099942544/1033173712',
      rewarded: 'ca-app-pub-3940256099942544/5224354917'
    },
    products: {
      remove_ads: { consumable: false },   // não consumível
      starter_pack: { consumable: true }   // consumível
    },
    interstitial: {
      firstAfterRuns: 2,   // primeira vez após a 2ª partida
      everyRuns: 3,        // depois, a cada 3 partidas
      minGapMs: 120000     // e no mínimo 2 min entre anúncios
    },
    adWatchdogMs: 180000   // segurança: se um anúncio "travar", retoma o jogo
  };

  /* ------------------------------ ESTADO ------------------------------- */
  var KEY = 'perolas_monetization';
  var state = { removeAds: false, starterCount: 0, processed: [], runs: 0, lastInterstitial: 0 };

  function load() {
    try {
      var d = JSON.parse(localStorage.getItem(KEY) || '{}') || {};
      for (var k in state) if (d[k] !== undefined) state[k] = d[k];
    } catch (e) { /* localStorage indisponível: segue em memória */ }
  }
  function persist() {
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { /* ignora */ }
  }
  load();

  /* --------------------------- DETECÇÃO NATIVA ------------------------- */
  var cap = window.Capacitor;
  var isNative = false;
  try {
    isNative = !!(cap && typeof cap.isNativePlatform === 'function' && cap.isNativePlatform() &&
      typeof cap.getPlatform === 'function' && cap.getPlatform() === 'android');
  } catch (e) { isNative = false; }
  var plugins = (isNative && cap.Plugins) || {};
  var AdMob = plugins.AdMob || null;
  var Billing = plugins.NativePurchases || null;

  /* ------------------------------ EVENTOS ------------------------------ */
  var handlers = {};
  function on(evt, fn) { (handlers[evt] = handlers[evt] || []).push(fn); }
  function emit(evt, arg) {
    (handlers[evt] || []).forEach(function (fn) { try { fn(arg); } catch (e) { console.warn('[monetization]', e); } });
  }

  /* --------------------- PAUSA DO JOGO ENQUANTO HÁ ANÚNCIO -------------- */
  var adOpen = false, watchdog = null;
  function openAd() {
    if (!adOpen) {
      adOpen = true;
      try { if (window.GameHooks) window.GameHooks.pause('ad'); } catch (e) { /* ignora */ }
    }
    clearTimeout(watchdog);
    watchdog = setTimeout(closeAd, CFG.adWatchdogMs);
  }
  function closeAd() {
    clearTimeout(watchdog);
    if (!adOpen) return;
    adOpen = false;
    try { if (window.GameHooks) window.GameHooks.resume('ad'); } catch (e) { /* ignora */ }
  }

  /* ------------------------------ ANÚNCIOS ----------------------------- */
  var ready = false, listenersSet = false;
  var intReady = false, intLoading = false;
  var rv = null; // sessão do anúncio recompensado em andamento

  function listen(evt, fn) {
    try { var p = AdMob.addListener(evt, fn); if (p && p.catch) p.catch(function () {}); } catch (e) { /* ignora */ }
  }

  function setupAdListeners() {
    if (listenersSet || !AdMob) return;
    listenersSet = true;
    listen('interstitialAdShowed', function () { openAd(); });
    listen('interstitialAdDismissed', function () { intReady = false; closeAd(); prepareInterstitial(); });
    listen('interstitialAdFailedToShow', function () { intReady = false; closeAd(); });
    listen('interstitialAdFailedToLoad', function () { intReady = false; });
    listen('onRewardedVideoAdShowed', function () { openAd(); });
    listen('onRewardedVideoAdReward', function () { if (rv) rv.got = true; });
    listen('onRewardedVideoAdDismissed', function () { if (rv) rv.finish(rv.got); else closeAd(); });
    listen('onRewardedVideoAdFailedToShow', function () { if (rv) rv.finish(false); else closeAd(); });
  }

  function prepareInterstitial() {
    if (!AdMob || state.removeAds || intLoading || intReady) return Promise.resolve();
    intLoading = true;
    return Promise.resolve()
      .then(function () { return AdMob.prepareInterstitial({ adId: CFG.units.interstitial, isTesting: CFG.testMode }); })
      .then(function () { intReady = true; })
      .catch(function () { intReady = false; })
      .then(function () { intLoading = false; });
  }

  // Chamado pelo jogo ao fim de cada partida.
  function onGameOver() {
    state.runs++; persist();
    var c = CFG.interstitial;
    if (state.removeAds || !isNative || !AdMob || !ready) return Promise.resolve(false);
    if (adOpen || rv) return Promise.resolve(false);
    if (state.runs < c.firstAfterRuns) return Promise.resolve(false);
    if ((state.runs - c.firstAfterRuns) % c.everyRuns !== 0) return Promise.resolve(false);
    if (Date.now() - state.lastInterstitial < c.minGapMs) return Promise.resolve(false);
    if (!intReady) { prepareInterstitial(); return Promise.resolve(false); }
    openAd(); // pausa ANTES de mostrar
    state.lastInterstitial = Date.now(); persist();
    intReady = false;
    return Promise.resolve()
      .then(function () { return AdMob.showInterstitial(); })
      .then(function () { return true; }) // o jogo retoma no evento "Dismissed"
      .catch(function () { closeAd(); return false; });
  }

  // Devolve Promise<boolean>: true = usuário ganhou a recompensa.
  function showRewarded() {
    if (adOpen || rv) return Promise.resolve(false);
    if (!isNative || !AdMob) return fakeRewarded(); // fallback no navegador
    return new Promise(function (resolve) {
      var done = false;
      rv = {
        got: false,
        finish: function (ok) {
          if (done) return;
          done = true; rv = null;
          closeAd();
          resolve(!!ok);
        }
      };
      Promise.resolve()
        .then(function () { return AdMob.prepareRewardVideoAd({ adId: CFG.units.rewarded, isTesting: CFG.testMode }); })
        .then(function () { openAd(); return AdMob.showRewardVideoAd(); })
        .then(function (r) { if (rv) rv.got = true; /* recompensa ganha; aguarda o fechamento */ })
        .catch(function () { if (rv) rv.finish(rv.got); });
      // segurança: se nada acontecer, libera
      setTimeout(function () { if (rv && !done) rv.finish(rv.got); }, CFG.adWatchdogMs + 5000);
    });
  }

  // Simulação para quando o jogo é aberto no navegador do celular.
  function fakeRewarded() {
    return new Promise(function (resolve) {
      openAd();
      var box = document.createElement('div');
      box.style.cssText = 'position:fixed;inset:0;z-index:99999;background:rgba(0,0,0,.88);color:#fff;' +
        'display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;' +
        'font:600 18px "Trebuchet MS",sans-serif;text-align:center;padding:24px';
      var msg = document.createElement('div');
      var ok = document.createElement('button');
      var no = document.createElement('button');
      var base = 'border:0;border-radius:12px;padding:12px 22px;font:700 16px inherit;font-family:inherit;';
      ok.style.cssText = base + 'background:#35ffc8;color:#06173f;opacity:.4';
      no.style.cssText = base + 'background:rgba(255,255,255,.18);color:#fff';
      ok.disabled = true; ok.textContent = 'Fechar e receber'; no.textContent = 'Cancelar';
      box.appendChild(msg); box.appendChild(ok); box.appendChild(no);
      document.body.appendChild(box);
      var left = 3;
      msg.textContent = 'Anúncio de teste (navegador)\nrecompensa em ' + left + 's';
      msg.style.whiteSpace = 'pre-line';
      var iv = setInterval(function () {
        left--;
        if (left > 0) { msg.textContent = 'Anúncio de teste (navegador)\nrecompensa em ' + left + 's'; return; }
        clearInterval(iv);
        msg.textContent = 'Anúncio de teste (navegador)\nPronto!';
        ok.disabled = false; ok.style.opacity = '1';
      }, 1000);
      function end(r) { clearInterval(iv); box.remove(); closeAd(); resolve(r); }
      ok.onclick = function () { end(true); };
      no.onclick = function () { end(false); };
    });
  }

  /* ------------------------------- COMPRAS ----------------------------- */
  var billingOk = false, prices = {};

  // Registra a compra uma única vez (evita crédito duplicado).
  function grant(id, tx) {
    var token = (tx && (tx.purchaseToken || tx.transactionId || tx.orderId)) || ('local-' + id + '-' + Date.now());
    if (state.processed.indexOf(token) !== -1) return false;
    state.processed.push(token);
    if (state.processed.length > 60) state.processed.shift();
    if (id === 'remove_ads') state.removeAds = true;
    if (id === 'starter_pack') state.starterCount++;
    persist();
    emit('granted', id);
    return true;
  }

  function purchase(id) {
    var def = CFG.products[id];
    if (!def) return Promise.resolve({ ok: false, reason: 'unknown' });
    if (id === 'remove_ads' && state.removeAds) return Promise.resolve({ ok: true, already: true });
    if (!isNative || !Billing || !billingOk) return Promise.resolve({ ok: false, reason: 'unsupported' });
    return Promise.resolve()
      .then(function () {
        return Billing.purchaseProduct({
          productIdentifier: id,
          productType: 'inapp',
          isConsumable: def.consumable,
          quantity: 1
        });
      })
      .then(function (tx) { grant(id, tx); return { ok: true }; })
      .catch(function (e) {
        var m = String((e && (e.message || e.code)) || '').toLowerCase();
        return { ok: false, reason: /cancel|user/.test(m) ? 'cancelled' : 'error', error: e };
      });
  }

  // Recupera compras (reinstalação, app fechado no meio da compra etc.).
  function syncPurchases() {
    if (!isNative || !Billing || !billingOk) return Promise.resolve();
    return Promise.resolve()
      .then(function () { return Billing.getPurchases({ productType: 'inapp' }); })
      .then(function (res) {
        var list = (res && res.purchases) || [];
        var chain = Promise.resolve();
        list.forEach(function (p) {
          var id = p.productIdentifier, st = String(p.purchaseState || '').toLowerCase();
          if (!CFG.products[id] || st.indexOf('pend') !== -1) return;
          if (id === 'remove_ads') {
            if (!state.removeAds) grant(id, p);
          } else if (id === 'starter_pack' && p.purchaseToken) {
            grant(id, p); // só credita se esse token ainda não foi processado
            chain = chain.then(function () { return Billing.consumePurchase({ purchaseToken: p.purchaseToken }); })
              .catch(function () {});
          }
        });
        return chain;
      })
      .catch(function () {});
  }

  function restore() { return syncPurchases().then(function () { return { removeAds: state.removeAds }; }); }
  function price(id) { return prices[id] || ''; }

  /* ----------------------------- INICIALIZAÇÃO ------------------------- */
  var initPromise = null;
  function init() {
    if (initPromise) return initPromise;
    initPromise = Promise.resolve().then(function () {
      if (!isNative) { ready = true; return; }
      var steps = [];

      if (AdMob) {
        steps.push(
          Promise.resolve()
            .then(function () { return AdMob.requestConsentInfo({ tagForUnderAgeOfConsent: false }); })
            .then(function (info) {
              if (info && info.isConsentFormAvailable && info.status === 'REQUIRED') return AdMob.showConsentForm();
            })
            .catch(function () { /* sem consentimento: segue (anúncios não personalizados) */ })
            .then(function () { return AdMob.initialize({ initializeForTesting: CFG.testMode }); })
            .then(function () { setupAdListeners(); return prepareInterstitial(); })
            .catch(function (e) { console.warn('[monetization] AdMob indisponível', e); })
        );
      }

      if (Billing) {
        steps.push(
          Promise.resolve()
            .then(function () { return Billing.isBillingSupported(); })
            .then(function (r) {
              billingOk = !!(r && r.isBillingSupported);
              if (!billingOk) return;
              return Billing.getProducts({ productIdentifiers: Object.keys(CFG.products), productType: 'inapp' })
                .then(function (res) {
                  ((res && res.products) || []).forEach(function (p) { prices[p.identifier] = p.priceString; });
                })
                .catch(function () {})
                .then(syncPurchases);
            })
            .catch(function (e) { console.warn('[monetization] Billing indisponível', e); })
        );
      }

      return Promise.all(steps).then(function () { ready = true; });
    }).catch(function () { ready = true; });
    return initPromise;
  }

  /* ------------------------------- API PÚBLICA ------------------------- */
  window.Monetization = {
    isNative: isNative,
    state: state,
    config: CFG,
    init: init,
    on: on,
    price: price,
    purchase: purchase,
    restore: restore,
    showRewarded: showRewarded,
    onGameOver: onGameOver
  };
})(); 
