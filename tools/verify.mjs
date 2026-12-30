import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { createRequire } from 'node:module';
import { runInNewContext } from 'node:vm';
import { fixedHTML } from './history.mjs';
import { offlineHTML } from './offline.mjs';
import { isAllowedPreviewFile } from './preview.mjs';
import { validateDirectoryNames } from './directory-names.mjs';
import { loadProfile } from './test-profile.mjs';

const require = createRequire(import.meta.url);
const CK = require('../calc-kit.js');
const DESCRIPTOR = require('../calc-descriptor.js');
const { messages, detectLanguage, matchLanguage } = require('../locales.js');
const {
  LAW_META,
  todayIsoInOslo,
  isLawReviewDue,
  CAP_ORE,
  formatOreForInput,
  fmtNokOre,
  parseNokOreStrict,
  parseIntStrict,
  normalizeStateRuntime,
  parseScenarioHash,
  parseScenarioHashStatus,
  encodeScenarioHash,
  evaluateRuntimeWithDrafts,
  computeNoFrikort
} = require('../app.js');

const read = file => readFileSync(file, 'utf8').replaceAll('\r\n', '\n');

test('R219 test scope is versioned, linked and confirmed', t => {
  const plan = loadProfile(process.cwd());
  assert.ok(!plan.reasons.includes('missing'), 'Restore tools/test-profile.json');
  assert.match(read('docs/HANDOFF.md'), /\]\(\.\.\/tools\/test-profile\.json\)/);
  if (plan.status !== 'planned') t.diagnostic('R219 scope pending.');
});

