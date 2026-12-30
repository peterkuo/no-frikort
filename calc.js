'use strict';

// Single-source-of-truth adapter delegating all Norway 2026 Frikort for helsetjenester
// (Folketrygdloven § 5-3 & § 5-25, FOR-2020-12-18-2990, Blåreseptforskriften § 8)
// exact BigInt integer-øre calculations to calculator-kit v1.1.0 + calc-descriptor.js.
const NoFrikortCalc = (() => {
  const isNodeCjs = typeof module !== 'undefined' && typeof require === 'function';
  const CK = isNodeCjs
    ? require('./calc-kit.js')
    : (typeof CalculatorKit !== 'undefined' ? CalculatorKit : null);
  const DESCRIPTOR = isNodeCjs
    ? require('./calc-descriptor.js')
    : (typeof CalculatorDescriptor !== 'undefined' ? CalculatorDescriptor : null);

  if (!CK || !DESCRIPTOR) {
    throw new Error('CalculatorKit runtime and CalculatorDescriptor must be loaded before calc.js');
  }

  const kitEngine = CK.createCalculatorEngine(DESCRIPTOR);
  const P2026 = DESCRIPTOR.params.no2026;

  const LAW_META = Object.freeze({
    region: 'NO',
    jurisdiction: DESCRIPTOR.LAW_META.jurisdiction,
    taxYear: Number(DESCRIPTOR.LAW_META.taxYear),
    effectiveFrom: DESCRIPTOR.LAW_META.effectiveFrom,
    effectiveTo: DESCRIPTOR.LAW_META.effectiveTo,
    reviewDue: DESCRIPTOR.LAW_META.reviewDue,
    timeZone: DESCRIPTOR.LAW_META.timeZone,
    authority: DESCRIPTOR.LAW_META.authority,
    officialUrl: DESCRIPTOR.LAW_META.officialUrl
  });

  function todayIsoInOslo(now = new Date()) {
    if (!(now instanceof Date) || Number.isNaN(now.getTime())) {
      throw new TypeError('todayIsoInOslo requires a valid Date');
    }
    const parts = Object.fromEntries(
      new Intl.DateTimeFormat('en-CA', {
        timeZone: LAW_META.timeZone || 'Europe/Oslo',
        year: 'numeric',
        month: '2-digit',
        day: '2-digit'
      }).formatToParts(now).map(p => [p.type, p.value])
    );
    return `${parts.year}-${parts.month}-${parts.day}`;
  }

  function isLawReviewDue(now = new Date()) {
    const localDay = Number(todayIsoInOslo(now).replaceAll('-', ''));
    return localDay >= Number(LAW_META.reviewDue.replaceAll('-', ''));
  }

  const CAP_ORE = Number(P2026.capOre); // 327800 (NOK 3,278.00)
  const BLAA_CAP_ORE = Number(P2026.blaaCapOre); // 40000 (NOK 400.00)
  const MAX_MONEY_ORE = Number(P2026.maxMoneyOre); // 5000000 (NOK 50,000.00)

  const VALID_AGE_BANDS = Object.freeze(['adult_18_plus', 'age_16_17', 'under_16']);
  const VALID_SERVICE_PERIODS = Object.freeze(['post_2026_08_01', 'pre_2026_08_01']);
  const VALID_PAYMENT_MODES = Object.freeze(['paid', 'planned']);
  const VALID_BOOL_FLAGS = Object.freeze(['0', '1']);

  const MONEY_FIELD_DEFS = Object.freeze([
    ['priorYtdPaidOre', 'priorYtdPaidNok'],
    ['patientTravelQualifyingOre', 'patientTravelQualifyingNok'],
    ['blaaDispensing1Ore', 'blaaDispensing1Nok'],
    ['blaaDispensing2Ore', 'blaaDispensing2Nok'],
    ['blaaDispensing3Ore', 'blaaDispensing3Nok'],
    ['blaaDispensing4Ore', 'blaaDispensing4Nok'],
    ['materiellOre', 'materiellNok'],
    ['whitePrescriptionOre', 'whitePrescriptionNok'],
    ['noShowFeeOre', 'noShowFeeNok'],
    ['routineDentalOre', 'routineDentalNok'],
    ['freeChoiceTravelOre', 'freeChoiceTravelNok'],
    ['otherNonQualifyingOre', 'otherNonQualifyingNok']
  ]);

  const INT_FIELD_BOUNDS = Object.freeze({
    birthYear: [1900, 2026],
    gpDayCount: [0, 200],
    gpEveningCount: [0, 200],
    gpSpecDayCount: [0, 200],
    gpSpecEveningCount: [0, 200],
    labTestCount: [0, 200],
    gpXrayCount: [0, 200],
    outpatientSomaticCount: [0, 200],
    hospitalImagingCount: [0, 200],
    mentalHealthStandardCount: [0, 200],
    mentalHealthExtendedCount: [0, 200],
    physioCount: [0, 200],
    physioExtra10MinCount: [0, 400],
    manualTherapyCount: [0, 200],
    manualExtra10MinCount: [0, 400],
    blaaCappedCount: [0, 200]
  });

  const DEFAULT_STATE = Object.freeze({
    birthYear: 1985,
    ageBand: 'adult_18_plus',
    servicePeriod: 'post_2026_08_01',
    isMinstepensjonist: '0',
    yrkesskadeExempt: '0',
    priorYtdPaidOre: 0,
    alreadyHoldsFrikort: '0',
    newVisitsPaymentMode: 'paid',
    gpDayCount: 0,
    gpEveningCount: 0,
    gpSpecDayCount: 3,
    gpSpecEveningCount: 0,
    labTestCount: 2,
    gpXrayCount: 0,
    outpatientSomaticCount: 0,
    hospitalImagingCount: 0,
    mentalHealthStandardCount: 0,
    mentalHealthExtendedCount: 0,
    physioCount: 0,
    physioExtra10MinCount: 0,
    manualTherapyCount: 0,
    manualExtra10MinCount: 0,
    patientTravelQualifyingOre: 0,
    blaaDispensing1Ore: 50000,
    blaaDispensing2Ore: 90000,
    blaaDispensing3Ore: 0,
    blaaDispensing4Ore: 0,
    blaaCappedCount: 0,
    materiellOre: 0,
    whitePrescriptionOre: 0,
    noShowFeeOre: 0,
    routineDentalOre: 0,
    freeChoiceTravelOre: 0,
    otherNonQualifyingOre: 0
  });

  const ZERO_COUNTS_BASE = Object.freeze({
    ...DEFAULT_STATE,
    gpSpecDayCount: 0,
    labTestCount: 0,
    blaaDispensing1Ore: 0,
    blaaDispensing2Ore: 0
  });

  const SCENARIO_PRESETS = Object.freeze({
    routineAdultBelowCap: Object.freeze({ ...DEFAULT_STATE }),
    exceedsCapPaidRefund: Object.freeze({
      ...ZERO_COUNTS_BASE,
      birthYear: 1980,
      outpatientSomaticCount: 4,
      hospitalImagingCount: 2,
      physioCount: 2,
      blaaCappedCount: 3
    }),
    youthMentalHealth26: Object.freeze({
      ...ZERO_COUNTS_BASE,
      birthYear: 2000,
      gpSpecDayCount: 2,
      mentalHealthStandardCount: 4,
      mentalHealthExtendedCount: 1
    }),
    minstepensjonistCap: Object.freeze({
      ...ZERO_COUNTS_BASE,
      birthYear: 1955,
      isMinstepensjonist: '1',
      gpSpecEveningCount: 5,
      outpatientSomaticCount: 4,
      blaaCappedCount: 8
    })
  });

  const RUNTIME_STATE_KEY_SET = new Set(Object.keys(DEFAULT_STATE));
  const DRAFT_KEY_SET = new Set([
    ...Object.keys(INT_FIELD_BOUNDS),
    ...MONEY_FIELD_DEFS.map(([, nokKey]) => nokKey)
  ]);
  const COMPUTE_ALLOWED_KEY_SET = new Set([
    ...RUNTIME_STATE_KEY_SET,
    ...DRAFT_KEY_SET,
    'evaluationDate'
  ]);

  function hasDisallowedOwnKeys(obj, allowedSet) {
    if (!obj || typeof obj !== 'object' || Array.isArray(obj)) return true;
    if (Object.getOwnPropertySymbols(obj).length > 0) return true;
    for (const k of Object.getOwnPropertyNames(obj)) {
      if (!allowedSet.has(k)) return true;
      const desc = Object.getOwnPropertyDescriptor(obj, k);
      if (!desc || !desc.enumerable || desc.value === undefined) return true;
    }
    return false;
  }

  function formatOreForInput(ore) {
    const n = typeof ore === 'bigint' ? ore : BigInt(Math.trunc(ore));
    const neg = n < 0n;
    const abs = neg ? -n : n;
    const whole = abs / 100n;
    const frac = (abs % 100n).toString().padStart(2, '0');
    return `${neg ? '-' : ''}${whole}.${frac}`;
  }

  function fmtNokOre(ore, lang = 'nb') {
    const n = typeof ore === 'bigint' ? ore : BigInt(Math.trunc(ore));
    const neg = n < 0n;
    const abs = neg ? -n : n;
    const wholeStr = (abs / 100n).toString();
    const fracStr = (abs % 100n).toString().padStart(2, '0');
    if (lang === 'en') {
      const grouped = wholeStr.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
      return `${neg ? '−' : ''}NOK ${grouped}.${fracStr}`;
    }
    const grouped = wholeStr.replace(/\B(?=(\d{3})+(?!\d))/g, '\u00A0');
    return `${neg ? '−' : ''}${grouped},${fracStr}\u00A0kr`;
  }

  function parseNokOreStrict(raw, { min = 0, max = MAX_MONEY_ORE } = {}) {
    if (typeof raw !== 'string') return null;
    const p = CK.parseStrictInputNumber(raw, {
      digits: 2,
      decimal: '.',
      group: ',',
      allowGrouping: false,
      allowSpaceGrouping: false,
      signed: false,
      min: BigInt(min),
      max: BigInt(max)
    });
    if (p.status !== 'ok') return null;
    return Number(p.value);
  }

  function parseIntStrict(raw, { min = 0, max = 9999 } = {}) {
    if (typeof raw !== 'string') return null;
    const p = CK.parseStrictInputNumber(raw, {
      digits: 0,
      decimal: '.',
      group: ',',
      allowGrouping: false,
      allowSpaceGrouping: false,
      signed: false,
      min: BigInt(min),
      max: BigInt(max)
    });
    if (p.status !== 'ok') return null;
    return Number(p.value);
  }

  function validateCrossFieldContradictions(st) {
    const turningAge = 2026 - st.birthYear;
    if (st.ageBand === 'under_16' && turningAge > 16) {
      return { ok: false, errorField: 'ageBand', reason: 'age-birthyear-mismatch' };
    }
    if (st.ageBand === 'age_16_17' && (turningAge < 16 || turningAge > 18)) {
      return { ok: false, errorField: 'ageBand', reason: 'age-birthyear-mismatch' };
    }
    if (st.ageBand === 'adult_18_plus' && turningAge < 18) {
      return { ok: false, errorField: 'ageBand', reason: 'age-birthyear-mismatch' };
    }
    if (st.isMinstepensjonist === '1' && st.ageBand !== 'adult_18_plus') {
      return { ok: false, errorField: 'isMinstepensjonist', reason: 'minstepensjonist-requires-adult' };
    }
    if (st.physioExtra10MinCount > 0 && st.physioCount === 0) {
      return { ok: false, errorField: 'physioExtra10MinCount', reason: 'physio-extra-without-session' };
    }
    if (st.manualExtra10MinCount > 0 && st.manualTherapyCount === 0) {
      return { ok: false, errorField: 'manualExtra10MinCount', reason: 'manual-extra-without-session' };
    }
    if (st.alreadyHoldsFrikort === '1' && st.priorYtdPaidOre > 0 && st.priorYtdPaidOre < CAP_ORE) {
      return { ok: false, errorField: 'priorYtdPaidNok', reason: 'frikort-requires-cap-reached' };
    }
    return { ok: true };
  }

  function normalizeStateRuntime(raw) {
    if (hasDisallowedOwnKeys(raw, RUNTIME_STATE_KEY_SET)) {
      throw new TypeError('Unknown or invalid key in state');
    }
    const merged = { ...DEFAULT_STATE, ...raw };
    if (!VALID_AGE_BANDS.includes(merged.ageBand)) throw new TypeError('Invalid ageBand');
    if (!VALID_SERVICE_PERIODS.includes(merged.servicePeriod)) throw new TypeError('Invalid servicePeriod');
    if (!VALID_PAYMENT_MODES.includes(merged.newVisitsPaymentMode)) throw new TypeError('Invalid newVisitsPaymentMode');
    for (const flagKey of ['isMinstepensjonist', 'yrkesskadeExempt', 'alreadyHoldsFrikort']) {
      if (!VALID_BOOL_FLAGS.includes(merged[flagKey])) throw new TypeError(`Invalid ${flagKey}`);
    }
    for (const [k, [min, max]] of Object.entries(INT_FIELD_BOUNDS)) {
      const v = merged[k];
      if (typeof v !== 'number' || !Number.isInteger(v) || v < min || v > max) {
        throw new TypeError(`Invalid integer field ${k}`);
      }
    }
    for (const [oreKey] of MONEY_FIELD_DEFS) {
      const v = merged[oreKey];
      if (typeof v !== 'number' || !Number.isInteger(v) || v < 0 || v > MAX_MONEY_ORE) {
        throw new TypeError(`Invalid ore field ${oreKey}`);
      }
    }
    return merged;
  }

  function stateToEngineInputs(st) {
    const out = {
      birthYear: String(st.birthYear),
      ageBand: st.ageBand,
      servicePeriod: st.servicePeriod,
      isMinstepensjonist: st.isMinstepensjonist,
      yrkesskadeExempt: st.yrkesskadeExempt,
      alreadyHoldsFrikort: st.alreadyHoldsFrikort,
      newVisitsPaymentMode: st.newVisitsPaymentMode
    };
    for (const k of Object.keys(INT_FIELD_BOUNDS)) {
      out[k] = String(st[k]);
    }
    for (const [oreKey, nokKey] of MONEY_FIELD_DEFS) {
      out[nokKey] = formatOreForInput(st[oreKey]);
    }
    return out;
  }

  function failResult(errorField, reason) {
    return {
      ok: false,
      actionsAllowed: false,
      errorField: errorField || null,
      reason: reason || 'invalid-input',
      snapshot: null
    };
  }

  function computeNoFrikort(input = {}, options = {}) {
    if (hasDisallowedOwnKeys(input, COMPUTE_ALLOWED_KEY_SET)) {
      return failResult(null, 'unknown-input-key');
    }
    if (!options || typeof options !== 'object' || Array.isArray(options)) {
      return failResult(null, 'invalid-options');
    }
    let evalDate = options.evaluationDate ?? input.evaluationDate ?? '2026-09-15';
    if (options.evaluationDate !== undefined && input.evaluationDate !== undefined && options.evaluationDate !== input.evaluationDate) {
      return failResult('evaluationDate', 'conflicting-evaluation-date');
    }
    if (typeof evalDate !== 'string' || CK.parseStrictIsoDate(evalDate).status !== 'ok') {
      return failResult('evaluationDate', 'invalid-evaluation-date');
    }

    const candidate = { ...DEFAULT_STATE };
    for (const [oreKey, nokKey] of MONEY_FIELD_DEFS) {
      const hasOre = Object.prototype.hasOwnProperty.call(input, oreKey);
      const hasNok = Object.prototype.hasOwnProperty.call(input, nokKey);
      if (hasOre && hasNok) return failResult(nokKey, 'conflicting-money-fields');
      if (hasOre) {
        const v = input[oreKey];
        if (typeof v !== 'number' || !Number.isInteger(v) || v < 0 || v > MAX_MONEY_ORE) {
          return failResult(oreKey, 'invalid-money-ore');
        }
        candidate[oreKey] = v;
      } else if (hasNok) {
        const raw = input[nokKey];
        const str = typeof raw === 'number' && Number.isFinite(raw) ? String(raw) : raw;
        const parsed = parseNokOreStrict(str, { min: 0, max: MAX_MONEY_ORE });
        if (parsed === null) return failResult(nokKey, 'invalid-money-input');
        candidate[oreKey] = parsed;
      }
    }

    for (const [k, [min, max]] of Object.entries(INT_FIELD_BOUNDS)) {
      if (!Object.prototype.hasOwnProperty.call(input, k)) continue;
      const raw = input[k];
      if (typeof raw === 'number') {
        if (!Number.isInteger(raw) || raw < min || raw > max) return failResult(k, 'invalid-int');
        candidate[k] = raw;
      } else if (typeof raw === 'string') {
        const parsed = parseIntStrict(raw, { min, max });
        if (parsed === null) return failResult(k, 'invalid-int');
        candidate[k] = parsed;
      } else {
        return failResult(k, 'invalid-int');
      }
    }

    const enumChecks = [
      ['ageBand', VALID_AGE_BANDS],
      ['servicePeriod', VALID_SERVICE_PERIODS],
      ['newVisitsPaymentMode', VALID_PAYMENT_MODES],
      ['isMinstepensjonist', VALID_BOOL_FLAGS],
      ['yrkesskadeExempt', VALID_BOOL_FLAGS],
      ['alreadyHoldsFrikort', VALID_BOOL_FLAGS]
    ];
    for (const [k, allowed] of enumChecks) {
      if (!Object.prototype.hasOwnProperty.call(input, k)) continue;
      const v = input[k];
      if (typeof v !== 'string' || !allowed.includes(v)) return failResult(k, 'invalid-enum');
      candidate[k] = v;
    }

    const crossCheck = validateCrossFieldContradictions(candidate);
    if (!crossCheck.ok) return failResult(crossCheck.errorField, crossCheck.reason);

    const engRes = kitEngine.evaluate(stateToEngineInputs(candidate), { evaluationDate: evalDate });
    if (!engRes.actionsAllowed || !engRes.snapshot) {
      return failResult(engRes.errorField || null, engRes.reason || 'engine-blocked');
    }

    const o = engRes.snapshot.outputs;
    const toNum = v => (typeof v === 'bigint' ? Number(v) : v);

    return {
      ok: true,
      actionsAllowed: true,
      errorField: null,
      reason: null,
      ruleSetId: engRes.snapshot.ruleSetId,
      evaluationDate: evalDate,
      snapshot: engRes.snapshot,
      state: candidate,
      capOre: toNum(o.capOre),
      turningAgeIn2026: toNum(o.turningAgeIn2026),
      isGenerallyExempt: Boolean(o.isGenerallyExempt),
      isMentalHealthYouthExempt: Boolean(o.isMentalHealthYouthExempt),
      gpPayableOre: toNum(o.gpPayableOre),
      hospitalSomaticPayableOre: toNum(o.hospitalSomaticPayableOre),
      mentalHealthPayableOre: toNum(o.mentalHealthPayableOre),
      physioPayableOre: toNum(o.physioPayableOre),
      travelPayableOre: toNum(o.travelPayableOre),
      blaaPayableOre: toNum(o.blaaPayableOre),
      allNewServicesGrossOre: toNum(o.allNewServicesGrossOre),
      newQualifyingOre: toNum(o.newQualifyingOre),
      exemptionSavingsOre: toNum(o.exemptionSavingsOre),
      totalQualifyingBeforeCapOre: toNum(o.totalQualifyingBeforeCapOre),
      frikortReached: Boolean(o.frikortReached),
      remainingToFrikortOre: toNum(o.remainingToFrikortOre),
      effectiveQualifyingOutOfPocketOre: toNum(o.effectiveQualifyingOutOfPocketOre),
      automaticCashRefundOre: toNum(o.automaticCashRefundOre),
      waivedAfterCapOre: toNum(o.waivedAfterCapOre),
      newPaidOutOfPocketOre: toNum(o.newPaidOutOfPocketOre),
      nonQualifyingTotalOre: toNum(o.nonQualifyingTotalOre),
      grandTotalOutOfPocketOre: toNum(o.grandTotalOutOfPocketOre),
      progressPctTenths: toNum(o.progressPctTenths)
    };
  }

  function evaluateRuntimeWithDrafts(stateObj, draftsObj = {}, options = {}) {
    if (hasDisallowedOwnKeys(stateObj, RUNTIME_STATE_KEY_SET)) {
      return failResult(null, 'unknown-state-key');
    }
    if (hasDisallowedOwnKeys(draftsObj, DRAFT_KEY_SET)) {
      return failResult(null, 'unknown-draft-key');
    }
    const draftKeys = Object.keys(draftsObj);
    if (draftKeys.length > 0) {
      return failResult(draftKeys[0], 'invalid-draft');
    }
    return computeNoFrikort(stateObj, options);
  }

  function encodeScenarioHash(st) {
    const clean = normalizeStateRuntime(st);
    const params = new URLSearchParams();
    params.set('v', '1');
    for (const [k, val] of Object.entries(clean)) {
      if (val !== DEFAULT_STATE[k]) params.set(k, String(val));
    }
    return '#' + params.toString();
  }

  function parseScenarioHashStatus(hashStr) {
    if (!hashStr || hashStr === '#') return { status: 'empty', state: null, reason: null };
    const raw = hashStr.startsWith('#') ? hashStr.slice(1) : hashStr;
    if (!raw) return { status: 'empty', state: null, reason: null };
    const params = new URLSearchParams(raw);
    if (params.get('v') !== '1') return { status: 'invalid', state: null, reason: 'bad-hash-version' };
    const candidate = { ...DEFAULT_STATE };
    const seen = new Set();
    for (const [k, v] of params.entries()) {
      if (k === 'v') continue;
      if (seen.has(k) || !RUNTIME_STATE_KEY_SET.has(k)) {
        return { status: 'invalid', state: null, reason: 'unknown-hash-key' };
      }
      seen.add(k);
      if (Object.prototype.hasOwnProperty.call(INT_FIELD_BOUNDS, k)) {
        const [min, max] = INT_FIELD_BOUNDS[k];
        const parsed = parseIntStrict(v, { min, max });
        if (parsed === null) return { status: 'invalid', state: null, reason: 'bad-hash-int' };
        candidate[k] = parsed;
      } else if (k.endsWith('Ore')) {
        const parsed = parseIntStrict(v, { min: 0, max: MAX_MONEY_ORE });
        if (parsed === null) return { status: 'invalid', state: null, reason: 'bad-hash-ore' };
        candidate[k] = parsed;
      } else {
        candidate[k] = v;
      }
    }
    try {
      const normalized = normalizeStateRuntime(candidate);
      const check = validateCrossFieldContradictions(normalized);
      if (!check.ok) return { status: 'invalid', state: null, reason: check.reason };
      return { status: 'valid', state: normalized, reason: null };
    } catch {
      return { status: 'invalid', state: null, reason: 'invalid-hash-state' };
    }
  }

  function parseScenarioHash(hashStr) {
    const st = parseScenarioHashStatus(hashStr);
    return st.status === 'valid' ? st.state : null;
  }

  return Object.freeze({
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
  });
})();

if (typeof module !== 'undefined' && module.exports) {
  module.exports = NoFrikortCalc;
}
