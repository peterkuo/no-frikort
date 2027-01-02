'use strict';

const messages = {
  nb: {
    appTitle: 'Frikort- og egenandelskalkulator',
    regionBadge: 'NO · 2026 · 3 278 kr',
    lawReviewText: 'Reglene for 2026 gjelder t.o.m. 31.12.2026. Kontroller gjeldende egenandelstak og satser for nytt år på helsenorge.no.',
    storageRecoveryMsg: 'Lagrede innstillinger hadde et uleselig eller nyere format. Kjører med trygge standardverdier.',
    storageRecoverBtn: 'Tilbakestill lagrede data',
    storageConflictMsg: 'En annen fane endret lokal lagring. Lokal lagring er satt på pause her.',
    storageDismissBtn: 'Skjul',
    storageCleanupMsg: 'Kunne ikke rydde opp ufullstendig lagring. Prøv å slette på nytt når lagringen er ledig.',
    storageRetryClearBtn: 'Prøv sletting på nytt',
    errorRecovery: 'Uventet feil. Tilbakestill feltene eller last siden på nytt.',
    reset: 'Nullstill',
    tabResult: 'Resultat',
    tabInput: 'Inndata',
    tabDetail: 'Detaljer',
    heroLabel: 'Gjenstår til frikort for helsetjenester (tak 3 278 kr)',
    heroLabelReached: 'Frikort oppnådd · Effektiv egenandel mot taket',
    statusBelowCap: 'Under frikorttaket',
    statusReached: 'Frikort oppnådd (≥ 3 278 kr)',
    statusHoldsFrikort: 'Har aktivt frikort',
    statusGeneralExempt: 'Fritatt for egenandel',
    statusInvalid: 'Ugyldig inndata — beregning pauset',
    barQualifyingLabel: 'Godkjent (før tak)',
    barOutOfPocketLabel: 'Egenandel mot tak',
    barRefundLabel: 'Auto-refusjon',
    barNonQualLabel: 'Ikke-godkjent',
    kpiOutOfPocketLabel: 'Egenandel mot taket',
    kpiRefundLabel: 'Automatisk refusjon',
    kpiWaivedLabel: 'Spart etter tak / fritak',
    kpiGrandTotalLabel: 'Samlet egenbetaling',
    compareTitle: 'Fordeling av egenandeler, fritak og blå resept (2026)',
    traceLabel: 'Regelsett',
    rowGpLabel: 'Fastlege, legevakt, lab & røntgen',
    rowHospitalLabel: 'Poliklinikk & bildediagnostikk',
    rowMentalPhysioLabel: 'Psykisk helse, fysio & pasientreiser',
    rowBlaaLabel: 'Blå resept (60 %, maks 400 kr/utlev.)',
    rowExemptLabel: 'Lovpålagt fritak spart',
    rowNonQualLabel: 'Teller ikke mot frikort',
    copySummary: 'Kopier sammendrag',
    exportCsv: 'Eksporter CSV',
    printBtn: 'Skriv ut A4',
    shareBtn: 'Del',
    shareIncludeLabel: 'Inkluder tall',
    inputsTitle: 'Pasientprofil, tjenester og blå resept (2026)',
    presetRoutine: 'Standard (1 533 kr)',
    presetExceeds: 'Over tak (+refusjon)',
    presetYouth26: 'Ung ≤26 (psyk.)',
    presetMinste: 'Minstepensjonist',
    birthYearLabel: 'Fødselsår (1900–2026)',
    ageBandLabel: 'Aldersgruppe',
    ageAdult: '18 år og eldre',
    age1617: '16–17 år',
    ageUnder16: 'Under 16 år',
    servicePeriodLabel: 'Periode i 2026',
    periodPostAug: 'Fra 1. aug 2026 (<18 fri)',
    periodPreAug: 'Jan–jul 2026 (<16 fri)',
    paymentModeLabel: 'Status nye besøk',
    modePaid: 'Allerede betalt (refusjon)',
    modePlanned: 'Planlagt (fritak over tak)',
    priorYtdLabel: 'Tidligere betalt i 2026 (kr)',
    holdsFrikortLabel: 'Har allerede frikort?',
    minsteLabel: 'Minstepensjonist (blå resept)?',
    yrkesskadeLabel: 'Godkjent yrkesskade (§ 5-25, kun skaderelatert)?',
    noOption: 'Nei',
    yesOption: 'Ja',
    gpSectionTitle: 'Fastlege, legevakt, lab og røntgen',
    gpDayLabel: 'Allmennlege dag / e-kons. (179 kr)',
    gpEveningLabel: 'Allmennlege kveld / legevakt (301 kr)',
    gpSpecDayLabel: 'Spesialist allmennmed. dag (235 kr)',
    gpSpecEveningLabel: 'Spesialist allmennmed. kveld (357 kr)',
    labTestLabel: 'Laboratorieprøver (64 kr)',
    gpXrayLabel: 'Røntgen hos lege (287 kr)',
    hospitalSectionTitle: 'Sykehus, psykisk helse, fysio & reise',
    outpatientSomaticLabel: 'Somatisk poliklinikk (443 kr)',
    hospitalImagingLabel: 'Poliklinikk røntgen/UL (387 kr)',
    mhStdLabel: 'Psykisk helse / psykolog std. (443 kr)',
    mhExtLabel: 'Psykolog 90 min / gruppe ≥3t (664 kr)',
    physioLabel: 'Fysioterapi 20 min (144 kr)',
    physioExtLabel: 'Fysio tillegg per 10 min (46 kr)',
    manualLabel: 'Manuellterapi 20 min (188 kr)',
    manualExtLabel: 'Manuell tillegg per 10 min (68 kr)',
    travelQualLabel: 'Godkjent pasientreise (kr, ≤171/vei)',
    blaaSectionTitle: 'Blå resept 2026 (60 %, maks 400 kr per utlevering)',
    blaa1Label: 'Utlevering 1 — grunnlag / trinnpris (kr)',
    blaa2Label: 'Utlevering 2 — grunnlag / trinnpris (kr)',
    blaa3Label: 'Utlevering 3 — grunnlag / trinnpris (kr)',
    blaa4Label: 'Utlevering 4 — grunnlag / trinnpris (kr)',
    blaaCappedLabel: 'Flere utleveringer ≥ 666,67 kr (antall à 400 kr)',
    nonQualSectionTitle: 'Egenbetaling som ikke teller mot frikort',
    materiellLabel: 'Materiell / bandasje hos lege (kr)',
    whiteRxLabel: 'Hvit resept / mellomlegg trinnpris (kr)',
    noShowLabel: 'Ikke møtt-gebyr (kr)',
    dentalLabel: 'Ordinær tannbehandling (kr)',
    freeChoiceTravelLabel: 'Fritt behandlingsvalg reise (≤400 kr)',
    otherNonQualLabel: 'Privat uten avtale / mammografi (kr)',
    legalNote: '2026-regler (folketrygdloven § 5-3, FOR-2020-12-18-2990, blåreseptforskriften § 8). Taket er 3 278 kr. Overbetalte godkjente egenandeler refunderes automatisk uten minstegrense. Planlagte besøk eller besøk etter mottatt frikort frafalles (ikke kontantrefusjon).',
    helpTitle: 'Hjelp, offisielle kilder og personvern',
    languageLabel: 'Språk / Language',
    sourcesHeading: 'Offisielle norske kilder (2026)',
    sourcesBody: 'Folketrygdloven § 5-3 og § 5-25; Forskrift om egenandelstak (FOR-2020-12-18-2990); Blåreseptforskriften § 8 (60 % / maks 400 kr per utlevering fra 1.1.2026); Helsedirektoratets rundskriv til § 5-3 og takster ved poliklinikk (443/387 kr); Regjeringen og Helfo (utvidelse til under 18 år fra 1.8.2026); Helsenorge takster 2026.',
    assumptionsHeading: 'Presisjon, refusjon og avgrensninger',
    assumptionsBody: 'Alle beregninger bruker eksakte heltallsøre (BigInt). Blå resept beregnes per utlevering på godkjent trinnprisgrunnlag (tak 400 kr nås ved ≥ 666,67 kr). Yrkesskadefritak (§ 5-25) gjelder kun behandling/utgifter knyttet til NAV-godkjent yrkesskade, og legemidler utover 3 mnd etter skaden krever ekstra Helfo-godkjenning. Utgifter som ikke teller (materiell, hvit resept, ikke møtt, fritt valg reise, ordinær tannlege) frafalles ikke av frikort. Unntak som tannhelse punkt 5–6, opptreningsinstitusjon, logoped, smittevern, svangerskapskontroll og EØS-refusjon er utenfor omfanget.',
    saveLocalLabel: 'Lagre tall lokalt på denne enheten (av som standard)',
    saveLocalBtn: 'Lagre på denne enheten',
    clearSavedBtn: 'Slett lagrede data',
    updates: 'Oppdateringer og offline',
    updateBtn: 'Oppdater app',
    browserUpdates: 'Appen sjekker etter oppdateringer når du er tilkoblet.',
    downloadOffline: 'Last ned offline HTML',
    downloadHelp: 'Lagre én frittstående HTML-fil som fungerer helt uten nett.',
    fixedVersion: 'Frittstående offline-utgave (låst versjon).',
    undoBtn: 'Angre',
    copied: 'Sammendrag kopiert',
    csvDownloaded: 'CSV lastet ned',
    shareCopied: 'Lenke kopiert',
    shareFailed: 'Kunne ikke kopiere',
    toastReset: 'Nullstilt til standardverdier',
    toastSavedClear: 'Lagrede data slettet',
    toastClearFailed: 'Kunne ikke slette lokal lagring',
    toastQuotaFail: 'Lokal lagring er full eller blokkert',
    toastSaveFailed: 'Kunne ikke lagre lokalt — endringer lagres ikke',
    toastInvalidOptIn: 'Rett opp ugyldige felt før lokal lagring aktiveres',
    errInvalidInput: 'Kontroller markerte felt. Kun gyldige tall uten tusenskille er tillatt.',
    errAgeBirthYear: 'Aldersgruppe og fødselsår stemmer ikke overens for 2026.',
    errMinsteAdult: 'Minstepensjonist-fritak gjelder kun voksne (18 år og eldre).',
    errPhysioExtra: 'Tilleggstid fysioterapi krever minst 1 fysioterapitime.',
    errManualExtra: 'Tilleggstid manuellterapi krever minst 1 manuellterapitime.',
    errHoldsFrikortPrior: 'Tidligere betalt beløp kan ikke være mellom 0 og 3 278 kr når du allerede har frikort.',
    errOutOfWindow: '2026-regelverket er utløpt (etter 31.12.2026). Kontroller nye satser på helsenorge.no.',
    errCorruptStorage: 'Lagrede data kunne ikke leses. Tilbakestill lagrede data i banneret over.',
    errInvalidHash: 'Delingslenken inneholder ugyldige parametere. Endre et felt eller trykk Nullstill.',
    author: "TaiOne høres ut som Taiwan. Hvis disse små verktøyene gjør dagen din litt enklere, håper jeg de bringer Taiwan litt nærmere hjertet ditt.",
    shareApp: "Del denne appen"
  },
  en: {
    appTitle: 'Norway Frikort & Co-Payment Cap',
    regionBadge: 'NO · 2026 · NOK 3,278',
    lawReviewText: '2026 rules apply through 31 Dec 2026. Check helsenorge.no for updated annual cap and tariffs.',
    storageRecoveryMsg: 'Saved settings used a newer or unreadable format. Running on safe defaults.',
    storageRecoverBtn: 'Reset saved data',
    storageConflictMsg: 'Another tab changed local storage. Local saving is paused in this tab.',
    storageDismissBtn: 'Dismiss',
    storageCleanupMsg: 'Could not clean up partial saved data. Retry clearing once storage is available.',
    storageRetryClearBtn: 'Retry clear',
    errorRecovery: 'Unexpected error. Reset inputs or reload the page.',
    reset: 'Reset',
    tabResult: 'Result',
    tabInput: 'Inputs',
    tabDetail: 'Details',
    heroLabel: 'Remaining to Frikort Cap (NOK 3,278)',
    heroLabelReached: 'Frikort Reached · Qualifying Cap Paid',
    statusBelowCap: 'Below Frikort Cap',
    statusReached: 'Frikort Reached (≥ NOK 3,278)',
    statusHoldsFrikort: 'Active Frikort Held',
    statusGeneralExempt: 'Exempt from Co-Payments',
    statusInvalid: 'Invalid input — calculation paused',
    barQualifyingLabel: 'Qualifying (pre-cap)',
    barOutOfPocketLabel: 'Cap out-of-pocket',
    barRefundLabel: 'Auto cash refund',
    barNonQualLabel: 'Non-qualifying',
    kpiOutOfPocketLabel: 'Qualifying Cap Paid',
    kpiRefundLabel: 'Auto Cash Refund',
    kpiWaivedLabel: 'Waived / Exempt Saved',
    kpiGrandTotalLabel: 'Total Out-of-Pocket',
    compareTitle: '2026 Co-Payment, Exemption & Blå Resept Breakdown',
    traceLabel: 'Rule Set',
    rowGpLabel: 'GP, Legevakt, Lab & GP X-ray',
    rowHospitalLabel: 'Hospital Outpatient & Imaging',
    rowMentalPhysioLabel: 'Mental Health, Physio & Travel',
    rowBlaaLabel: 'Blå resept (60%, max NOK 400/tx)',
    rowExemptLabel: 'Statutory Exemption Savings',
    rowNonQualLabel: 'Non-Qualifying Out-of-Pocket',
    copySummary: 'Copy Summary',
    exportCsv: 'Export CSV',
    printBtn: 'Print A4',
    shareBtn: 'Share',
    shareIncludeLabel: 'Include scenario',
    inputsTitle: 'Patient Profile, Services & Blå Resept (2026)',
    presetRoutine: 'Routine (1,533 kr)',
    presetExceeds: 'Over Cap (+Refund)',
    presetYouth26: 'Youth ≤26 (MH)',
    presetMinste: 'Min. Pensioner',
    birthYearLabel: 'Birth Year (1900–2026)',
    ageBandLabel: 'Age Group',
    ageAdult: '18 years and older',
    age1617: '16–17 years',
    ageUnder16: 'Under 16 years',
    servicePeriodLabel: '2026 Service Period',
    periodPostAug: 'From 1 Aug 2026 (<18 free)',
    periodPreAug: 'Jan–Jul 2026 (<16 free)',
    paymentModeLabel: 'New Visits Status',
    modePaid: 'Already paid (cash refund)',
    modePlanned: 'Planned (waived over cap)',
    priorYtdLabel: 'Prior Paid YTD in 2026 (NOK)',
    holdsFrikortLabel: 'Already hold 2026 Frikort?',
    minsteLabel: 'Minstepensjonist (blå resept)?',
    yrkesskadeLabel: 'Approved yrkesskade (§ 5-25, injury-related only)?',
    noOption: 'No',
    yesOption: 'Yes',
    gpSectionTitle: 'GP, Legevakt, Lab & GP X-ray',
    gpDayLabel: 'GP daytime / e-consult (NOK 179)',
    gpEveningLabel: 'GP evening / legevakt (NOK 301)',
    gpSpecDayLabel: 'GP specialist daytime (NOK 235)',
    gpSpecEveningLabel: 'GP specialist evening (NOK 357)',
    labTestLabel: 'Lab / blood tests (NOK 64)',
    gpXrayLabel: 'GP-tariff X-ray (NOK 287)',
    hospitalSectionTitle: 'Hospital, Mental Health, Physio & Travel',
    outpatientSomaticLabel: 'Hospital somatic outpatient (NOK 443)',
    hospitalImagingLabel: 'Hospital imaging X-ray/US (NOK 387)',
    mhStdLabel: 'Mental health / psychologist (NOK 443)',
    mhExtLabel: 'Psychologist 90m / group ≥3h (NOK 664)',
    physioLabel: 'Physiotherapy 20 min (NOK 144)',
    physioExtLabel: 'Physio extra per 10 min (NOK 46)',
    manualLabel: 'Manual therapy 20 min (NOK 188)',
    manualExtLabel: 'Manual extra per 10 min (NOK 68)',
    travelQualLabel: 'Approved patient travel (NOK, ≤171/leg)',
    blaaSectionTitle: 'Blå Resept 2026 (60%, max NOK 400 per dispensing)',
    blaa1Label: 'Dispensing 1 — reimbursable base (NOK)',
    blaa2Label: 'Dispensing 2 — reimbursable base (NOK)',
    blaa3Label: 'Dispensing 3 — reimbursable base (NOK)',
    blaa4Label: 'Dispensing 4 — reimbursable base (NOK)',
    blaaCappedLabel: 'Extra dispensings ≥ NOK 666.67 (count × 400)',
    nonQualSectionTitle: 'Non-Qualifying Out-of-Pocket Costs',
    materiellLabel: 'Clinic supplies / bandages (NOK)',
    whiteRxLabel: 'White prescription / trinnpris extra (NOK)',
    noShowLabel: 'No-show fees / ikke møtt (NOK)',
    dentalLabel: 'Routine dental care (NOK)',
    freeChoiceTravelLabel: 'Free-choice cross-region travel (≤400)',
    otherNonQualLabel: 'Private non-contract / screening (NOK)',
    legalNote: '2026 statutory rules (Folketrygdloven § 5-3, FOR-2020-12-18-2990, Blåreseptforskriften § 8). Cap is NOK 3,278. Actually paid overpayments are refunded automatically with no minimum payout threshold. Visits after Frikort is active or planned visits above the cap are waived (not cash refunds).',
    helpTitle: 'Help, Official Norwegian Sources & Privacy',
    languageLabel: 'Language / Språk',
    sourcesHeading: 'Official Norwegian Primary Sources (2026)',
    sourcesBody: 'Folketrygdloven § 5-3 & § 5-25; Forskrift om egenandelstak (FOR-2020-12-18-2990); Blåreseptforskriften § 8 (60% / max NOK 400 per dispensing eff. 1 Jan 2026); Helsedirektoratet § 5-3 circulars & hospital outpatient tariffs (NOK 443/387); Regjeringen & Helfo (<18 expansion eff. 1 Aug 2026); Helsenorge 2026 tariffs.',
    assumptionsHeading: 'Exact Øre Precision, Refunds & Scope',
    assumptionsBody: 'All arithmetic uses exact BigInt integer øre. Blå resept is computed per individual dispensing transaction on the statutory reimbursable base (trinnpris; NOK 400 cap reached at ≥ NOK 666.67). Yrkesskade (§ 5-25) exemption applies only to services linked to a NAV-approved occupational injury, and injury medications more than 3 months post-accident additionally require Helfo approval. Non-qualifying expenses (routine clinic consumables, white prescriptions, no-show fees, free-choice travel, routine dental) are never waived by Frikort. Dental points 5–6, inpatient rehab, speech therapy, communicable disease/HIV, maternity checkups, and EEA reimbursement are out of scope.',
    saveLocalLabel: 'Save inputs on this device (off by default)',
    saveLocalBtn: 'Save on this device',
    clearSavedBtn: 'Clear saved data',
    updates: 'Updates & Offline',
    updateBtn: 'Update app',
    browserUpdates: 'The app checks for updates when online.',
    downloadOffline: 'Download offline HTML',
    downloadHelp: 'Save a single self-contained HTML file that works offline.',
    fixedVersion: 'Standalone offline edition (fixed version).',
    undoBtn: 'Undo',
    copied: 'Summary copied',
    csvDownloaded: 'CSV downloaded',
    shareCopied: 'Link copied',
    shareFailed: 'Could not copy',
    toastReset: 'Reset to default values',
    toastSavedClear: 'Saved data cleared',
    toastClearFailed: 'Could not clear local storage',
    toastQuotaFail: 'Local storage is full or blocked',
    toastSaveFailed: 'Could not save locally — changes not persisted',
    toastInvalidOptIn: 'Fix invalid fields before enabling local storage',
    errInvalidInput: 'Check highlighted fields. Enter valid unsigned numbers without grouping separators.',
    errAgeBirthYear: 'Age group and birth year are inconsistent for 2026.',
    errMinsteAdult: 'Minstepensjonist exemption applies only to adults (18 years and older).',
    errPhysioExtra: 'Physiotherapy extra 10-min units require at least 1 physiotherapy session.',
    errManualExtra: 'Manual therapy extra 10-min units require at least 1 manual therapy session.',
    errHoldsFrikortPrior: 'Prior YTD paid cannot be between NOK 0 and NOK 3,278 when already holding Frikort.',
    errOutOfWindow: '2026 statutory window has ended (after 31 Dec 2026). Check helsenorge.no for current rates.',
    errCorruptStorage: 'Saved data could not be read. Reset saved data in the banner above.',
    errInvalidHash: 'Shared link contains invalid parameters. Edit any field or click Reset.',
    author: "TaiOne sounds like Taiwan. If these little tools make your day a bit easier, I hope they’ll bring Taiwan a little closer to your heart.",
    shareApp: "Share this app"
  }
};

