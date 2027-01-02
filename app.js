'use strict';

(() => {
  const isNodeCjs = typeof module !== 'undefined' && typeof require === 'function';
  const calcMod = isNodeCjs
    ? require('./calc.js')
    : (typeof NoFrikortCalc !== 'undefined' ? NoFrikortCalc : null);
  const CK = isNodeCjs
    ? require('./calc-kit.js')
    : (typeof CalculatorKit !== 'undefined' ? CalculatorKit : null);

  if (!calcMod || !CK) {
    throw new Error('NoFrikortCalc (calc.js) and CalculatorKit (calc-kit.js) must be loaded before app.js');
  }

  const {
    LAW_META,
    todayIsoInOslo,
    isLawReviewDue,
    CAP_ORE,
    BLAA_CAP_ORE,
    MAX_MONEY_ORE,
    VALID_AGE_BANDS,
    VALID_SERVICE_PERIODS,
    VALID_PAYMENT_MODES,
    VALID_BOOL_FLAGS,
    MONEY_FIELD_DEFS,
    INT_FIELD_BOUNDS,
    DEFAULT_STATE,
    SCENARIO_PRESETS,
    formatOreForInput,
    fmtNokOre,
    parseNokOreStrict,
    parseIntStrict,
    normalizeStateRuntime,
    encodeScenarioHash,
    parseScenarioHash,
    parseScenarioHashStatus,
    computeNoFrikort,
    evaluateRuntimeWithDrafts
  } = calcMod;

  if (typeof document !== 'undefined') {
    const el = id => document.getElementById(id);

    const OPTIN_KEY = 'no-frikort.storageOptIn';
    const OPTIN_GEN_KEY = 'no-frikort.storageOptInGen';
    const STORAGE_V2_KEY = 'no-frikort.state.v2';
    const STORAGE_V1_KEY = 'no-frikort.state.v1';
    const STORAGE_MIRROR_KEY = 'no-frikort.state.v2.mirror';
    const LANG_KEY = 'no-frikort.language';

    const DERIVED_OUTPUT_IDS = Object.freeze([
      'heroTotalOut', 'heroSubOut',
      'barQualVal', 'barCapVal', 'barRefundVal', 'barNonQualVal',
      'kpiCapOut', 'kpiCapSub',
      'kpiRefundOut', 'kpiRefundSub',
      'kpiWaivedOut', 'kpiWaivedSub',
      'kpiGrandOut', 'kpiGrandSub',
      'rowGpOut', 'rowHospitalOut', 'rowMentalPhysioOut',
      'rowBlaaOut', 'rowExemptOut', 'rowNonQualOut',
      'traceRuleVal'
    ]);

    const schemaSpec = {
      ageBand: { type: 'enum', options: [...VALID_AGE_BANDS], default: DEFAULT_STATE.ageBand },
      servicePeriod: { type: 'enum', options: [...VALID_SERVICE_PERIODS], default: DEFAULT_STATE.servicePeriod },
      newVisitsPaymentMode: { type: 'enum', options: [...VALID_PAYMENT_MODES], default: DEFAULT_STATE.newVisitsPaymentMode },
      isMinstepensjonist: { type: 'enum', options: [...VALID_BOOL_FLAGS], default: DEFAULT_STATE.isMinstepensjonist },
      yrkesskadeExempt: { type: 'enum', options: [...VALID_BOOL_FLAGS], default: DEFAULT_STATE.yrkesskadeExempt },
      alreadyHoldsFrikort: { type: 'enum', options: [...VALID_BOOL_FLAGS], default: DEFAULT_STATE.alreadyHoldsFrikort }
    };
    for (const [k, [min, max]] of Object.entries(INT_FIELD_BOUNDS)) {
      schemaSpec[k] = { type: 'int', min, max, default: DEFAULT_STATE[k] };
    }
    for (const [oreKey] of MONEY_FIELD_DEFS) {
      schemaSpec[oreKey] = { type: 'int', min: 0, max: MAX_MONEY_ORE, default: DEFAULT_STATE[oreKey], v2String: true };
    }
    const stateSchema = CK.createStrictStateSchema(schemaSpec);

    let currentLang = (typeof detectLanguage === 'function' ? detectLanguage() : 'nb') || 'nb';
    let storageOptIn = false;
    let optInGen = null;
    let storageCorruptError = false;
    let corruptSeenGen = null;
    let storageBannerMode = 'none'; // 'none' | 'corrupt' | 'conflict'
    let shareIncludeScenario = false;
    let state = { ...DEFAULT_STATE };
    let drafts = {};
    let editingDomId = null;
    let activeHashError = null;
    let lastValidResult = null;
    let toastUndoSnapshot = null;
    let toastTimer = null;

    function t(key) {
      if (typeof messages !== 'undefined') {
        const dict = messages[currentLang] || messages.nb || messages.en || {};
        if (dict[key] !== undefined) return dict[key];
        if (messages.en && messages.en[key] !== undefined) return messages.en[key];
      }
      return key;
    }

    function applyTranslations() {
      document.documentElement.lang = currentLang;
      document.title = currentLang === 'en'
        ? 'Norway Frikort & Co-Payment Cap (2026)'
        : 'Frikort- og egenandelskalkulator (2026)';
      for (const node of document.querySelectorAll('[data-text]')) {
        const k = node.getAttribute('data-text');
        if (k) node.textContent = t(k);
      }
      if (el('language')) el('language').value = currentLang;
      if (storageBannerMode !== 'none') updateStorageBanner(storageBannerMode);
    }

    // Guardrail #3: safeGetStorageItem NEVER conflates thrown getItem() with null!
    function safeGetStorageItem(key) {
      try {
        return { ok: true, value: localStorage.getItem(key) };
      } catch {
        return { ok: false, value: null };
      }
    }

    // Guardrail #5: RFC 4122 UUID v4 with crypto.randomUUID() + getRandomValues() fallback
    function newGenToken() {
      if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
        return crypto.randomUUID();
      }
      if (typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function') {
        const b = new Uint8Array(16);
        crypto.getRandomValues(b);
        b[6] = (b[6] & 0x0f) | 0x40;
        b[8] = (b[8] & 0x3f) | 0x80;
        const hex = [...b].map(x => x.toString(16).padStart(2, '0')).join('');
        return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
      }
      return `gen-${Date.now()}-${Math.random().toString(36).slice(2, 12)}-${Math.random().toString(36).slice(2, 8)}`;
    }

    function updateStorageBanner(mode) {
      storageBannerMode = mode;
      const banner = el('storageBanner');
      const txt = el('storageBannerText');
      const btn = el('recoverStorageBtn');
      if (!banner) return;
      if (mode === 'none') {
        banner.hidden = true;
        return;
      }
      if (mode === 'corrupt') {
        if (txt) txt.textContent = t('storageRecoveryMsg');
        if (btn) btn.textContent = t('storageRecoverBtn');
        banner.hidden = false;
      } else if (mode === 'conflict') {
        if (txt) txt.textContent = t('storageConflictMsg');
        if (btn) btn.textContent = t('storageDismissBtn');
        banner.hidden = false;
      } else if (mode === 'cleanup') {
        if (txt) txt.textContent = t('storageCleanupMsg');
        if (btn) btn.textContent = t('storageRetryClearBtn');
        banner.hidden = false;
      }
    }

    // Guardrail #4: clearAllAppStorage checks removeItem() success and returns boolean; NEVER deletes .state.v2.lock
    function clearAllAppStorage() {
      let allOk = true;
      for (const k of [OPTIN_KEY, OPTIN_GEN_KEY, STORAGE_V2_KEY, STORAGE_V1_KEY, STORAGE_MIRROR_KEY, LANG_KEY]) {
        try {
          localStorage.removeItem(k);
        } catch {
          allOk = false;
        }
      }
      return allOk;
    }

    function rollbackOwnOptInKeys(expectedGen) {
      const liveGenRes = safeGetStorageItem(OPTIN_GEN_KEY);
      if (!liveGenRes.ok) return false;
      if (liveGenRes.value !== expectedGen && liveGenRes.value !== null) return false;
      return clearAllAppStorage();
    }

    // Generation-fenced storage adapter
    function createGatedAdapter(ctrlGen) {
      return {
        writeV2(v2Obj) {
          if (!ctrlGen) return { ok: false, reason: 'no-gen' };
          const liveOptRes = safeGetStorageItem(OPTIN_KEY);
          const liveGenRes = safeGetStorageItem(OPTIN_GEN_KEY);
          if (!liveOptRes.ok || !liveGenRes.ok) return { ok: false, reason: 'storage-read-error' };
          if (liveOptRes.value !== '1' || liveGenRes.value !== ctrlGen) {
            return { ok: false, reason: 'stale-gen' };
          }
          try {
            localStorage.setItem(STORAGE_V2_KEY, JSON.stringify(v2Obj));
            return { ok: true, reason: null };
          } catch (err) {
            return { ok: false, reason: 'quota-error', err };
          }
        },
        writeLang(lang) {
          if (!ctrlGen) return { ok: false, reason: 'no-gen' };
          const liveOptRes = safeGetStorageItem(OPTIN_KEY);
          const liveGenRes = safeGetStorageItem(OPTIN_GEN_KEY);
          if (!liveOptRes.ok || !liveGenRes.ok) return { ok: false, reason: 'storage-read-error' };
          if (liveOptRes.value !== '1' || liveGenRes.value !== ctrlGen) {
            return { ok: false, reason: 'stale-gen' };
          }
          try {
            localStorage.setItem(LANG_KEY, lang);
            return { ok: true, reason: null };
          } catch (err) {
            return { ok: false, reason: 'quota-error', err };
          }
        }
      };
    }

    let historyStack = null;

    function syncUndoButtons() {
      if (!historyStack) return;
      if (el('undoStepBtn')) el('undoStepBtn').disabled = !historyStack.canUndo();
      if (el('redoStepBtn')) el('redoStepBtn').disabled = !historyStack.canRedo();
    }

    function clearAllHistory(cleanState = state) {
      toastUndoSnapshot = null;
      if (el('undoBtn')) el('undoBtn').hidden = true;
      if (historyStack) historyStack.clear({ state: { ...cleanState }, drafts: {} });
      syncUndoButtons();
    }

    function handleCrossTabRevoke() {
      storageOptIn = false;
      optInGen = null;
      if (el('saveLocalBtn')) el('saveLocalBtn').setAttribute('aria-pressed', 'false');
      clearAllHistory(state);
      updateStorageBanner('conflict');
    }

    // Guardrail #6: On subsequent QuotaExceededError, keep optInGen intact so Clear Saved still recognizes ownership!
    function saveStateIfOptIn() {
      if (!storageOptIn || !optInGen || !lastValidResult || !lastValidResult.ok || activeHashError || storageCorruptError || Object.keys(drafts).length > 0) {
        return true;
      }
      const adapter = createGatedAdapter(optInGen);
      const res = adapter.writeV2(stateSchema.runtimeToV2(state));
      if (!res.ok && res.reason === 'stale-gen') {
        handleCrossTabRevoke();
        return false;
      }
      if (!res.ok) {
        // Keep optInGen intact so Clear Saved still owns keys; pause opt-in saving & surface toast!
        storageOptIn = false;
        if (el('saveLocalBtn')) el('saveLocalBtn').setAttribute('aria-pressed', 'false');
        showToast(t('toastSaveFailed'));
        return false;
      }
      return true;
    }

    function loadInitialStorageAndHash() {
      const optRes = safeGetStorageItem(OPTIN_KEY);
      const genRes = safeGetStorageItem(OPTIN_GEN_KEY);
      // Guardrail #7: Capture corruptSeenGen BEFORE JSON.parse() on boot!
      const bootGen = genRes.ok ? genRes.value : null;

      if (!optRes.ok || !genRes.ok) {
        storageCorruptError = true;
        corruptSeenGen = bootGen;
        updateStorageBanner('corrupt');
      } else if (optRes.value === '1') {
        storageOptIn = true;
        optInGen = genRes.value || newGenToken();
        const langRes = safeGetStorageItem(LANG_KEY);
        if (langRes.ok && (langRes.value === 'nb' || langRes.value === 'en')) {
          currentLang = langRes.value;
        }
        const rawRes = safeGetStorageItem(STORAGE_V2_KEY);
        if (!rawRes.ok) {
          storageCorruptError = true;
          corruptSeenGen = bootGen;
          updateStorageBanner('corrupt');
        } else if (rawRes.value !== null) {
          try {
            const parsed = JSON.parse(rawRes.value);
            if (stateSchema.isValidV2(parsed)) {
              const candidate = { ...stateSchema.v2ToRuntime(parsed) };
              if (computeNoFrikort(candidate, { evaluationDate: '2026-09-15' }).ok) {
                state = candidate;
              } else {
                storageCorruptError = true;
                corruptSeenGen = bootGen;
                updateStorageBanner('corrupt');
              }
            } else {
              storageCorruptError = true;
              corruptSeenGen = bootGen;
              updateStorageBanner('corrupt');
            }
          } catch {
            storageCorruptError = true;
            corruptSeenGen = bootGen;
            updateStorageBanner('corrupt');
          }
        }
      }

      const initHash = parseScenarioHashStatus(location.hash);
      if (initHash.status === 'invalid') {
        activeHashError = initHash.reason || 'invalid-hash';
      } else if (initHash.status === 'valid' && initHash.state) {
        state = { ...initHash.state };
      }
    }

    loadInitialStorageAndHash();

    historyStack = CK.createHistoryStack({
      limit: 50,
      initial: { state: { ...state }, drafts: {} }
    });

    function showToast(msg, { withUndo = false } = {}) {
      const toast = el('toast');
      const txt = el('toastText');
      const uBtn = el('undoBtn');
      if (!toast || !txt) return;
      txt.textContent = String(msg ?? '');
      if (uBtn) uBtn.hidden = !withUndo;
      if (typeof toast.showPopover === 'function') {
        try { if (!toast.matches(':popover-open')) toast.showPopover(); } catch {}
      }
      toast.classList.add('show');
      clearTimeout(toastTimer);
      toastTimer = setTimeout(() => {
        toast.classList.remove('show');
        if (typeof toast.hidePopover === 'function') {
          try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
        }
      }, 2800);
    }

    function clearHashErrorOnUserAction() {
      if (activeHashError) {
        activeHashError = null;
        if (typeof history !== 'undefined' && typeof history.replaceState === 'function' && location.hash) {
          try { history.replaceState(history.state, '', location.pathname + location.search); } catch {}
        }
      }
    }

    const PRESET_BTN_MAP = [
      ['routineAdultBelowCap', 'presetRoutineBtn'],
      ['exceedsCapPaidRefund', 'presetExceedsBtn'],
      ['youthMentalHealth26', 'presetYouth26Btn'],
      ['minstepensjonistCap', 'presetMinsteBtn']
    ];

    function statesMatch(a, b) {
      for (const k of Object.keys(DEFAULT_STATE)) {
        if (a[k] !== b[k]) return false;
      }
      return true;
    }

    function syncControlsFromState() {
      const setSel = (id, v) => { if (el(id)) el(id).value = String(v); };
      setSel('ageBandIn', state.ageBand);
      setSel('servicePeriodIn', state.servicePeriod);
      setSel('newVisitsPaymentModeIn', state.newVisitsPaymentMode);
      setSel('alreadyHoldsFrikortIn', state.alreadyHoldsFrikort);
      setSel('isMinstepensjonistIn', state.isMinstepensjonist);
      setSel('yrkesskadeExemptIn', state.yrkesskadeExempt);

      const syncInt = (domId, draftKey, valInt) => {
        const inp = el(domId);
        if (!inp) return;
        if (editingDomId !== domId && !Object.prototype.hasOwnProperty.call(drafts, draftKey)) {
          inp.value = String(valInt);
        }
        inp.classList.toggle('is-invalid', Object.prototype.hasOwnProperty.call(drafts, draftKey));
      };
      const syncMoney = (domId, draftKey, valOre) => {
        const inp = el(domId);
        if (!inp) return;
        if (editingDomId !== domId && !Object.prototype.hasOwnProperty.call(drafts, draftKey)) {
          inp.value = formatOreForInput(valOre);
        }
        inp.classList.toggle('is-invalid', Object.prototype.hasOwnProperty.call(drafts, draftKey));
      };

      for (const k of Object.keys(INT_FIELD_BOUNDS)) {
        syncInt(`${k}In`, k, state[k]);
      }
      for (const [oreKey, nokKey] of MONEY_FIELD_DEFS) {
        syncMoney(`${nokKey}In`, nokKey, state[oreKey]);
      }

      if (el('saveLocalBtn')) el('saveLocalBtn').setAttribute('aria-pressed', storageOptIn ? 'true' : 'false');
      if (el('shareIncludeScenarioBtn')) el('shareIncludeScenarioBtn').setAttribute('aria-pressed', shareIncludeScenario ? 'true' : 'false');

      const hasDraft = Object.keys(drafts).length > 0;
      for (const [presetKey, btnId] of PRESET_BTN_MAP) {
        el(btnId)?.classList.toggle('is-active', !activeHashError && !hasDraft && statesMatch(state, SCENARIO_PRESETS[presetKey]));
      }
    }

    function setRetracted(message) {
      lastValidResult = null;
      for (const id of DERIVED_OUTPUT_IDS) {
        const node = el(id);
        if (node) node.textContent = '—';
      }
      const pill = el('statusPill');
      if (pill) {
        pill.textContent = t('statusInvalid');
        pill.dataset.status = 'error';
      }
      for (const id of ['barQualFill', 'barCapFill', 'barRefundFill', 'barNonQualFill']) {
        const bar = el(id);
        if (bar) bar.style.width = '0%';
      }
      const msgEl = el('validationMsg');
      if (msgEl) {
        msgEl.textContent = message;
        msgEl.hidden = false;
      }
      if (el('policyNotice')) el('policyNotice').hidden = true;
      for (const id of ['copySummaryBtn', 'exportCsvBtn', 'printBtn', 'shareBtn']) {
        const btn = el(id);
        if (btn) btn.disabled = true;
      }
    }

    function errorMessageForReason(reason) {
      switch (reason) {
        case 'age-birthyear-mismatch': return t('errAgeBirthYear');
        case 'minstepensjonist-requires-adult': return t('errMinsteAdult');
        case 'physio-extra-without-session': return t('errPhysioExtra');
        case 'manual-extra-without-session': return t('errManualExtra');
        case 'frikort-requires-cap-reached': return t('errHoldsFrikortPrior');
        case 'date-out-of-window':
        case 'date-outside-all-rulesets':
        case 'no-matching-ruleset': return t('errOutOfWindow');
        default: return t('errInvalidInput');
      }
    }

    // Guardrail #9: Always evaluate with live Europe/Oslo date!
    function render() {
      syncControlsFromState();
      syncUndoButtons();

      const nowDate = new Date();
      if (el('lawReview')) el('lawReview').hidden = !isLawReviewDue(nowDate);

      if (storageCorruptError) {
        setRetracted(t('errCorruptStorage'));
        return { ok: false, actionsAllowed: false, snapshot: null };
      }
      if (activeHashError) {
        setRetracted(t('errInvalidHash'));
        return { ok: false, actionsAllowed: false, snapshot: null };
      }

      const liveEvalDate = todayIsoInOslo(nowDate);
      const res = evaluateRuntimeWithDrafts(state, drafts, { evaluationDate: liveEvalDate });
      if (!res.ok) {
        setRetracted(errorMessageForReason(res.reason));
        return { ok: false, actionsAllowed: false, snapshot: null };
      }

      lastValidResult = res;
      if (el('validationMsg')) {
        el('validationMsg').textContent = '';
        el('validationMsg').hidden = true;
      }
      for (const id of ['copySummaryBtn', 'exportCsvBtn', 'printBtn', 'shareBtn']) {
        const btn = el(id);
        if (btn) btn.disabled = false;
      }

      if (el('traceRuleVal')) el('traceRuleVal').textContent = `${res.ruleSetId} · ${res.evaluationDate}`;

      const pill = el('statusPill');
      const heroLabel = el('heroLabelOut');
      const notice = el('policyNotice');
      const displayTenths = !res.frikortReached && res.progressPctTenths >= 1000 ? 999 : res.progressPctTenths;
      const pctStr = (displayTenths / 10).toFixed(1).replace('.', currentLang === 'en' ? '.' : ',');

      if (res.isGenerallyExempt) {
        pill.textContent = t('statusGeneralExempt');
        pill.dataset.status = 'ok';
        if (heroLabel) heroLabel.textContent = t('heroLabel');
        el('heroTotalOut').textContent = fmtNokOre(res.remainingToFrikortOre, currentLang);
        el('heroSubOut').textContent = currentLang === 'en'
          ? `Exempt from co-payments · ${fmtNokOre(res.exemptionSavingsOre, 'en')} saved`
          : `Fritatt for egenandeler · ${fmtNokOre(res.exemptionSavingsOre, 'nb')} spart`;
      } else if (state.alreadyHoldsFrikort === '1') {
        pill.textContent = t('statusHoldsFrikort');
        pill.dataset.status = 'ok';
        if (heroLabel) heroLabel.textContent = t('heroLabelReached');
        el('heroTotalOut').textContent = fmtNokOre(res.effectiveQualifyingOutOfPocketOre, currentLang);
        el('heroSubOut').textContent = currentLang === 'en'
          ? `New qualifying visits waived (${fmtNokOre(res.waivedAfterCapOre, 'en')}) · Auto refund ${fmtNokOre(res.automaticCashRefundOre, 'en')}`
          : `Nye godkjente besøk frafalles (${fmtNokOre(res.waivedAfterCapOre, 'nb')}) · Refusjon ${fmtNokOre(res.automaticCashRefundOre, 'nb')}`;
      } else if (res.frikortReached) {
        pill.textContent = t('statusReached');
        pill.dataset.status = 'ok';
        if (heroLabel) heroLabel.textContent = t('heroLabelReached');
        el('heroTotalOut').textContent = fmtNokOre(res.effectiveQualifyingOutOfPocketOre, currentLang);
        el('heroSubOut').textContent = currentLang === 'en'
          ? `100.0% of cap · Refund ${fmtNokOre(res.automaticCashRefundOre, 'en')} · Waived ${fmtNokOre(res.waivedAfterCapOre, 'en')}`
          : `100,0 % av taket · Refusjon ${fmtNokOre(res.automaticCashRefundOre, 'nb')} · Spart ${fmtNokOre(res.waivedAfterCapOre, 'nb')}`;
      } else {
        pill.textContent = t('statusBelowCap');
        pill.dataset.status = 'info';
        if (heroLabel) heroLabel.textContent = t('heroLabel');
        el('heroTotalOut').textContent = fmtNokOre(res.remainingToFrikortOre, currentLang);
        el('heroSubOut').textContent = currentLang === 'en'
          ? `${fmtNokOre(res.effectiveQualifyingOutOfPocketOre, 'en')} of ${fmtNokOre(CAP_ORE, 'en')} (${pctStr}%)`
          : `${fmtNokOre(res.effectiveQualifyingOutOfPocketOre, 'nb')} av ${fmtNokOre(CAP_ORE, 'nb')} (${pctStr} %)`;
      }

      if (notice) {
        const notes = [];
        if (state.ageBand === 'age_16_17' && state.servicePeriod === 'pre_2026_08_01') {
          notes.push(currentLang === 'en'
            ? '16–17 years: general exemption takes effect 1 Aug 2026 (non-retroactive); mental health/TSB is already exempt.'
            : '16–17 år: generelt fritak gjelder fra 1. aug 2026 (ikke tilbakevirkende); psykisk helse er allerede fritatt.');
        } else if (res.isMentalHealthYouthExempt && !res.isGenerallyExempt && res.exemptionSavingsOre > 0) {
          notes.push(currentLang === 'en'
            ? `Born ${state.birthYear} (turns ${res.turningAgeIn2026} in 2026): mental health/TSB & contract psychologist are exempt.`
            : `Født ${state.birthYear} (fyller ${res.turningAgeIn2026} år i 2026): psykisk helse/TSB og psykolog er fritatt.`);
        } else if (state.yrkesskadeExempt === '1') {
          notes.push(currentLang === 'en'
            ? 'Yrkesskade (§ 5-25): assumes NAV approval and, for medications >3 months post-accident, Helfo approval.'
            : 'Yrkesskade (§ 5-25): forutsetter NAV-vedtak og Helfo-godkjenning for legemidler utover 3 mnd etter skaden.');
        }
        if (res.automaticCashRefundOre > 0) {
          notes.push(currentLang === 'en'
            ? 'Helfo automatically refunds 100% of paid overpayments within ~3 weeks (no NOK 200 minimum threshold since 2022).'
            : 'Helfo refunderer automatisk 100 % av betalt overskytende beløp innen ca. 3 uker (ingen minstegrense siden 2022).');
        }
        notice.textContent = notes.join(' ');
        notice.hidden = notes.length === 0;
      }

      const maxBar = Math.max(CAP_ORE, res.totalQualifyingBeforeCapOre, res.nonQualifyingTotalOre, 1);
      const pct = v => `${Math.min(100, Math.max(0, (v / maxBar) * 100)).toFixed(1)}%`;
      el('barQualVal').textContent = fmtNokOre(res.totalQualifyingBeforeCapOre, currentLang);
      el('barCapVal').textContent = fmtNokOre(res.effectiveQualifyingOutOfPocketOre, currentLang);
      el('barRefundVal').textContent = fmtNokOre(res.automaticCashRefundOre, currentLang);
      el('barNonQualVal').textContent = fmtNokOre(res.nonQualifyingTotalOre, currentLang);
      el('barQualFill').style.width = pct(res.totalQualifyingBeforeCapOre);
      el('barCapFill').style.width = pct(res.effectiveQualifyingOutOfPocketOre);
      el('barRefundFill').style.width = pct(res.automaticCashRefundOre);
      el('barNonQualFill').style.width = pct(res.nonQualifyingTotalOre);

      el('kpiCapOut').textContent = fmtNokOre(res.effectiveQualifyingOutOfPocketOre, currentLang);
      el('kpiCapSub').textContent = currentLang === 'en' ? `Cap ${fmtNokOre(CAP_ORE, 'en')} (${pctStr}%)` : `Tak ${fmtNokOre(CAP_ORE, 'nb')} (${pctStr} %)`;

      el('kpiRefundOut').textContent = fmtNokOre(res.automaticCashRefundOre, currentLang);
      el('kpiRefundSub').textContent = currentLang === 'en' ? 'Paid overpayments only' : 'Kun faktisk overbetalt';

      const totalSaved = res.waivedAfterCapOre + res.exemptionSavingsOre;
      el('kpiWaivedOut').textContent = fmtNokOre(totalSaved, currentLang);
      el('kpiWaivedSub').textContent = currentLang === 'en'
        ? `Waived ${fmtNokOre(res.waivedAfterCapOre, 'en')} · Exempt ${fmtNokOre(res.exemptionSavingsOre, 'en')}`
        : `Tak ${fmtNokOre(res.waivedAfterCapOre, 'nb')} · Fritak ${fmtNokOre(res.exemptionSavingsOre, 'nb')}`;

      el('kpiGrandOut').textContent = fmtNokOre(res.grandTotalOutOfPocketOre, currentLang);
      el('kpiGrandSub').textContent = currentLang === 'en'
        ? `Incl. ${fmtNokOre(res.nonQualifyingTotalOre, 'en')} non-qualifying`
        : `Inkl. ${fmtNokOre(res.nonQualifyingTotalOre, 'nb')} ikke-godkjent`;

      el('rowGpOut').textContent = fmtNokOre(res.gpPayableOre, currentLang);
      el('rowHospitalOut').textContent = fmtNokOre(res.hospitalSomaticPayableOre, currentLang);
      el('rowMentalPhysioOut').textContent = fmtNokOre(res.mentalHealthPayableOre + res.physioPayableOre + res.travelPayableOre, currentLang);
      el('rowBlaaOut').textContent = fmtNokOre(res.blaaPayableOre, currentLang);
      el('rowExemptOut').textContent = fmtNokOre(res.exemptionSavingsOre, currentLang);
      el('rowNonQualOut').textContent = fmtNokOre(res.nonQualifyingTotalOre, currentLang);

      return { ok: true, actionsAllowed: true, snapshot: res.snapshot, result: res };
    }

    function buildSummaryText() {
      if (!lastValidResult) return '';
      const r = lastValidResult;
      const f = v => fmtNokOre(v, currentLang);
      if (currentLang === 'en') {
        return [
          `Norway Frikort for helsetjenester (${r.ruleSetId}, eval ${r.evaluationDate})`,
          `2026 Cap: ${f(CAP_ORE)} | Frikort Reached: ${r.frikortReached ? 'Yes' : 'No'}`,
          `Qualifying Co-Payments (Pre-Cap): ${f(r.totalQualifyingBeforeCapOre)}`,
          `Effective Qualifying Out-of-Pocket: ${f(r.effectiveQualifyingOutOfPocketOre)}`,
          `Remaining to Frikort: ${f(r.remainingToFrikortOre)}`,
          `Automatic Helfo Cash Refund: ${f(r.automaticCashRefundOre)}`,
          `Waived After Cap: ${f(r.waivedAfterCapOre)} | Statutory Exemption Savings: ${f(r.exemptionSavingsOre)}`,
          `Non-Qualifying Out-of-Pocket: ${f(r.nonQualifyingTotalOre)}`,
          `Grand Total Out-of-Pocket: ${f(r.grandTotalOutOfPocketOre)}`
        ].join('\n');
      }
      return [
        `Frikort for helsetjenester (${r.ruleSetId}, dato ${r.evaluationDate})`,
        `Egenandelstak 2026: ${f(CAP_ORE)} | Frikort oppnådd: ${r.frikortReached ? 'Ja' : 'Nei'}`,
        `Godkjente egenandeler (før tak): ${f(r.totalQualifyingBeforeCapOre)}`,
        `Effektiv egenandel mot taket: ${f(r.effectiveQualifyingOutOfPocketOre)}`,
        `Gjenstår til frikort: ${f(r.remainingToFrikortOre)}`,
        `Automatisk kontantrefusjon fra Helfo: ${f(r.automaticCashRefundOre)}`,
        `Frafalt etter tak: ${f(r.waivedAfterCapOre)} | Lovpålagt fritak spart: ${f(r.exemptionSavingsOre)}`,
        `Ikke-godkjent egenbetaling: ${f(r.nonQualifyingTotalOre)}`,
        `Samlet egenbetaling: ${f(r.grandTotalOutOfPocketOre)}`
      ].join('\n');
    }

    function buildCleanUrl() {
      if (!/^https?:$/.test(location.protocol)) return '';
      try {
        const u = new URL(location.href);
        u.search = '';
        u.hash = '';
        return u.toString();
      } catch {
        return `${location.origin}${location.pathname}`;
      }
    }

    async function copyTextSafe(text, successMsg) {
      if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        try {
          await navigator.clipboard.writeText(text);
          showToast(successMsg);
          return true;
        } catch { /* fallback below */ }
      }
      try {
        const area = document.createElement('textarea');
        area.value = text;
        area.setAttribute('readonly', '');
        area.style.position = 'fixed';
        area.style.opacity = '0';
        document.body.append(area);
        area.select();
        const ok = typeof document.execCommand === 'function' ? document.execCommand('copy') : false;
        area.remove();
        showToast(ok ? successMsg : t('shareFailed'));
        return ok;
      } catch {
        showToast(t('shareFailed'));
        return false;
      }
    }

    function exportCsv() {
      if (!lastValidResult) return;
      const r = lastValidResult;
      const rows = [
        [{ kind: 'text', value: 'Metric' }, { kind: 'text', value: 'Value' }, { kind: 'text', value: 'Unit' }],
        [{ kind: 'text', value: 'Rule Set' }, { kind: 'text', value: r.ruleSetId }, { kind: 'text', value: 'code' }],
        [{ kind: 'text', value: 'Evaluation Date (Europe/Oslo)' }, { kind: 'text', value: r.evaluationDate }, { kind: 'text', value: 'date' }],
        [{ kind: 'text', value: 'Annual Cap (Egenandelstak 2026)' }, { kind: 'validated-number', minor: BigInt(r.capOre), digits: 2 }, { kind: 'text', value: 'NOK' }],
        [{ kind: 'text', value: 'GP / Legevakt / Lab / GP X-ray' }, { kind: 'validated-number', minor: BigInt(r.gpPayableOre), digits: 2 }, { kind: 'text', value: 'NOK' }],
        [{ kind: 'text', value: 'Hospital Somatic Outpatient & Imaging' }, { kind: 'validated-number', minor: BigInt(r.hospitalSomaticPayableOre), digits: 2 }, { kind: 'text', value: 'NOK' }],
        [{ kind: 'text', value: 'Mental Health / Psychologist' }, { kind: 'validated-number', minor: BigInt(r.mentalHealthPayableOre), digits: 2 }, { kind: 'text', value: 'NOK' }],
        [{ kind: 'text', value: 'Physiotherapy & Manual Therapy' }, { kind: 'validated-number', minor: BigInt(r.physioPayableOre), digits: 2 }, { kind: 'text', value: 'NOK' }],
        [{ kind: 'text', value: 'Approved Patient Travel' }, { kind: 'validated-number', minor: BigInt(r.travelPayableOre), digits: 2 }, { kind: 'text', value: 'NOK' }],
        [{ kind: 'text', value: 'Blå resept Payable (60%, max 400/tx)' }, { kind: 'validated-number', minor: BigInt(r.blaaPayableOre), digits: 2 }, { kind: 'text', value: 'NOK' }],
        [{ kind: 'text', value: 'Total Qualifying Before Cap' }, { kind: 'validated-number', minor: BigInt(r.totalQualifyingBeforeCapOre), digits: 2 }, { kind: 'text', value: 'NOK' }],
        [{ kind: 'text', value: 'Effective Qualifying Out-of-Pocket' }, { kind: 'validated-number', minor: BigInt(r.effectiveQualifyingOutOfPocketOre), digits: 2 }, { kind: 'text', value: 'NOK' }],
        [{ kind: 'text', value: 'Remaining to Frikort' }, { kind: 'validated-number', minor: BigInt(r.remainingToFrikortOre), digits: 2 }, { kind: 'text', value: 'NOK' }],
        [{ kind: 'text', value: 'Automatic Helfo Cash Refund' }, { kind: 'validated-number', minor: BigInt(r.automaticCashRefundOre), digits: 2 }, { kind: 'text', value: 'NOK' }],
        [{ kind: 'text', value: 'Waived After Cap' }, { kind: 'validated-number', minor: BigInt(r.waivedAfterCapOre), digits: 2 }, { kind: 'text', value: 'NOK' }],
        [{ kind: 'text', value: 'Statutory Exemption Savings' }, { kind: 'validated-number', minor: BigInt(r.exemptionSavingsOre), digits: 2 }, { kind: 'text', value: 'NOK' }],
        [{ kind: 'text', value: 'Non-Qualifying Out-of-Pocket' }, { kind: 'validated-number', minor: BigInt(r.nonQualifyingTotalOre), digits: 2 }, { kind: 'text', value: 'NOK' }],
        [{ kind: 'text', value: 'Grand Total Out-of-Pocket' }, { kind: 'validated-number', minor: BigInt(r.grandTotalOutOfPocketOre), digits: 2 }, { kind: 'text', value: 'NOK' }]
      ];
      const csvText = CK.serializeCsvWithBom(rows);
      const blob = new Blob([csvText], { type: 'text/csv;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `no-frikort-${r.ruleSetId}.csv`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      showToast(t('csvDownloaded'));
    }

    function commitStatePatch(patch, mergeKey = null) {
      clearHashErrorOnUserAction();
      state = { ...state, ...patch };
      historyStack.push({ state: { ...state }, drafts: { ...drafts } }, 'edit', { mergeKey });
      const out = render();
      if (out.ok && Object.keys(drafts).length === 0) saveStateIfOptIn();
    }

    function wireMoneyInput(domId, draftKey, stateKey, maxOre) {
      const inp = el(domId);
      if (!inp) return;
      inp.addEventListener('focus', () => { editingDomId = domId; });
      inp.addEventListener('input', e => {
        editingDomId = domId;
        clearHashErrorOnUserAction();
        const raw = e.target.value;
        const parsed = parseNokOreStrict(raw, { min: 0, max: maxOre });
        if (parsed === null) {
          drafts = { ...drafts, [draftKey]: raw };
        } else {
          const nextDrafts = { ...drafts };
          delete nextDrafts[draftKey];
          drafts = nextDrafts;
          state = { ...state, [stateKey]: parsed };
        }
        historyStack.push({ state: { ...state }, drafts: { ...drafts } }, 'edit', { mergeKey: `in-${draftKey}` });
        const out = render();
        if (out.ok && Object.keys(drafts).length === 0) saveStateIfOptIn();
      });
      inp.addEventListener('blur', () => {
        if (editingDomId === domId) editingDomId = null;
        if (!Object.prototype.hasOwnProperty.call(drafts, draftKey)) {
          inp.value = formatOreForInput(state[stateKey]);
        }
      });
    }

    function wireIntInput(domId, draftKey, stateKey, min, max) {
      const inp = el(domId);
      if (!inp) return;
      inp.addEventListener('focus', () => { editingDomId = domId; });
      inp.addEventListener('input', e => {
        editingDomId = domId;
        clearHashErrorOnUserAction();
        const raw = e.target.value;
        const parsed = parseIntStrict(raw, { min, max });
        if (parsed === null) {
          drafts = { ...drafts, [draftKey]: raw };
        } else {
          const nextDrafts = { ...drafts };
          delete nextDrafts[draftKey];
          drafts = nextDrafts;
          state = { ...state, [stateKey]: parsed };
        }
        historyStack.push({ state: { ...state }, drafts: { ...drafts } }, 'edit', { mergeKey: `in-${draftKey}` });
        const out = render();
        if (out.ok && Object.keys(drafts).length === 0) saveStateIfOptIn();
      });
      inp.addEventListener('blur', () => {
        if (editingDomId === domId) editingDomId = null;
        if (!Object.prototype.hasOwnProperty.call(drafts, draftKey)) {
          inp.value = String(state[stateKey]);
        }
      });
    }

    function wireEvents() {
      el('ageBandIn')?.addEventListener('change', e => {
        const nextBand = e.target.value;
        const patch = { ageBand: nextBand };
        const turning = 2026 - state.birthYear;
        if (nextBand === 'under_16' && turning > 16) patch.birthYear = 2015;
        if (nextBand === 'age_16_17' && (turning < 16 || turning > 18)) patch.birthYear = 2009;
        if (nextBand === 'adult_18_plus' && turning < 18) patch.birthYear = 1985;
        if (nextBand !== 'adult_18_plus' && state.isMinstepensjonist === '1') patch.isMinstepensjonist = '0';
        commitStatePatch(patch, 'ageBand');
      });
      el('servicePeriodIn')?.addEventListener('change', e => commitStatePatch({ servicePeriod: e.target.value }, 'servicePeriod'));
      el('newVisitsPaymentModeIn')?.addEventListener('change', e => commitStatePatch({ newVisitsPaymentMode: e.target.value }, 'newVisitsPaymentMode'));
      el('alreadyHoldsFrikortIn')?.addEventListener('change', e => {
        const v = e.target.value;
        const patch = { alreadyHoldsFrikort: v };
        if (v === '1' && state.priorYtdPaidOre > 0 && state.priorYtdPaidOre < CAP_ORE) {
          patch.priorYtdPaidOre = CAP_ORE;
        }
        commitStatePatch(patch, 'alreadyHoldsFrikort');
      });
      el('isMinstepensjonistIn')?.addEventListener('change', e => commitStatePatch({ isMinstepensjonist: e.target.value }, 'isMinstepensjonist'));
      el('yrkesskadeExemptIn')?.addEventListener('change', e => commitStatePatch({ yrkesskadeExempt: e.target.value }, 'yrkesskadeExempt'));

      for (const [k, [min, max]] of Object.entries(INT_FIELD_BOUNDS)) {
        wireIntInput(`${k}In`, k, k, min, max);
      }
      for (const [oreKey, nokKey] of MONEY_FIELD_DEFS) {
        wireMoneyInput(`${nokKey}In`, nokKey, oreKey, MAX_MONEY_ORE);
      }

      for (const [presetKey, btnId] of PRESET_BTN_MAP) {
        el(btnId)?.addEventListener('click', () => {
          editingDomId = null;
          clearHashErrorOnUserAction();
          drafts = {};
          state = { ...SCENARIO_PRESETS[presetKey] };
          if (state.outpatientSomaticCount > 0 || state.mentalHealthStandardCount > 0 || state.physioCount > 0) {
            if (el('hospitalDetails')) el('hospitalDetails').open = true;
          }
          historyStack.push({ state: { ...state }, drafts: {} }, presetKey);
          const out = render();
          if (out.ok) saveStateIfOptIn();
        });
      }

      el('language')?.addEventListener('change', e => {
        const nextLang = e.target.value === 'en' ? 'en' : 'nb';
        currentLang = nextLang;
        applyTranslations();
        render();
        if (storageOptIn && optInGen) {
          const res = createGatedAdapter(optInGen).writeLang(currentLang);
          if (!res.ok && res.reason === 'stale-gen') {
            handleCrossTabRevoke();
          } else if (!res.ok) {
            storageOptIn = false;
            if (el('saveLocalBtn')) el('saveLocalBtn').setAttribute('aria-pressed', 'false');
            showToast(t('toastSaveFailed'));
          }
        }
      });

      el('undoStepBtn')?.addEventListener('click', () => {
        const prev = historyStack.undo();
        if (!prev) return;
        editingDomId = null;
        state = { ...prev.state };
        drafts = { ...(prev.drafts || {}) };
        clearHashErrorOnUserAction();
        const out = render();
        if (out.ok && Object.keys(drafts).length === 0) saveStateIfOptIn();
      });

      el('redoStepBtn')?.addEventListener('click', () => {
        const next = historyStack.redo();
        if (!next) return;
        editingDomId = null;
        state = { ...next.state };
        drafts = { ...(next.drafts || {}) };
        clearHashErrorOnUserAction();
        const out = render();
        if (out.ok && Object.keys(drafts).length === 0) saveStateIfOptIn();
      });

      // Guardrail #5 + P1-01/P1-02/P1-03: Live date check before opt-in, retain ownership on rollback/clear failure
      el('saveLocalBtn')?.addEventListener('click', () => {
        if (!storageOptIn) {
          const fresh = render();
          if (!fresh.ok || Object.keys(drafts).length > 0 || !lastValidResult?.actionsAllowed || activeHashError || storageCorruptError) {
            showToast(t('toastInvalidOptIn'));
            return;
          }
          const liveOptRes = safeGetStorageItem(OPTIN_KEY);
          const liveGenRes = safeGetStorageItem(OPTIN_GEN_KEY);
          if (!liveOptRes.ok || !liveGenRes.ok) {
            showToast(t('toastQuotaFail'));
            return;
          }
          if (liveOptRes.value === '1' && liveGenRes.value && liveGenRes.value !== optInGen) {
            handleCrossTabRevoke();
            return;
          }
          const nextGen = newGenToken();
          try {
            localStorage.setItem(OPTIN_GEN_KEY, nextGen);
            localStorage.setItem(OPTIN_KEY, '1');
            localStorage.setItem(STORAGE_V2_KEY, JSON.stringify(stateSchema.runtimeToV2(state)));
            localStorage.setItem(LANG_KEY, currentLang);
          } catch {
            const rolledBackOk = rollbackOwnOptInKeys(nextGen);
            storageOptIn = false;
            el('saveLocalBtn').setAttribute('aria-pressed', 'false');
            if (rolledBackOk) {
              optInGen = null;
              showToast(t('toastQuotaFail'));
            } else {
              // P1-02: Retain ownership so Clear Saved / Retry Clear can delete leftover keys once storage recovers!
              optInGen = nextGen;
              updateStorageBanner('cleanup');
              showToast(t('toastClearFailed'));
            }
            return;
          }
          storageOptIn = true;
          optInGen = nextGen;
          el('saveLocalBtn').setAttribute('aria-pressed', 'true');
          if (storageBannerMode === 'conflict' || storageBannerMode === 'cleanup') updateStorageBanner('none');
        } else {
          const liveGenRes = safeGetStorageItem(OPTIN_GEN_KEY);
          if (!liveGenRes.ok) {
            showToast(t('toastClearFailed'));
            return;
          }
          const canDelete = !liveGenRes.value || (optInGen !== null && liveGenRes.value === optInGen);
          if (!canDelete) {
            storageOptIn = false;
            optInGen = null;
            el('saveLocalBtn').setAttribute('aria-pressed', 'false');
            updateStorageBanner('conflict');
            clearAllHistory(state);
            return;
          }
          const clearedOk = clearAllAppStorage();
          storageOptIn = false;
          el('saveLocalBtn').setAttribute('aria-pressed', 'false');
          if (!clearedOk) {
            // P1-01: Retain optInGen so retrying Clear Saved after storage recovers deletes all 4 keys!
            updateStorageBanner('cleanup');
            showToast(t('toastClearFailed'));
            return;
          }
          optInGen = null;
          if (storageBannerMode === 'cleanup') updateStorageBanner('none');
          clearAllHistory(state);
        }
      });

      el('shareIncludeScenarioBtn')?.addEventListener('click', () => {
        shareIncludeScenario = !shareIncludeScenario;
        el('shareIncludeScenarioBtn').setAttribute('aria-pressed', shareIncludeScenario ? 'true' : 'false');
      });

      // Guardrail #9: Re-evaluate live Europe/Oslo date at start of EVERY action handler!
      if (el('shareBtn')) {
        el('shareBtn').onclick = async () => {
          const fresh = render();
          if (!fresh.ok || !lastValidResult) return;
          const base = buildCleanUrl();
          const url = shareIncludeScenario && base ? `${base}${encodeScenarioHash(state)}` : base;
          const title = document.title;
          const payload = shareIncludeScenario
            ? (url ? { title, text: buildSummaryText(), url } : { title, text: buildSummaryText() })
            : (url ? { title, url } : { title });
          if (typeof navigator.share === 'function') {
            try {
              await navigator.share(payload);
              return;
            } catch (err) {
              if (err && err.name === 'AbortError') return;
            }
          }
          const fallback = shareIncludeScenario
            ? (url ? `${buildSummaryText()}\n${url}` : buildSummaryText())
            : (url || title);
          await copyTextSafe(fallback, t('shareCopied'));
        };
      }

      if (el('share')) {
        el('share').onclick = async () => {
          const cleanUrl = buildCleanUrl();
          const title = document.title;
          if (typeof navigator.share === 'function') {
            try {
              await navigator.share(cleanUrl ? { title, url: cleanUrl } : { title });
              return;
            } catch (err) {
              if (err && err.name === 'AbortError') return;
            }
          }
          await copyTextSafe(cleanUrl || title, t('shareCopied'));
        };
      }

      if (el('copySummaryBtn')) {
        el('copySummaryBtn').onclick = () => {
          const fresh = render();
          if (!fresh.ok || !lastValidResult) return;
          copyTextSafe(buildSummaryText(), t('copied'));
        };
      }
      if (el('exportCsvBtn')) {
        el('exportCsvBtn').onclick = () => {
          const fresh = render();
          if (!fresh.ok || !lastValidResult) return;
          exportCsv();
        };
      }
      if (el('printBtn')) {
        el('printBtn').onclick = () => {
          const fresh = render();
          if (!fresh.ok || !lastValidResult) return;
          window.print();
        };
      }

      // Guardrail #6: Never let #resetBtn overwrite toastSaveFailed with toastReset!
      const doReset = () => {
        editingDomId = null;
        toastUndoSnapshot = { ...state };
        drafts = {};
        clearHashErrorOnUserAction();
        state = { ...DEFAULT_STATE };
        historyStack.push({ state: { ...state }, drafts: {} }, 'reset');
        const out = render();
        const savedOk = out.ok ? saveStateIfOptIn() : true;
        if (savedOk) showToast(t('toastReset'), { withUndo: true });
      };
      el('resetBtn')?.addEventListener('click', doReset);
      el('errorReset')?.addEventListener('click', () => {
        if (el('errorBanner')) el('errorBanner').hidden = true;
        doReset();
      });

      el('undoBtn')?.addEventListener('click', () => {
        if (!toastUndoSnapshot) return;
        editingDomId = null;
        state = { ...toastUndoSnapshot };
        toastUndoSnapshot = null;
        drafts = {};
        historyStack.push({ state: { ...state }, drafts: {} }, 'undo-reset');
        const out = render();
        if (out.ok) saveStateIfOptIn();
      });

      // Guardrail #7 + P1-01: Strict ownership check; NEVER release optInGen/corruptSeenGen before clearAllAppStorage() succeeds!
      const clearSaved = ({ allowCorruptMatch = false } = {}) => {
        const liveGenRes = safeGetStorageItem(OPTIN_GEN_KEY);
        if (!liveGenRes.ok) {
          showToast(t('toastClearFailed'));
          return;
        }
        const ownsGen = (optInGen !== null && liveGenRes.value === optInGen)
          || (allowCorruptMatch && corruptSeenGen !== null && liveGenRes.value === corruptSeenGen);
        const canDelete = liveGenRes.ok && (!liveGenRes.value || ownsGen);

        if (!canDelete) {
          editingDomId = null;
          storageOptIn = false;
          optInGen = null;
          storageCorruptError = false;
          corruptSeenGen = null;
          if (el('saveLocalBtn')) el('saveLocalBtn').setAttribute('aria-pressed', 'false');
          updateStorageBanner('conflict');
          drafts = {};
          clearHashErrorOnUserAction();
          state = { ...DEFAULT_STATE };
          clearAllHistory(state);
          render();
          return;
        }

        const clearedOk = clearAllAppStorage();
        if (!clearedOk) {
          // P1-01: Keep optInGen & corruptSeenGen intact so retrying Clear Saved after storage recovers deletes all 4 keys!
          storageOptIn = false;
          if (el('saveLocalBtn')) el('saveLocalBtn').setAttribute('aria-pressed', 'false');
          if (storageBannerMode !== 'corrupt') updateStorageBanner('cleanup');
          showToast(t('toastClearFailed'));
          return;
        }

        editingDomId = null;
        storageOptIn = false;
        optInGen = null;
        storageCorruptError = false;
        corruptSeenGen = null;
        if (el('saveLocalBtn')) el('saveLocalBtn').setAttribute('aria-pressed', 'false');
        updateStorageBanner('none');
        drafts = {};
        clearHashErrorOnUserAction();
        state = { ...DEFAULT_STATE };
        clearAllHistory(state);
        render();
        showToast(t('toastSavedClear'));
      };
      el('clearSavedBtn')?.addEventListener('click', () => clearSaved({ allowCorruptMatch: false }));
      el('recoverStorageBtn')?.addEventListener('click', () => {
        if (storageBannerMode === 'conflict') {
          updateStorageBanner('none');
          return;
        }
        clearSaved({ allowCorruptMatch: true });
      });

      el('help')?.addEventListener('click', () => {
        const dlg = el('helpDialog');
        if (dlg && typeof dlg.showModal === 'function') dlg.showModal();
      });
      el('closeHelpBtn')?.addEventListener('click', () => {
        const dlg = el('helpDialog');
        if (dlg && dlg.open && typeof dlg.close === 'function') dlg.close();
      });

      const grid = document.querySelector('.workbench-grid');
      for (const btn of document.querySelectorAll('.tab-btn')) {
        btn.addEventListener('click', () => {
          if (grid) grid.dataset.activeTab = btn.dataset.tab;
          for (const b of document.querySelectorAll('.tab-btn')) {
            b.classList.toggle('is-active', b === btn);
          }
        });
      }

      window.addEventListener('hashchange', () => {
        const status = parseScenarioHashStatus(location.hash);
        if (status.status === 'empty') {
          activeHashError = null;
          clearAllHistory(state);
          render();
        } else if (status.status === 'invalid') {
          activeHashError = status.reason || 'invalid-hash';
          clearAllHistory(state);
          render();
        } else if (status.status === 'valid' && status.state) {
          activeHashError = null;
          editingDomId = null;
          drafts = {};
          state = { ...status.state };
          clearAllHistory(state);
          render();
        }
      });

      // Guardrail #9: Re-evaluate live Europe/Oslo date on visibilitychange & focus!
      document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'visible') render();
      });
      window.addEventListener('focus', () => render());

      let printSavedDetails = null;
      window.addEventListener('beforeprint', () => {
        // P1-03: Always re-evaluate live Europe/Oslo date before native browser print!
        render();
        if (printSavedDetails) return;
        const list = [...document.querySelectorAll('main details')];
        printSavedDetails = list.map(d => ({ el: d, open: d.open }));
        for (const d of list) d.open = true;
      });
      window.addEventListener('afterprint', () => {
        if (!printSavedDetails) return;
        for (const item of printSavedDetails) item.el.open = item.open;
        printSavedDetails = null;
      });

      window.addEventListener('error', () => { if (el('errorBanner')) el('errorBanner').hidden = false; });
      window.addEventListener('unhandledrejection', () => { if (el('errorBanner')) el('errorBanner').hidden = false; });
    }

    if (el('version') && typeof RELEASE === 'string') el('version').textContent = RELEASE;
    if (el('activeVersion') && typeof RELEASE === 'string') el('activeVersion').textContent = RELEASE;

    applyTranslations();
    wireEvents();
    render();
    globalThis.webAppCanReload = () => Object.keys(drafts).length === 0;
  }

  if (isNodeCjs) {
    module.exports = {
      LAW_META,
      todayIsoInOslo,
      isLawReviewDue,
      CAP_ORE,
      BLAA_CAP_ORE,
      MAX_MONEY_ORE,
      VALID_AGE_BANDS,
      VALID_SERVICE_PERIODS,
      VALID_PAYMENT_MODES,
      VALID_BOOL_FLAGS,
      MONEY_FIELD_DEFS,
      INT_FIELD_BOUNDS,
      DEFAULT_STATE,
      SCENARIO_PRESETS,
      formatOreForInput,
      fmtNokOre,
      parseNokOreStrict,
      parseIntStrict,
      normalizeStateRuntime,
      encodeScenarioHash,
      parseScenarioHash,
      parseScenarioHashStatus,
      computeNoFrikort,
      evaluateRuntimeWithDrafts
    };
  }
})();