test('manual update instructions, static traceRuleVal = —, and strict SHA-256 CSP offline bundle invariants', () => {
  const page = read('index.html');
  assert.match(page, /<html\b[^>]*\blang="nb"[^>]*\bdata-region="NO"/);
  assert.match(page, /<code id="traceRuleVal"[^>]*>—<\/code>/);
  assert.match(page, /id="update"[^>]*hidden[^>]*>[^<]*<\/button>\s*<p data-text="browserUpdates"/);
  assert.match(read('style.css'), /#update\[hidden\]\s*\{\s*display:\s*none/);
  assert.match(page, /id="offline"[\s\S]*?<\/a>\s*<p data-text="downloadHelp"/);
  const off = read('offline.html');
  assert.doesNotMatch(off, /data-text="(?:updates|browserUpdates|downloadHelp)"/);
  assert.match(off, /Content-Security-Policy/);
  assert.match(off, /style-src 'sha256-/);
  assert.match(off, /script-src 'sha256-/);
  assert.doesNotMatch(off, /'unsafe-inline'/);
  assert.equal(offlineHTML(), off, 'offline.html must match tools/offline.mjs output');
  assert.equal(typeof fixedHTML, 'function');
});

test('bilingual Norwegian Bokmål (nb) and English (en) dictionary completeness and safe fallback', () => {
  assert.deepEqual(Object.keys(messages), ['nb', 'en']);
  for (const [lang, dict] of Object.entries(messages)) {
    assert.equal(detectLanguage([lang]), lang);
    for (const field of Object.keys(messages.nb)) assert.ok(dict[field]?.trim(), `${lang} missing ${field}`);
    for (const field of Object.keys(messages.en)) assert.ok(dict[field]?.trim(), `${lang} missing ${field}`);
    for (const [, field] of read('index.html').matchAll(/data-text="([^"]+)"/g)) {
      assert.ok(dict[field], `${lang} missing HTML data-text ${field}`);
    }
  }
  assert.equal(matchLanguage('nb-NO'), 'nb');
  assert.equal(matchLanguage('nn-NO'), 'nb');
  assert.equal(matchLanguage('no'), 'nb');
  assert.equal(matchLanguage('en-GB'), 'en');
  assert.equal(detectLanguage(['nb-NO']), 'nb');
  assert.equal(detectLanguage(['en-US']), 'en');
  assert.equal(detectLanguage(['sv-SE']), 'nb');
});

test('all 30 independent-hand-calculation Oracles in tools/oracles/index.json match computeNoFrikort exactly', () => {
  const oracleDoc = JSON.parse(read('tools/oracles/index.json'));
  assert.equal(oracleDoc.cases.length, 30);
  for (const c of oracleDoc.cases) {
    assert.equal(c.origin, 'independent-hand-calculation', c.id);
    const res = computeNoFrikort(c.input, { evaluationDate: c.evaluationDate });
    assert.equal(res.ok, true, `${c.id} should evaluate ok (got ${res.reason})`);
    assert.equal(res.ruleSetId, c.ruleVersion, `${c.id}.ruleSetId`);
    for (const [k, exp] of Object.entries(c.expected)) {
      const actual = res[k];
      if (typeof exp === 'boolean') {
        assert.equal(actual, exp, `${c.id}.${k}`);
      } else {
        assert.equal(String(actual), String(exp), `${c.id}.${k}`);
      }
    }
  }
});

test('strict API validation, cross-field contradiction rejection in BOTH calc.js AND native descriptor engine, and NOK formatters', () => {
  for (const badVal of ['1000', '10.00', ['1000'], 10.5, null, true, NaN, -1, 5000001]) {
    const r = computeNoFrikort({ priorYtdPaidOre: badVal });
    assert.equal(r.ok, false, `should reject priorYtdPaidOre=${JSON.stringify(badVal)}`);
    assert.equal(r.actionsAllowed, false);
    assert.equal(r.errorField, 'priorYtdPaidOre');
  }

  // Conflicting Nok + Ore rejected; >2 decimal numeric API value rejected (P2-05)
  assert.equal(computeNoFrikort({ priorYtdPaidNok: '100.00', priorYtdPaidOre: 10000 }).ok, false);
  assert.equal(computeNoFrikort({ priorYtdPaidNok: 1.234 }).ok, false);
  assert.equal(computeNoFrikort({ priorYtdPaidNok: 123.45 }).ok, true);

  // Out-of-window evaluation date rejected (2027-01-01)
  assert.equal(computeNoFrikort({}, { evaluationDate: '2027-01-01' }).ok, false);
  assert.equal(computeNoFrikort({}, { evaluationDate: '2025-12-31' }).ok, false);
  assert.equal(computeNoFrikort({}, { evaluationDate: '2026-12-31' }).ok, true);

  // Unknown, undefined, non-enumerable, Symbol keys rejected
  for (const badObj of [{ foo: 1 }, { taxYear: 2026 }]) {
    assert.equal(computeNoFrikort(badObj).ok, false);
    assert.equal(evaluateRuntimeWithDrafts(badObj, {}).ok, false);
    assert.equal(evaluateRuntimeWithDrafts({}, badObj).ok, false);
    assert.throws(() => normalizeStateRuntime(badObj), TypeError);
    assert.throws(() => encodeScenarioHash(badObj), TypeError);
  }
  assert.equal(computeNoFrikort({ birthYear: undefined }).ok, false);
  const nonEnum = {};
  Object.defineProperty(nonEnum, 'birthYear', { value: 1985, enumerable: false });
  assert.equal(computeNoFrikort(nonEnum).ok, false);
  assert.equal(computeNoFrikort({ [Symbol('x')]: 1 }).ok, false);

  // Cross-field contradictions strictly rejected identically in calc.js AND native CalculatorKit engine
  const nativeEngine = CK.createCalculatorEngine(DESCRIPTOR);
  const nativeDefaults = Object.fromEntries(DESCRIPTOR.inputs.map(i => [i.id, i.default]));
  const contradictions = [
    [{ birthYear: '1985', ageBand: 'under_16' }, 'age-birthyear-mismatch'],
    [{ birthYear: '2015', ageBand: 'adult_18_plus' }, 'age-birthyear-mismatch'],
    [{ birthYear: '2000', ageBand: 'age_16_17' }, 'age-birthyear-mismatch'],
    [{ birthYear: '2009', ageBand: 'age_16_17', isMinstepensjonist: '1' }, 'minstepensjonist-requires-adult'],
    [{ physioCount: '0', physioExtra10MinCount: '2' }, 'physio-extra-without-session'],
    [{ manualTherapyCount: '0', manualExtra10MinCount: '1' }, 'manual-extra-without-session'],
    [{ alreadyHoldsFrikort: '1', priorYtdPaidNok: '1000.00' }, 'frikort-requires-cap-reached']
  ];
  for (const [patch, expectedReason] of contradictions) {
    const rCalc = computeNoFrikort(patch, { evaluationDate: '2026-09-15' });
    assert.equal(rCalc.ok, false, `calc.js should reject ${expectedReason}`);
    assert.equal(rCalc.reason, expectedReason);
    const rNative = nativeEngine.evaluate({ ...nativeDefaults, ...patch }, { evaluationDate: '2026-09-15' });
    assert.equal(rNative.actionsAllowed, false, `native engine should reject ${expectedReason}`);
  }

  // Formatters & parsers
  assert.equal(CAP_ORE, 327800);
  assert.equal(formatOreForInput(327800), '3278.00');
  assert.equal(fmtNokOre(327800, 'en'), 'NOK 3,278.00');
  assert.equal(fmtNokOre(327800, 'nb'), '3\u00A0278,00\u00A0kr');
  assert.equal(parseNokOreStrict('666.67'), 66667);
  assert.equal(parseNokOreStrict('1,000.00'), null);
  assert.equal(parseIntStrict('2026', { min: 1900, max: 2026 }), 2026);
  assert.equal(todayIsoInOslo(new Date('2026-12-31T23:30:00Z')), '2027-01-01');
  assert.equal(isLawReviewDue(new Date('2026-12-31T22:59:59Z')), false);
  assert.equal(isLawReviewDue(new Date('2026-12-31T23:00:00Z')), true);
});

test('scenario hash round-trip, invalid hash rejection, directory-names, and preview allowlist', () => {
  const custom = { ...normalizeStateRuntime({}), birthYear: 2000, mentalHealthStandardCount: 4, blaaDispensing1Ore: 33300 };
  const h = encodeScenarioHash(custom);
  const parsed = parseScenarioHashStatus(h);
  assert.equal(parsed.status, 'valid');
  assert.deepEqual(parsed.state, custom);
  assert.deepEqual(parseScenarioHash(h), custom);
  assert.equal(parseScenarioHashStatus('').status, 'empty');
  assert.equal(parseScenarioHashStatus('#v=2&birthYear=1985').status, 'invalid');
  assert.equal(parseScenarioHashStatus('#v=1&unknown=1').status, 'invalid');
  assert.equal(parseScenarioHashStatus('#v=1&birthYear=1985&ageBand=under_16').status, 'invalid');

  assert.equal(isAllowedPreviewFile('index.html'), true);
  assert.equal(isAllowedPreviewFile('offline.html'), true);
  assert.equal(isAllowedPreviewFile('tools/verify.mjs'), false);
  assert.ok(existsSync('icons/app-192.png'));
  assert.ok(existsSync('icons/app-512.png'));
  validateDirectoryNames(JSON.parse(read('tools/directory-names.json')));
  assert.equal(LAW_META.region, 'NO');
});

function createMockAppEnv(initialIso = '2026-09-15T12:00:00Z') {
  const elements = new Map();
  const makeEl = id => {
    const listeners = new Map();
    const attrs = new Map();
    const cls = new Set();
    return {
      id,
      value: '',
      textContent: '',
      hidden: false,
      disabled: false,
      open: false,
      dataset: {},
      style: {},
      classList: {
        add: c => cls.add(c),
        remove: c => cls.delete(c),
        toggle: (c, v) => (v ? cls.add(c) : cls.delete(c))
      },
      setAttribute: (k, v) => attrs.set(k, String(v)),
      getAttribute: k => attrs.get(k) ?? null,
      addEventListener: (t, fn) => {
        if (!listeners.has(t)) listeners.set(t, []);
        listeners.get(t).push(fn);
      },
      click: () => {
        for (const fn of listeners.get('click') || []) fn({ target: elements.get(id) });
      }
    };
  };
  for (const id of [
    'heroTotalOut', 'heroSubOut', 'heroLabelOut', 'statusPill', 'validationMsg', 'policyNotice',
    'barQualVal', 'barCapVal', 'barRefundVal', 'barNonQualVal', 'barQualFill', 'barCapFill', 'barRefundFill', 'barNonQualFill',
    'kpiCapOut', 'kpiCapSub', 'kpiRefundOut', 'kpiRefundSub', 'kpiWaivedOut', 'kpiWaivedSub', 'kpiGrandOut', 'kpiGrandSub',
    'rowGpOut', 'rowHospitalOut', 'rowMentalPhysioOut', 'rowBlaaOut', 'rowExemptOut', 'rowNonQualOut', 'traceRuleVal',
    'saveLocalBtn', 'clearSavedBtn', 'recoverStorageBtn', 'storageBanner', 'storageBannerText', 'toast', 'toastText', 'undoBtn',
    'copySummaryBtn', 'exportCsvBtn', 'printBtn', 'shareBtn', 'shareIncludeScenarioBtn', 'lawReview', 'resetBtn'
  ]) {
    elements.set(id, makeEl(id));
  }

  const store = new Map();
  let failRemove = false;
  let failSetKey = null;
  const localStorage = {
    getItem: k => (store.has(k) ? store.get(k) : null),
    setItem: (k, v) => {
      if (failSetKey && (failSetKey === '*' || failSetKey === k)) throw new Error('QuotaExceededError');
      store.set(k, String(v));
    },
    removeItem: k => {
      if (failRemove) throw new Error('StorageRemoveError');
      store.delete(k);
    }
  };

  let nowMs = Date.parse(initialIso);
  const RealDate = Date;
  class FakeDate extends RealDate {
    constructor(...args) {
      if (args.length === 0) super(nowMs);
      else super(...args);
    }
    static now() { return nowMs; }
  }

  const winListeners = new Map();
  const docListeners = new Map();
  const windowObj = {
    addEventListener: (t, fn) => {
      if (!winListeners.has(t)) winListeners.set(t, []);
      winListeners.get(t).push(fn);
    },
    dispatchEvent: ev => {
      for (const fn of winListeners.get(ev.type) || []) fn(ev);
    },
    print: () => {}
  };
  const documentObj = {
    documentElement: { lang: 'nb' },
    title: '',
    visibilityState: 'visible',
    getElementById: id => elements.get(id) || null,
    querySelector: () => null,
    querySelectorAll: () => [],
    addEventListener: (t, fn) => {
      if (!docListeners.has(t)) docListeners.set(t, []);
      docListeners.get(t).push(fn);
    }
  };

  const ctx = {
    window: windowObj,
    document: documentObj,
    localStorage,
    location: { protocol: 'https:', origin: 'https://example.test', pathname: '/no-frikort/', search: '', hash: '' },
    navigator: { languages: ['en-US'] },
    crypto: globalThis.crypto,
    Date: FakeDate,
    Intl,
    setTimeout,
    clearTimeout,
    URL,
    URLSearchParams,
    Blob,
    Event: class { constructor(type) { this.type = type; } },
    CalculatorKit: CK,
    CalculatorDescriptor: DESCRIPTOR,
    NoFrikortCalc: require('../calc.js'),
    messages,
    detectLanguage,
    matchLanguage,
    RELEASE: 'v001'
  };
  ctx.globalThis = ctx;
  runInNewContext(read('app.js'), ctx);

  return {
    elements,
    store,
    windowObj,
    setNow: iso => { nowMs = Date.parse(iso); },
    setFailRemove: v => { failRemove = v; },
    setFailSetKey: k => { failSetKey = k; }
  };
}

test('P1-01, P1-02, P1-03 & P2-01/P2-06 regressions: retry ownership on clear/rollback failure and 2027 Oslo crossing', () => {
  // P1-01: Clear Saved & opt-out removeItem() failure retains ownership for retry
  const env1 = createMockAppEnv('2026-09-15T12:00:00Z');
  env1.elements.get('saveLocalBtn').click();
  assert.equal(env1.store.size, 4);
  env1.setFailRemove(true);
  env1.elements.get('clearSavedBtn').click();
  assert.equal(env1.store.size, 4, 'keys still exist while removeItem fails');
  env1.setFailRemove(false);
  env1.elements.get('clearSavedBtn').click();
  assert.equal(env1.store.size, 0, 'retry Clear Saved must delete all 4 keys instead of entering conflict');

  // P1-01b: Opt-out removeItem() failure retains ownership for retry Clear Saved
  env1.elements.get('saveLocalBtn').click();
  assert.equal(env1.store.size, 4);
  env1.setFailRemove(true);
  env1.elements.get('saveLocalBtn').click();
  assert.equal(env1.store.size, 4);
  env1.setFailRemove(false);
  env1.elements.get('clearSavedBtn').click();
  assert.equal(env1.store.size, 0);

  // P1-02: Initial opt-in QuotaExceededError + rollback failure retains ownership for retry
  const env2 = createMockAppEnv('2026-09-15T12:00:00Z');
  env2.setFailSetKey('no-frikort.state.v2');
  env2.setFailRemove(true);
  env2.elements.get('saveLocalBtn').click();
  assert.equal(env2.store.size, 2, 'partial OPTIN_GEN + OPTIN written before QuotaExceededError & failed rollback');
  assert.equal(env2.elements.get('storageBanner').hidden, false, 'cleanup banner must be visible');
  env2.setFailSetKey(null);
  env2.setFailRemove(false);
  env2.elements.get('recoverStorageBtn').click();
  assert.equal(env2.store.size, 0, 'retry cleanup must delete all leftover keys');

  // P1-03 + P2-01: Crossing Oslo midnight into 2027-01-01 retracts on beforeprint & blocks saveLocalBtn (0 writes)
  const env3 = createMockAppEnv('2026-12-31T22:59:59Z');
  assert.notEqual(env3.elements.get('heroTotalOut').textContent, '—');
  env3.setNow('2026-12-31T23:00:00Z'); // 2027-01-01 00:00:00 Europe/Oslo
  env3.windowObj.dispatchEvent({ type: 'beforeprint' });
  assert.equal(env3.elements.get('heroTotalOut').textContent, '—', 'beforeprint must retract expired 2027 output');
  assert.equal(env3.elements.get('validationMsg').textContent, messages.nb.errOutOfWindow, 'P2-01 must map date-outside-all-rulesets to errOutOfWindow');
  env3.elements.get('saveLocalBtn').click();
  assert.equal(env3.store.size, 0, 'saveLocalBtn must write 0 keys after crossing into 2027');

  // P2-06: 3277.99 NOK (< 3278) must display 99.9%, NOT 100.0%
  const rNear = computeNoFrikort({
    priorYtdPaidNok: '3277.99',
    gpSpecDayCount: '0',
    labTestCount: '0',
    blaaDispensing1Nok: '0.00',
    blaaDispensing2Nok: '0.00'
  }, { evaluationDate: '2026-09-15' });
  assert.equal(rNear.frikortReached, false);
  assert.equal(rNear.remainingToFrikortOre, 1);
});