function matchLanguage(tag) {
  if (!tag || typeof tag !== 'string') return null;
  const low = tag.trim().toLowerCase();
  if (low === 'nb' || low.startsWith('nb-') || low === 'no' || low.startsWith('no-') || low === 'nn' || low.startsWith('nn-')) return 'nb';
  if (low === 'en' || low.startsWith('en-')) return 'en';
  return null;
}

function detectLanguage(list) {
  const arr = Array.isArray(list) ? list : (typeof navigator !== 'undefined' && Array.isArray(navigator.languages) ? navigator.languages : [typeof navigator !== 'undefined' ? navigator.language : 'nb']);
  for (const tag of arr) {
    const m = matchLanguage(tag);
    if (m) return m;
  }
  return 'nb';
}


/* taione-brand-footer */
;(function(){
  var _b = {"en":{"author":"TaiOne sounds like Taiwan. If these little tools make your day a bit easier, I hope they’ll bring Taiwan a little closer to your heart.","moreApps":"More apps by TaiOne ↗","feedback":"Report issue / suggestion / wish"},"zh-TW":{"author":"TaiOne，諧音「臺灣」。希望你喜歡這些小工具，也因此多喜歡臺灣一點。","moreApps":"查看 TaiOne 的其他應用程式 ↗","feedback":"回報問題／建議／敲碗"},"zh-CN":{"author":"TaiOne，谐音“台湾”。希望你喜欢这些小工具，也因此多喜欢台湾一点。","moreApps":"查看 TaiOne 的其他应用 ↗","feedback":"反馈问题／建议／许愿"},"ja":{"author":"TaiOne は「台湾」と響きが似ています。この小さなツールを気に入って、台湾のことも少し好きになってくれたらうれしいです。","moreApps":"TaiOne の他のアプリを見る ↗","feedback":"不具合報告・ご提案・リクエスト"},"ko":{"author":"TaiOne은 대만의 영어 이름인 Taiwan과 발음이 비슷해요. 이 작은 도구들이 마음에 드셨다면 대만도 조금 더 좋아해 주시면 좋겠어요.","moreApps":"TaiOne의 다른 앱 보기 ↗","feedback":"문제 신고 / 제안 / 새 앱 요청"},"es":{"author":"TaiOne suena a Taiwán. Si te gustan estas pequeñas herramientas, espero que también le tomes un poco más de cariño a Taiwán.","moreApps":"Más apps de TaiOne ↗","feedback":"Reportar problema / sugerencia / idea"},"pt":{"author":"TaiOne soa como Taiwan. Se você gostar destas pequenas ferramentas, espero que goste um pouquinho mais de Taiwan também.","moreApps":"Mais apps de TaiOne ↗","feedback":"Relatar problema / sugestão / ideia"},"fr":{"author":"TaiOne se prononce presque comme Taïwan. Si ces petits outils vous plaisent, j’espère qu’ils vous feront aimer Taïwan un peu plus.","moreApps":"Plus d’apps de TaiOne ↗","feedback":"Signaler un bug / suggestion / idée"},"de":{"author":"TaiOne klingt wie Taiwan. Wenn dir diese kleinen Helfer gefallen, hoffe ich, dass dir auch Taiwan ein wenig mehr ans Herz wächst.","moreApps":"Weitere Apps von TaiOne ↗","feedback":"Problem melden / Vorschlag / Wunsch"},"it":{"author":"TaiOne suona come Taiwan. Se questi piccoli strumenti ti piacciono, spero che ti facciano amare un po’ di più anche Taiwan.","moreApps":"Altre app di TaiOne ↗","feedback":"Segnala problema / suggerimento / idea"},"ru":{"author":"TaiOne созвучно слову «Тайвань». Надеюсь, если вам понравятся эти маленькие инструменты, Тайвань тоже станет вам чуточку ближе.","moreApps":"Другие приложения TaiOne ↗","feedback":"Сообщить о проблеме / идея / пожелание"},"tr":{"author":"TaiOne, Tayvan gibi okunuyor. Umarım bu küçük araçları beğenir ve Tayvan’ı da biraz daha seversiniz.","moreApps":"TaiOne’un diğer uygulamaları ↗","feedback":"Sorun bildir / öneri / yeni uygulama isteği"},"ar":{"author":"يُشبه نطق TaiOne اسم تايوان. إذا أعجبتك هذه الأدوات الصغيرة، فأتمنى أن تحبّ تايوان أكثر قليلًا أيضًا.","moreApps":"المزيد من تطبيقات TaiOne ↗","feedback":"الإبلاغ عن مشكلة / اقتراح / أمنية"},"hi":{"author":"TaiOne सुनने में ताइवान जैसा लगता है। उम्मीद है कि अगर आपको ये छोटे-छोटे टूल पसंद आएँ, तो ताइवान भी थोड़ा और प्यारा लगेगा।","moreApps":"TaiOne के अन्य ऐप ↗","feedback":"समस्या रिपोर्ट / सुझाव / नए ऐप का अनुरोध"},"bn":{"author":"TaiOne নামটি শুনতে তাইওয়ানের মতো। আশা করি এই ছোট ছোট টুলগুলো আপনার ভালো লাগলে তাইওয়ানকেও আরেকটু বেশি ভালো লাগবে।","moreApps":"TaiOne-এর অন্যান্য অ্যাপ ↗","feedback":"সমস্যা জানান / পরামর্শ / নতুন অ্যাপের অনুরোধ"},"id":{"author":"TaiOne terdengar seperti Taiwan. Jika Anda menyukai alat-alat kecil ini, semoga Anda juga makin menyukai Taiwan.","moreApps":"Aplikasi TaiOne lainnya ↗","feedback":"Laporkan masalah / saran / ide aplikasi"},"vi":{"author":"TaiOne nghe gần giống Taiwan, tên tiếng Anh của Đài Loan. Nếu bạn thích những công cụ nhỏ này, hy vọng bạn cũng sẽ yêu Đài Loan thêm một chút.","moreApps":"Ứng dụng khác của TaiOne ↗","feedback":"Báo lỗi / góp ý / đề xuất ứng dụng"},"th":{"author":"TaiOne ออกเสียงคล้ายกับคำว่าไต้หวัน ถ้าคุณชอบเครื่องมือเล็ก ๆ เหล่านี้ ก็หวังว่าคุณจะชอบไต้หวันมากขึ้นอีกนิดด้วย","moreApps":"แอปอื่น ๆ ของ TaiOne ↗","feedback":"แจ้งปัญหา / ข้อเสนอแนะ / ขอแอปใหม่"}};
  if (typeof messages === 'object' && messages) {
    for (var _k in messages) {
      if (!Object.prototype.hasOwnProperty.call(messages, _k)) continue;
      var _src = _b[_k] || _b[_k.split('-')[0]] || _b.en;
      var _o = messages[_k];
      if (!_o || typeof _o !== 'object') continue;
      var _add = {};
      if (!_o.author) _add.author = _src.author;
      if (!_o.moreApps) _add.moreApps = _src.moreApps;
      if (!_o.feedback) _add.feedback = _src.feedback;
      if (Object.keys(_add).length) {
        if (Object.isExtensible(_o)) Object.assign(_o, _add);
        else if (Object.isExtensible(messages)) messages[_k] = Object.freeze(Object.assign({}, _o, _add));
      }
    }
  }
})();