;(() => {
  const b = typeof document !== 'undefined' && document.getElementById('helpShareApp');
  if (!b || b.dataset.boundShareApp) return;
  b.dataset.boundShareApp = '1';
  b.addEventListener('click', async () => {
    const u = (location.protocol === 'http:' || location.protocol === 'https:') ? (location.origin + location.pathname) : location.href;
    const title = document.title || '';
    try {
      if (navigator.share) { await navigator.share({ title, url: u }); return; }
    } catch (e) { if (e && e.name === 'AbortError') return; }
    try { await navigator.clipboard.writeText(u); } catch { window.prompt('URL', u); }
  });
})();

/* taione-share-result-v1 */
;(function () {
  if (typeof document === 'undefined' || typeof window === 'undefined') return;
  function getFields() {
    var form = document.querySelector('main form') || document.querySelector('form') || document.querySelector('main') || document.body;
    if (!form) return [];
    var out = [];
    var nodes = form.querySelectorAll('input, select');
    for (var i = 0; i < nodes.length; i++) {
      var el = nodes[i];
      if (!el.id || el.id === 'langSelect' || el.id === 'manualCopyArea' || el.id === 'manualCopyInput') continue;
      if (el.type === 'hidden' || el.type === 'file' || el.type === 'button' || el.type === 'submit' || el.type === 'reset') continue;
      out.push(el);
    }
    return out;
  }
  function encodeState() {
    var fields = getFields();
    var obj = {};
    for (var i = 0; i < fields.length; i++) {
      var el = fields[i];
      if (el.type === 'checkbox') obj[el.id] = el.checked ? 1 : 0;
      else if (el.type === 'radio') { if (el.checked) obj[el.id] = 1; }
      else if (el.value !== '') obj[el.id] = el.value;
    }
    try { return encodeURIComponent(JSON.stringify(obj)); } catch (_) { return ''; }
  }
  function applyHashState() {
    var h = location.hash || '';
    if (h.indexOf('#s=') !== 0) return;
    var raw = h.slice(3);
    if (!raw || raw.length > 4096) return;
    var data;
    try { data = JSON.parse(decodeURIComponent(raw)); } catch (_) { return; }
    if (!data || typeof data !== 'object' || Array.isArray(data)) return;
    var fields = getFields();
    var changed = false;
    for (var i = 0; i < fields.length; i++) {
      var el = fields[i];
      if (!Object.prototype.hasOwnProperty.call(data, el.id)) continue;
      var val = data[el.id];
      if (el.type === 'checkbox') {
        el.checked = Boolean(val);
        el.dispatchEvent(new Event('change', { bubbles: true }));
        changed = true;
      } else if (el.type === 'radio') {
        if (val) { el.checked = true; el.dispatchEvent(new Event('change', { bubbles: true })); changed = true; }
      } else if (typeof val === 'string' || typeof val === 'number') {
        el.value = String(val);
        el.dispatchEvent(new Event(el.tagName === 'SELECT' ? 'change' : 'input', { bubbles: true }));
        changed = true;
      }
    }
    if (changed && typeof window.recalc === 'function') { try { window.recalc(); } catch (_) {} }
  }
  function buildSummary() {
    var lines = [document.title || 'TaiOne'];
    for (var i = 0; i < 4; i++) {
      var v = document.getElementById('kpi' + i + 'Val');
      if (!v) continue;
      var txt = (v.textContent || '').trim();
      if (!txt || txt === '—' || txt === '-') continue;
      var card = v.closest('.kpi, .kpi-card, .metric, div');
      var lblEl = card ? card.querySelector('.kpi-label, .label, dt, small, span') : null;
      var lbl = lblEl && lblEl !== v ? (lblEl.textContent || '').trim() : '';
      lines.push(lbl ? (lbl + ': ' + txt) : txt);
    }
    if (lines.length === 1) {
      var dts = document.querySelectorAll('main dt');
      for (var j = 0; j < Math.min(4, dts.length); j++) {
        var dd = dts[j].nextElementSibling;
        if (dd && dd.tagName === 'DD' && (dd.textContent || '').trim() && (dd.textContent || '').trim() !== '—') {
          lines.push((dts[j].textContent || '').trim() + ': ' + (dd.textContent || '').trim());
        }
      }
    }
    var isHttp = /^https?:$/.test(location.protocol);
    var url = '';
    if (isHttp) {
      var enc = encodeState();
      url = location.origin + location.pathname + (location.search || '') + (enc ? '#s=' + enc : '');
      lines.push(url);
    }
    return { title: document.title || 'TaiOne', text: lines.join('\n'), url: url };
  }
  function getMsg(key, fallback) {
    var lang = document.documentElement.lang || 'en';
    var M = (typeof messages === 'object' && messages) ? messages : (window.messages || null);
    if (M) {
      var d = M[lang] || M[lang.split('-')[0]] || M.en;
      if (d && d[key]) return d[key];
    }
    return fallback;
  }
  function initShareResult() {
    applyHashState();
    var btn = document.getElementById('shareResultBtn');
    if (!btn) return;
    var copyBtn = document.getElementById('copyBtn');
    if (copyBtn && typeof MutationObserver !== 'undefined') {
      btn.disabled = !!copyBtn.disabled;
      new MutationObserver(function () { btn.disabled = !!copyBtn.disabled; })
        .observe(copyBtn, { attributes: true, attributeFilter: ['disabled'] });
    }
    btn.addEventListener('click', function () {
      var payload = buildSummary();
      if (navigator.share) {
        var shareData = payload.url ? { title: payload.title, text: payload.text, url: payload.url } : { title: payload.title, text: payload.text };
        navigator.share(shareData).catch(function (err) {
          if (err && err.name === 'AbortError') return;
          fallbackCopy(payload.text, btn);
        });
        return;
      }
      fallbackCopy(payload.text, btn);
    });
  }
  function fallbackCopy(text, btn) {
    var orig = btn.textContent;
    var okMsg = getMsg('shareCopied', 'Copied');
    var showOk = function () {
      btn.textContent = okMsg;
      setTimeout(function () { btn.textContent = getMsg('shareResult', orig); }, 1800);
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(showOk).catch(function () { showManual(text); });
    } else {
      showManual(text);
    }
  }
  function showManual(text) {
    var box = document.getElementById('manualCopyBox');
    var area = document.getElementById('manualCopyArea') || document.getElementById('manualCopyInput');
    if (box && area) {
      area.value = text;
      box.hidden = false;
      area.focus();
      area.select();
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(initShareResult, 0); });
  else setTimeout(initShareResult, 0);
})();