/* taione-share-result-i18n */
;(function(){
  var _sr = {"en":{"shareResult":"Share Result","shareCopied":"Result & link copied"},"zh-TW":{"shareResult":"分享結果","shareCopied":"已複製試算結果與連結"},"zh-HK":{"shareResult":"分享結果","shareCopied":"已複製試算結果與連結"},"zh-CN":{"shareResult":"分享结果","shareCopied":"已复制试算结果与链接"},"ja":{"shareResult":"結果を共有","shareCopied":"試算結果とリンクをコピーしました"},"ko":{"shareResult":"결과 공유","shareCopied":"계산 결과와 링크를 복사했습니다"},"de":{"shareResult":"Ergebnis teilen","shareCopied":"Ergebnis & Link kopiert"},"fr":{"shareResult":"Partager le résultat","shareCopied":"Résultat et lien copiés"},"es":{"shareResult":"Compartir resultado","shareCopied":"Resultado y enlace copiados"},"pt":{"shareResult":"Compartilhar resultado","shareCopied":"Resultado e link copiados"},"it":{"shareResult":"Condividi risultato","shareCopied":"Risultato e link copiati"},"nl":{"shareResult":"Resultaat delen","shareCopied":"Resultaat en link gekopieerd"},"sv":{"shareResult":"Dela resultat","shareCopied":"Resultat och länk kopierade"},"da":{"shareResult":"Del resultat","shareCopied":"Resultat og link kopieret"},"nb":{"shareResult":"Del resultat","shareCopied":"Resultat og lenke kopiert"},"no":{"shareResult":"Del resultat","shareCopied":"Resultat og lenke kopiert"},"pl":{"shareResult":"Udostępnij wynik","shareCopied":"Skopiowano wynik i link"},"ar":{"shareResult":"مشاركة النتيجة","shareCopied":"تم نسخ النتيجة والرابط"},"hi":{"shareResult":"परिणाम साझा करें","shareCopied":"परिणाम और लिंक कॉपी किए गए"},"id":{"shareResult":"Bagikan Hasil","shareCopied":"Hasil & tautan disalin"},"ms":{"shareResult":"Kongsi Hasil","shareCopied":"Hasil & pautan disalin"},"th":{"shareResult":"แชร์ผลลัพธ์","shareCopied":"คัดลอกผลลัพธ์และลิงก์แล้ว"},"vi":{"shareResult":"Chia sẻ kết quả","shareCopied":"Đã sao chép kết quả và liên kết"},"fil":{"shareResult":"Ibahagi ang Resulta","shareCopied":"Nakopya ang resulta at link"},"ru":{"shareResult":"Поделиться","shareCopied":"Результат и ссылка скопированы"},"tr":{"shareResult":"Sonucu Paylaş","shareCopied":"Sonuç ve bağlantı kopyalandı"},"bn":{"shareResult":"ফলাফল শেয়ার করুন","shareCopied":"ফলাফল ও লিঙ্ক কপি হয়েছে"}};
  if (typeof messages === 'object' && messages) {
    for (var _k in messages) {
      if (!Object.prototype.hasOwnProperty.call(messages, _k)) continue;
      var _src = _sr[_k] || _sr[_k.split('-')[0]] || _sr.en;
      var _o = messages[_k];
      if (!_o || typeof _o !== 'object') continue;
      var _add = {};
      if (!_o.shareResult) _add.shareResult = _src.shareResult;
      if (!_o.shareCopied) _add.shareCopied = _src.shareCopied;
      if (Object.keys(_add).length) {
        if (Object.isExtensible(_o)) Object.assign(_o, _add);
        else if (Object.isExtensible(messages)) messages[_k] = Object.freeze(Object.assign({}, _o, _add));
      }
    }
  }
})();
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { messages, matchLanguage, detectLanguage };
}
