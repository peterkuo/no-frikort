# LAW-SPEC — `no-frikort` (`Norway` `2026`)

> **Truth-First Constitution (R274 r3 #3431 生效)**：
> 1. **沒有經過查核的真實知識規格，不開發。**（寫任何 `descriptor.json`、`calc.js`、`app.js` 或 Oracle 之前，必須先完成本文件並通過 R0 獨立雙核。）
> 2. **沒有確認真實依據的變動，不修改既有計算規則。**（凡例行巡檢或外界回報異動，必先走「變更核實閘門」確認是否為已生效修法；只要確認本文件不合現況，即使舊自動化測試全綠，App 也必須連動修改。）
> 3. **Oracle 必須獨立推導自一次官方法源**，禁止從 `descriptor.json` 或程式執行結果反推標準答案。

---

## 1. Metadata & Effective Window

- **App Slug**: `no-frikort`
- **Primary Model / Region**: `M20` (L2) · `NO` (`timeZone`: `Europe/Oslo`)
- **Active Law Window**: `2026-01-01` to `2026-12-31` (`reviewDue`: `2027-01-01`)
  - *Single-Calendar-Year Statutory Cap Model*: Models Norway's unified Health Service Exemption Card (*Frikort for helsetjenester / Egenandelstak*, Folketrygdloven § 5-3 & *Forskrift om egenandelstak*, `FOR-2020-12-18-2990`) for calendar year **`2026`**, incorporating the enacted **1 January 2026** *Blå resept* reform (`60%` co-payment on statutory reimbursable base, capped at `NOK 400.00` per dispensing transaction *utlevering*) and the enacted **1 August 2026** non-retroactive age-exemption expansion (from `< 16` years to `< 18` years for general qualifying services).
- **R0 Status**: `R0-VERIFIED` · Checked At: `2026-12-30`
- **Rule pin**:
  - `no-frikort-2026` (`v2026.08.01`, in-force `2026-01-01`–`2026-12-31`, Folketrygdloven § 5-3 & § 5-25 + `FOR-2020-12-18-2990` + *Blåreseptforskriften* § 8 + Helsenorge / Helsedirektoratet / Helfo 2026 tariffs):
    - **2026 Annual *Egenandelstak* (Cap)**: **`NOK 3,278.00`** (`327,800 øre`; unchanged from 2025; unified single cap since 2021). Frikort eligibility is triggered once registered qualifying co-payments **reach or exceed `NOK 3,278.00`** (at exact `NOK 3,278.00`, Frikort is earned with `NOK 0.00` refund).
    - **Paid Overpayment Refund vs Post-Cap Waived Co-Payments**: Only **actually paid** qualifying co-payments exceeding `NOK 3,278.00` generate an **automatic cash refund** from Helfo (the historical `NOK 200` minimum payout threshold was abolished effective `2022-01-01`). Co-payments for visits occurring **after** Frikort is already active (or estimated **planned** future visits exceeding the cap) are **waived / not billed** (`waivedAfterCap`), NOT cash refunds. Automatic issuance (~3 weeks) and refund require that the patient has not opted out (*reservert mot automatisk frikort*) and that providers have reported paid qualifying co-payments electronically (at least every 14 days).
    - **2026 *Blå resept* Co-Payment (eff. `2026-01-01`, *Blåreseptforskriften* § 8)**: **`60%`** of the statutory reimbursable base (*utsalgspris* / *trinnpris* reference price) per dispensing transaction (*utlevering* / *kassatransaksjon*), capped at **`NOK 400.00`** (`40,000 øre`) per transaction — computed **per individual transaction** (never via average price × count, because `min(60% × P, 400)` is concave). Exact integer-øre arithmetic (`1 NOK = 100 øre`) is used (`roundHalfUpOre(baseOre × 60, 100)`, capped at `40,000 øre`), preserving exact øre (e.g., `NOK 333.00 → NOK 199.80`, `NOK 666.00 → NOK 399.60`, `NOK 667.00 → NOK 400.00`; exact mathematical cap threshold is `NOK 666.67`). Applies to all dispensings from `2026-01-01` onward (including prescriptions written before 2026). Patient-chosen brand surcharge above *trinnpris* (declining generic substitution *medisinbytte*) is non-qualifying. Standard supply is up to 3 months per item; long-term travel abroad may be split into multiple statutory dispensings.
    - **2026 Standard Qualifying Tariffs (*Godkjente egenandeler*)**:
      - GP (*allmennlege*, non-specialist): **`NOK 179`** daytime (and standard GP e-consultation even in evening) / **`NOK 301`** evening physical or *legevakt* consultation.
      - GP specialist (*spesialist i allmennmedisin*): **`NOK 235`** daytime (and standard e-consultation) / **`NOK 357`** evening physical or *legevakt* consultation.
      - Lab / blood tests (*laboratorieprøver*): **`NOK 64`** per qualifying billed lab-sample occasion.
      - GP-tariff X-ray (*røntgen hos lege*, where applicable): **`NOK 287`**.
      - Hospital somatic outpatient (*poliklinikk* specialist examination/treatment/video): **`NOK 443`** (Helsedirektoratet 2026 statutory outpatient tariff & Helsenorge 2026 summary table; supersedes stale `403/287` text on legacy subpage).
      - Hospital/public outpatient imaging (*røntgen / ultralyd / nukleærmedisin*): **`NOK 387`** (note: breast-cancer screening *Mammografiprogrammet* `NOK 387` does NOT count toward Frikort).
      - Mental health outpatient / TSB / contract psychologist (*avtalespesialist psykolog* with valid referral & Helfo agreement): **`NOK 443`** standard (30–60 min or ≥2h group) / **`NOK 664`** extended (90 min or ≥3h group).
      - Contract physiotherapist (*fysioterapeut med Helfo-avtale*): **`NOK 144`** (up to 20 min) + **`NOK 46`** per started extra 10 min; manual therapist (*manuellterapeut*): **`NOK 188`** (up to 20 min) + **`NOK 68`** per started extra 10 min.
      - Patient travel (*pasientreiser*, standard approved route): **actual approved qualifying co-payment** (`patientTravelQualifyingNok`, up to **`NOK 171`** per one-way trip; actual approved amount may be lower, e.g., `NOK 90`). Free-choice cross-region treatment travel co-payment (up to `NOK 400`) is **0 NOK qualifying** and recorded strictly under non-qualifying out-of-pocket costs.
    - **Statutory Exemptions (*Fritak for egenandeler*)**:
      - **Children under 16 (`child_under_16`)**: Exempt (`NOK 0`) all year 2026 across all Frikort-covered services.
      - **Youth aged 16–17 (`youth_16_17`)**: General exemption expanded to **under 18** effective **`2026-08-01`** (non-retroactive; general services use treatment date, *blå resept* uses pharmacy/bandasjist registration date). Before `2026-08-01`, 16–17-year-olds were exempt for mental health / TSB / psychologist only; general GP/somatic/blå resept/travel were payable. Mixed pre/post-`2026-08-01` or mid-year-birthday histories are entered via `priorYtdPaidNok` + period selector.
      - **Mental Health / TSB & Contract Psychologist Youth Exemption (Calendar-Year Rule)**: Exempt (`NOK 0`) **up to and including the calendar year the patient turns 26** (`birthYear >= 2000` in 2026, i.e., `2026 - birthYear <= 26`). A patient born in `1999` turns 27 in 2026 and is NOT exempt even before their 2026 birthday. Applies to both hospital mental-health/TSB outpatient and contract psychologist sessions (somatic care remains payable for ages 18–26).
      - **Minimum Pensioners (*minstepensjonister / minste pensjonsnivå*)**: Exempt (`NOK 0`) on ***blå resept*** only; other qualifying services accrue toward `NOK 3,278`.
      - **Approved Occupational Injury (*godkjent yrkesskade*, Folketrygdloven § 5-25)**: Exempt (`NOK 0`) for eligible injury-related treatment/consultations and § 5-25-eligible *blå resept* medicines (note: injury-related medications beyond 3 months post-accident additionally require Helfo approval).
    - **Non-Qualifying Out-of-Pocket Costs (*Egenbetaling som ikke teller mot frikort*)**: Routine clinic consumables (*materiell/bandasje*, distinct from Helfo-approved medical consumables on *blå resept* or *yrkesskade* which DO qualify), no-show fees (*ikke møtt*-gebyr), white prescriptions (*hvit resept*), *trinnpris* generic-refusal surcharges, free-choice cross-region travel co-payments (up to `NOK 400`), breast-screening fees, private non-contract clinics (subject to statutory emergency exceptions), and routine dental care (excluding Helfo *stønadspunkt 5 & 6*). These do not count toward `NOK 3,278` and are not waived by Frikort.
  - Scope exclusions: Helfo dental disease exception points (*stønadspunkt 5 & 6*), inpatient rehabilitation institution daily fees (*opptreningsinstitusjon*), speech therapy (*logoped*), orthoptist/audiopedagog, unnotified hospital outpatient delay >1 hour waiver, HIV/communicable disease exemptions (*smittevernloven*), maternity checkups (*svangerskapskontroll*), opted-out manual Frikort claims, and EEA cross-border reimbursement (*EØS-helsehjelp*) are explicitly out of scope with official Helsenorge / Helfo referrals.
  - Refuse calculation and retract outputs on negative/non-numeric inputs, non-integer visit counts, invalid birth year (`< 1900` or `> 2026`), invalid enums, or cross-field contradictions (e.g., `birthYear > 2010` paired with `ageCategory = adult`, or `ageCategory = youth_16_17` with incompatible `birthYear`).
- **Review**: Independently audited by Codex R0 (`01a2c793-edd7-7913-b981-c0e8c4b4dfa8`) against Norwegian primary legislation (`lovdata.no`), Helsedirektoratet circulars (`helsedirektoratet.no`), Helfo (`helfo.no`), Helsenorge (`helsenorge.no`), and Regjeringen (`regjeringen.no`). All 4 P0, 10 P1, and 6 P2 findings resolved.

---

## 2. Official Primary Sources（一次官方法源）

| # | Authority / Statute / Gazette | Effective Window | Status | Official URL |
|---|---|---|---|---|
| S1 | Stortinget / Lovdata — *Lov om folketrygd (folketrygdloven)*, LOV-1997-02-28-19, **§ 5-3** (*Utgiftstak for egenandeler*) & **§ 5-25** (*Stønad ved yrkesskade*) | `1997-05-01` – `2026-12-31` | `in-force` | https://lovdata.no/dokument/NL/lov/1997-02-28-19/KAPITTEL_5-1#%C2%A75-3 |
| S2 | Helse- og omsorgsdepartementet / Lovdata — *Forskrift om egenandelstak* (**`FOR-2020-12-18-2990`**) | `2021-01-01` – `2026-12-31` | `in-force` | https://lovdata.no/nav/forskrift/2020-12-18-2990 |
| S3 | Helsedirektoratet — *Rundskriv til folketrygdloven § 5-3: Egenandelstaket og rammene for frikortordningen* (`2026` cap **`NOK 3,278`**; reach-or-exceed threshold) | `2026-01-01` – `2026-12-31` | `in-force` | https://www.helsedirektoratet.no/rundskriv/folketrygdloven-kap-5/rundskriv-til-folketrygdloven--5-3--egenandelstak/egenandelstaket-og-rammene-for-frikortordningen |
| S4 | Helsedirektoratet — *Mer om egenandelsordningen* & *Egenandelsforskriften § 5 Frikort* (abolition of `NOK 200` minimum refund threshold from `2022-01-01`; paid overpayment refund vs post-card waiver; provider contract exceptions) | `2022-01-01` – `2026-12-31` | `in-force` | https://www.helsedirektoratet.no/rundskriv/folketrygdloven-kap-5/rundskriv-til-folketrygdloven--5-3--egenandelstak/helsedirektoratets-kommentarer-til-bestemmelsene-i-forskriften-om-egenandelstaket/egenandelsforskriften--5-frikort |
| S5 | Helse- og omsorgsdepartementet / Lovdata — *Blåreseptforskriften* (`FOR-2007-06-28-814`) § 8 & Helsedirektoratet *Merknader til blåreseptforskriften* (`60%` / max `NOK 400` per dispensing transaction, 3-month supply rule, long-term travel multi-dispensing) | `2026-01-01` – `2026-12-31` | `in-force` | https://www.helsedirektoratet.no/rundskriv/folketrygdloven-kap-5/rundskriv-til-folketrygdloven--5-14--legemidler/helsedirektoratets-merknader-til-blareseptforskriftens-bestemmelser-om-stonad-til-legemidler |
| S6 | Helfo — *Endring i beregning av egenandel ved blå resept fra 1. januar 2026* (`60%`, max `NOK 400` per kassatransaksjon/ordresalg, applies to pre-2026 prescriptions) & *Regelverk for apotek og bandasjist* (*trinnpris* / generic-refusal surcharge) | `2026-01-01` – `2026-12-31` | `in-force` | https://www.helfo.no/nyheter/informasjon-til-leger-endring-i-beregning-av-egenandel-ved-bla-resept-fra-1.januar-2026 |
| S7 | Regjeringen & Helfo — *Regjeringen fjerner egenandelen for alle under 18 år* & *16- og 17-åringar slepp eigendelar for helsetenester* (effective **`2026-08-01`**, non-retroactive; service date vs pharmacy registration date; calendar-year `<= 26` mental health rule) | `2026-08-01` – `2026-12-31` | `in-force` | https://www.regjeringen.no/no/aktuelt/regjeringen-fjerner-egenandelen-for-alle-under-18-ar/id3169405/ |
| S8 | Helsenorge — *Frikort for helsetjenester* & *Egenandeler for helsetjenester* (2026 consolidated tariff table, automatic issuance within 3 weeks, 14-day provider reporting, opt-out handling) | `2026-01-01` – `2026-12-31` | `in-force` | https://www.helsenorge.no/betaling-for-helsetjenester/egenandeler-for-helsetjenester/ |
| S9 | Helsenorge — *Betaling hos lege* (2026 GP `179/301`, specialist GP `235/357`, evening e-consultation rule, lab `64`, GP X-ray `287`, *materiell* & *ikke møtt*) | `2026-01-01` – `2026-12-31` | `in-force` | https://www.helsenorge.no/betaling-for-helsetjenester/betaling-hos-lege |
| S10 | Helsedirektoratet — *Egenandeler og pasientbetaling ved poliklinisk helsehjelp* (2026 statutory hospital outpatient **`NOK 443`**, imaging **`NOK 387`**, breast-screening non-qualifying rule) | `2026-01-01` – `2026-12-31` | `in-force` | https://www.helsedirektoratet.no/tilskudd-og-finansiering/finansiering/egenandeler-og-pasientbetaling-ved-poliklinisk-helsehjelp |
| S11 | Helsenorge — *Betaling hos psykolog* (2026 standard `NOK 443`, extended 90 min / ≥3h group `NOK 664`, referral & contract requirement, `<= 26` calendar-year exemption) | `2026-01-01` – `2026-12-31` | `in-force` | https://www.helsenorge.no/betaling-for-helsetjenester/betaling-hos-psykolog |
| S12 | Helsenorge — *Betaling hos fysioterapeut* (2026 physio 20 min `NOK 144` + `NOK 46`/10 min; manual therapist `NOK 188` + `NOK 68`/10 min) | `2026-01-01` – `2026-12-31` | `in-force` | https://www.helsenorge.no/betaling-for-helsetjenester/betaling-hos-fysioterapeut/ |
| S13 | Helsenorge — *Pasientreiser: Egenandel og satser* (standard approved travel up to `NOK 171`/way; free-choice cross-region travel up to `NOK 400` excluded from Frikort) & *Rett til helsehjelp ved yrkesskade* (3-month post-accident Helfo approval rule for injury medications) | `2026-01-01` – `2026-12-31` | `in-force` | https://www.helsenorge.no/pasientreiser/om/egenandel-og-satser |

---

## 3. Statutory Parameters, Tables & Calculation Semantics

### 3.1 Parameters & Thresholds (`2026` Active Schedule)

| Parameter | `2026` Official Value | Notes / Effective Date | Statutory Basis |
|---|---|---|---|
| **Annual *Egenandelstak* (Frikort Cap)** | **`NOK 3,278.00`** (`327,800 øre`) | Calendar year `2026-01-01`–`2026-12-31` (unchanged from 2025) | S1, S2, S3, S8 |
| **Minimum Excess Refund Threshold** | **`NOK 0.00`** *(abolished `2022-01-01`)* | 100% of actually paid overpayment above `NOK 3,278.00` refunded automatically | S4, S8 |
| ***Blå resept* Co-Payment Rate & Cap** | **`60%`**, max **`NOK 400.00`** / dispensing | Eff. `2026-01-01` per *utlevering* on statutory reimbursable base (*trinnpris*); exact cap reached at `NOK 666.67` | S5, S6 |
| **GP Non-Specialist (Daytime / E-kons.) / Evening** | **`NOK 179`** / **`NOK 301`** | Standard GP e-consultation remains `179` in evening; `301` is evening physical/*legevakt* | S8, S9 |
| **GP Specialist (*allmennmedisin*) Daytime / Evening** | **`NOK 235`** / **`NOK 357`** | Standard specialist GP e-consultation remains `235` in evening | S8, S9 |
| **Lab / Blood Tests (*Laboratorieprøver*)** | **`NOK 64`** | Per qualifying billed lab-sample occasion | S9 |
| **GP-Tariff X-Ray (*Røntgen hos lege*)** | **`NOK 287`** | Distinct from hospital outpatient imaging (`387`) | S9 |
| **Hospital Somatic Outpatient (*Poliklinikk*)** | **`NOK 443`** | Specialist exam/treatment/video; inpatient stays `NOK 0` | S8, S10 |
| **Hospital Outpatient Imaging** | **`NOK 387`** | X-ray/ultrasound/nuclear medicine (breast screening `387` excluded from Frikort) | S8, S10 |
| **Mental Health / TSB / Psychologist Standard / Extended** | **`NOK 443`** / **`NOK 664`** | Standard 30–60 min (≥2h group) / Extended 90 min (≥3h group) | S8, S11 |
| **Physiotherapist 20 min / +10 min** | **`NOK 144`** / **`+NOK 46`** | Contract physiotherapist with Helfo agreement | S8, S12 |
| **Manual Therapist 20 min / +10 min** | **`NOK 188`** / **`+NOK 68`** | Contract *manuellterapeut* with Helfo agreement | S8, S12 |
| **Patient Travel (*Pasientreiser*)** | **Actual approved ≤ `NOK 171`/way** | Free-choice cross-region travel (≤ `NOK 400`) = `NOK 0` qualifying | S13 |
| **General Age Exemption** | **`< 16` (`Jan–Jul`) / `< 18` (`Aug–Dec`)** | Expanded to `< 18` eff. `2026-08-01` (non-retroactive) | S7 |
| **Mental Health / TSB Youth Exemption** | **`2026 - birthYear <= 26`** | Up to and including calendar year turning 26 (`birthYear >= 2000` in 2026) | S7, S11 |
| ***Minstepensjonist* Exemption** | **`NOK 0`** on ***blå resept*** only | Other qualifying services accrue toward `NOK 3,278.00` | S5, S6 |
| **Approved *Yrkesskade* (§ 5-25)** | **`NOK 0`** for eligible injury care | Medications >3 months post-accident require additional Helfo approval | S1, S13 |

### 3.2 Formula, Calculation Order & Exact BigInt Integer-Øre Arithmetic

All monetary arithmetic is performed in **exact `BigInt` integer øre** (`1 NOK = 100 øre`, zero IEEE-754 floats).

1. **Exact Per-Transaction *Blå resept* Calculation (`S5, S6`)**:
   - Up to 4 individual dispensing transactions (`blaaDispensing1Nok..blaaDispensing4Nok`, each in NOK with up to 2 decimals, converted to exact `BigInt` øre `retailOre_i >= 0n`) PLUS `blaaCappedCount` (`>= 0` integer count of additional dispensings whose statutory base is `>= NOK 666.67` and therefore hit the exact `NOK 400.00` cap).
   - For each individual dispensing `i`:
     - `rawOre_i = (retailOre_i * 60n + 50n) / 100n` (exact half-up to nearest øre).
     - `dispensingOre_i = rawOre_i > 40000n ? 40000n : rawOre_i`.
   - `blaaGrossOre = dispensingOre_1 + dispensingOre_2 + dispensingOre_3 + dispensingOre_4 + BigInt(blaaCappedCount) * 40000n`.
2. **Gross Statutory Tariff Subtotals by Category (Before Exemptions, in Øre)**:
   - `gpGrossOre = (gpDayCount * 179n + gpEveningCount * 301n + gpSpecDayCount * 235n + gpSpecEveningCount * 357n + labTestCount * 64n + gpXrayCount * 287n) * 100n`
   - `hospitalSomaticGrossOre = (outpatientSomaticCount * 443n + hospitalImagingCount * 387n) * 100n`
   - `mentalHealthGrossOre = (mentalHealthStandardCount * 443n + mentalHealthExtendedCount * 664n) * 100n`
   - `physioGrossOre = (physioCount * 144n + physioExtra10MinCount * 46n + manualTherapyCount * 188n + manualExtra10MinCount * 68n) * 100n`
   - `travelGrossOre = patientTravelQualifyingOre` (user enters actual approved qualifying patient travel co-payments in NOK, e.g., `90` for a 90 NOK trip or `342` for two max-rate 171 NOK legs)
   - `allNewServicesGrossOre = gpGrossOre + hospitalSomaticGrossOre + mentalHealthGrossOre + physioGrossOre + travelGrossOre + blaaGrossOre`
3. **Statutory Exemptions (`birthYear`, `ageBand`, `servicePeriod`, `isMinstepensjonist`, `yrkesskadeExempt`)**:
   - Let `turningAgeIn2026 = 2026 - birthYear`.
   - **Validation Cross-Check**:
     - `birthYear` must be integer `1900..2026`.
     - `ageBand` (`'under_16' | 'age_16_17' | 'adult_18_plus'`) must be consistent with `birthYear` (`under_16` requires `turningAgeIn2026 <= 16`; `age_16_17` requires `16 <= turningAgeIn2026 <= 18`; `adult_18_plus` requires `turningAgeIn2026 >= 18`). (Allowing boundary years `turningAgeIn2026 == 16` or `18` cleanly handles pre/post-birthday visits in 2026!)
   - **General Exemption (`isGenerallyExempt`)**:
     - `ageBand === 'under_16'` → `true` (all year 2026);
     - `ageBand === 'age_16_17'` AND `servicePeriod === 'post_2026_08_01'` → `true` (effective `2026-08-01`);
     - `yrkesskadeExempt === true` (all entered services are eligible injury-related care with required NAV/Helfo approval) → `true`.
   - **Mental Health / TSB Youth Exemption (`isMentalHealthYouthExempt`)**:
     - `turningAgeIn2026 <= 26` (`birthYear >= 2000`, up to and including the calendar year turning 26 — applies to both hospital mental-health/TSB outpatient and contract psychologist!).
   - **Payable New Qualifying Co-Payments (Before Annual Cap)**:
     - If `isGenerallyExempt`: every service category = `0n`; `exemptionSavingsOre = allNewServicesGrossOre`.
     - Else:
       - `mentalHealthPayableOre = isMentalHealthYouthExempt ? 0n : mentalHealthGrossOre`
       - `blaaPayableOre = isMinstepensjonist ? 0n : blaaGrossOre`
       - `gpPayableOre = gpGrossOre`, `hospitalSomaticPayableOre = hospitalSomaticGrossOre`, `physioPayableOre = physioGrossOre`, `travelPayableOre = travelGrossOre`
       - `exemptionSavingsOre = (mentalHealthGrossOre - mentalHealthPayableOre) + (blaaGrossOre - blaaPayableOre)`
     - `newQualifyingOre = gpPayableOre + hospitalSomaticPayableOre + mentalHealthPayableOre + physioPayableOre + travelPayableOre + blaaPayableOre`
4. **Frikort Cap, Paid Cash Refund vs Post-Cap Waived Co-Payments (`CAP_ORE = 327800n`)**:
   - Let `priorPaidOre = priorYtdPaidOre` (all already-paid approved 2026 Helfo qualifying co-payments registered/paid prior to the newly entered visits).
   - **Case A: Patient already holds an active 2026 Frikort before these new visits (`alreadyHoldsFrikort === true`)**:
     - `frikortReached = true`
     - `remainingToFrikortOre = 0n`
     - `priorOverpaymentRefundOre = priorPaidOre > CAP_ORE ? (priorPaidOre - CAP_ORE) : 0n`
     - `newPaidOutOfPocketOre = 0n` (provider does not charge qualifying co-payments once Frikort is active)
     - `waivedAfterCapOre = newQualifyingOre` (saved/not billed — NOT a cash refund)
     - `automaticCashRefundOre = priorOverpaymentRefundOre`
     - `effectiveQualifyingOutOfPocketOre = priorPaidOre > CAP_ORE ? CAP_ORE : (priorPaidOre > 0n ? priorPaidOre : CAP_ORE)` (if user leaves `priorPaidOre = 0` while toggling `alreadyHoldsFrikort = true`, cap basis is `3,278.00 NOK`)
   - **Case B: Patient does NOT yet hold Frikort (`alreadyHoldsFrikort === false`)**:
     - `totalQualifyingBeforeCapOre = priorPaidOre + newQualifyingOre`
     - `frikortReached = totalQualifyingBeforeCapOre >= CAP_ORE`
     - `remainingToFrikortOre = totalQualifyingBeforeCapOre >= CAP_ORE ? 0n : (CAP_ORE - totalQualifyingBeforeCapOre)`
     - `effectiveQualifyingOutOfPocketOre = totalQualifyingBeforeCapOre > CAP_ORE ? CAP_ORE : totalQualifyingBeforeCapOre`
     - `excessAboveCapOre = totalQualifyingBeforeCapOre > CAP_ORE ? (totalQualifyingBeforeCapOre - CAP_ORE) : 0n`
     - **Payment-Status Split (`newVisitsPaymentMode ∈ {'paid', 'planned'}`)**:
       - If `newVisitsPaymentMode === 'paid'` (patient actually paid these new visits out-of-pocket before Frikort arrived):
         - `automaticCashRefundOre = excessAboveCapOre`
         - `waivedAfterCapOre = 0n`
       - If `newVisitsPaymentMode === 'planned'` (upcoming/estimated visits):
         - `priorOverpaymentRefundOre = priorPaidOre > CAP_ORE ? (priorPaidOre - CAP_ORE) : 0n`
         - `automaticCashRefundOre = priorOverpaymentRefundOre`
         - `waivedAfterCapOre = excessAboveCapOre - priorOverpaymentRefundOre` (planned visits after crossing `NOK 3,278` are waived, NOT cash refunds!)
5. **Non-Qualifying Out-of-Pocket Costs**:
   - `nonQualifyingTotalOre = materiellOre + whitePrescriptionOre + noShowFeeOre + routineDentalOre + freeChoiceTravelOre + otherNonQualifyingOre`
   - `grandTotalOutOfPocketOre = effectiveQualifyingOutOfPocketOre + nonQualifyingTotalOre`

### 3.3 Eligibility, Exceptions & Exclusions

- **Qualifying Conditions**: Membership in *Folketrygden*, treatment from public providers or private providers with a valid Helfo direct-settlement agreement (subject to statutory emergency exceptions), and active participation in the automatic Frikort scheme.
- **Exclusions**: Helfo dental disease exception points (*stønadspunkt 5 & 6*), inpatient rehabilitation institution daily fees, speech therapy/orthoptist/audiopedagog, unnotified >1h hospital outpatient delay waivers, HIV/*smittevernloven* exemptions, maternity checkups, and EEA cross-border reimbursement.

---

## 4. Independent Ground-Truth Spot Checks（12 筆獨立手算官方算例，含 Codex 全數 10 項邊界驗證）

> Derived directly from Section 2–3 primary statutory text BEFORE coding (exact integer øre):

1. **Case 1 (2026 Adult Below Cap — GP Specialist + Lab + 2 Separate Blå resept Dispensings)**: `birthYear = 1985`, `ageBand = adult_18_plus`, `servicePeriod = post_2026_08_01`, `newVisitsPaymentMode = paid`, `gpSpecDayCount = 3` (`705.00`), `labTestCount = 2` (`128.00`), `blaaDispensing1Nok = 500` (`300.00`), `blaaDispensing2Nok = 900` (`min(540, 400) = 400.00`) → `totalQualifyingBeforeCap = 1,533.00 NOK` → `frikortReached = false`, `effectiveQualifyingOutOfPocket = 1,533.00 NOK`, `remainingToFrikort = 1,745.00 NOK`, `automaticCashRefund = 0.00 NOK`, `waivedAfterCap = 0.00 NOK`.
2. **Case 2 (2026 Adult Exceeds Cap — Paid vs Planned Distinction)**: `birthYear = 1980`, `ageBand = adult_18_plus`, `outpatientSomaticCount = 4` (`1,772.00`), `hospitalImagingCount = 2` (`774.00`), `blaaCappedCount = 3` (`1,200.00`), `physioCount = 2` (`288.00`) → `totalQualifyingBeforeCap = 4,034.00 NOK` (`> 3,278.00`): (a) `newVisitsPaymentMode = paid` → `effectiveQualifyingOutOfPocket = 3,278.00 NOK`, `automaticCashRefund = 756.00 NOK`, `waivedAfterCap = 0.00 NOK`; (b) `newVisitsPaymentMode = planned` → `effectiveQualifyingOutOfPocket = 3,278.00 NOK`, `automaticCashRefund = 0.00 NOK`, `waivedAfterCap = 756.00 NOK`.
3. **Case 3 (2026 Blå resept Exact Øre Arithmetic & Same-Transaction vs Separate-Transaction Cap)**: `birthYear = 1985`, `ageBand = adult_18_plus`: (a) 3 separate dispensings `333.00` (`199.80`), `666.00` (`399.60`), `1,250.00` (`400.00`) → `blaaPayable = 999.40 NOK`, `remainingToFrikort = 2,278.60 NOK`; (b) Same-transaction combined `500 + 900 = 1,400.00` (`blaaDispensing1Nok = 1400`) → `blaaPayable = 400.00 NOK`, vs 2 separate transactions `500` + `900` → `300.00 + 400.00 = 700.00 NOK`.
4. **Case 4 (Cap Threshold Exact Boundary: 3,277 vs 3,278 vs 3,279 & Already-Holds-Frikort Waiver)**: `birthYear = 1985`, `ageBand = adult_18_plus`, `newVisitsPaymentMode = paid`: (a) `priorYtdPaidNok = 3,277` → `frikortReached = false`, `remainingToFrikort = 1.00 NOK`, `automaticCashRefund = 0.00 NOK`; (b) `priorYtdPaidNok = 3,278` → `frikortReached = true`, `remainingToFrikort = 0.00 NOK`, `automaticCashRefund = 0.00 NOK`; (c) `priorYtdPaidNok = 3,279` → `frikortReached = true`, `remainingToFrikort = 0.00 NOK`, `automaticCashRefund = 1.00 NOK`; (d) `alreadyHoldsFrikort = true`, `priorYtdPaidNok = 3,278`, `outpatientSomaticCount = 1` (`443.00`) → `newPaidOutOfPocket = 0.00 NOK`, `automaticCashRefund = 0.00 NOK`, `waivedAfterCap = 443.00 NOK`.
5. **Case 5 (Non-Qualifying Costs + Patient Travel Actual Approved vs Free-Choice Travel Exclusion)**: `birthYear = 1985`, `ageBand = adult_18_plus`, `newVisitsPaymentMode = paid`, `priorYtdPaidNok = 3,000`, `gpDayCount = 2` (`358.00`), `patientTravelQualifyingNok = 90` (actual approved < 171), `freeChoiceTravelNok = 400`, `materiellNok = 150`, `whitePrescriptionNok = 600`, `noShowFeeNok = 400`, `routineDentalNok = 1,200` → `totalQualifyingBeforeCap = 3,000 + 358 + 90 = 3,448.00 NOK` → `effectiveQualifyingOutOfPocket = 3,278.00 NOK`, `automaticCashRefund = 170.00 NOK`, `nonQualifyingTotal = 400 + 150 + 600 + 400 + 1,200 = 2,750.00 NOK`, `grandTotalOutOfPocket = 6,028.00 NOK`.
6. **Case 6 (1 August 2026 Under-18 Transition — 17-Year-Old Pre vs Post 2026-08-01)**: `birthYear = 2009`, `ageBand = age_16_17`, `gpDayCount = 1` (`179.00`): (a) `servicePeriod = pre_2026_08_01` (`2026-07-31`) → payable `179.00 NOK`, `remainingToFrikort = 3,099.00 NOK`; (b) `servicePeriod = post_2026_08_01` (`2026-08-01`) → exempt `0.00 NOK`, `exemptionSavings = 179.00 NOK`.
7. **Case 7 (Calendar-Year <= 26 Mental Health Exemption — Born 2000 Exempt vs Born 1999 Payable)**: (a) `birthYear = 2000` (`2026 - 2000 = 26 <= 26`), `ageBand = adult_18_plus`, `mentalHealthStandardCount = 4` (`1,772.00`), `mentalHealthExtendedCount = 1` (`664.00`), `gpSpecDayCount = 2` (`470.00`) → mental health exempt (`exemptionSavings = 2,436.00 NOK`), `totalQualifyingBeforeCap = 470.00 NOK`, `remainingToFrikort = 2,808.00 NOK`; (b) `birthYear = 1999` (`2026 - 1999 = 27 > 26`, even before 2026 birthday), same visits → mental health NOT exempt → `totalQualifyingBeforeCap = 2,436.00 + 470.00 = 2,906.00 NOK`, `remainingToFrikort = 372.00 NOK`.
8. **Case 8 (Minstepensjonist — Blå resept Exempt, GP & Hospital Accrue to Cap)**: `birthYear = 1955`, `ageBand = adult_18_plus`, `isMinstepensjonist = true`, `newVisitsPaymentMode = paid`, `blaaCappedCount = 8` (`3,200.00` → exempt `0.00`), `gpSpecEveningCount = 5` (`1,785.00`), `outpatientSomaticCount = 4` (`1,772.00`) → `totalQualifyingBeforeCap = 3,557.00 NOK` → `effectiveQualifyingOutOfPocket = 3,278.00 NOK`, `automaticCashRefund = 279.00 NOK`, `exemptionSavings = 3,200.00 NOK`.
9. **Case 9 (Approved Yrkesskade § 5-25 Full Exemption with Eligible Medications)**: `birthYear = 1982`, `ageBand = adult_18_plus`, `yrkesskadeExempt = true` (all entered services & medications eligible under NAV § 5-25 & Helfo approval), `gpSpecDayCount = 4` (`940.00`), `physioCount = 3` (`432.00`), `blaaCappedCount = 2` (`800.00`) → `totalQualifyingBeforeCap = 0.00 NOK`, `effectiveQualifyingOutOfPocket = 0.00 NOK`, `exemptionSavings = 2,172.00 NOK`.
10. **Case 10 (Under-16 Child Full Year Exemption)**: `birthYear = 2015`, `ageBand = under_16`, `servicePeriod = pre_2026_08_01`, `gpDayCount = 4` (`716.00`), `outpatientSomaticCount = 2` (`886.00`), `blaaCappedCount = 3` (`1,200.00`) → `totalQualifyingBeforeCap = 0.00 NOK`, `exemptionSavings = 2,802.00 NOK`.
11. **Case 11 (Physio & Manual Therapy Extra-Time Supplements + GP X-Ray)**: `birthYear = 1978`, `ageBand = adult_18_plus`, `physioCount = 4` (`576.00`), `physioExtra10MinCount = 4` (`184.00`), `manualTherapyCount = 3` (`564.00`), `manualExtra10MinCount = 3` (`204.00`), `gpXrayCount = 1` (`287.00`) → `totalQualifyingBeforeCap = 576 + 184 + 564 + 204 + 287 = 1,815.00 NOK`, `remainingToFrikort = 1,463.00 NOK`.
12. **Case 12 (Small Paid Overpayment < NOK 100 — Abolished NOK 200 Minimum Threshold)**: `birthYear = 1985`, `ageBand = adult_18_plus`, `newVisitsPaymentMode = paid`, `priorYtdPaidNok = 3,200`, `gpDayCount = 1` (`179.00`) → `totalQualifyingBeforeCap = 3,379.00 NOK` → `effectiveQualifyingOutOfPocket = 3,278.00 NOK`, `automaticCashRefund = 101.00 NOK` (100% refunded automatically; also if `priorYtdPaidNok = 3,150` + `gpDayCount = 1` → `3,329.00 NOK` → `automaticCashRefund = 51.00 NOK`, refunded in full).

---

## 5. Uncertainties & Open Questions

- None.

---

## 6. Change Verification Gate Log（既有 App 變更核實紀錄）

| Date | Reported Change | Classification | Primary Evidence | Action Taken |
|---|---|---|---|---|
| `2026-12-30` | Initial R0 statutory research + Codex R0 dual-audit (`01a2c793-edd7-7913-b981-c0e8c4b4dfa8`) fixes: corrected `FOR-2020-12-18-2990`, switched to exact integer-øre *blå resept* per-transaction arithmetic (`60%` / max `NOK 400.00`), separated paid cash refund vs post-cap waived co-payments, added calendar-year `<= 26` mental health rule (`birthYear >= 2000`), split somatic vs mental health outpatient, added actual-approved vs free-choice travel, extended psychologist/physio/GP X-ray tariffs, and split S1–S13 canonical official URLs | `verified-enacted-in-force` | S1, S2, S3, S4, S5, S6, S7, S8, S9, S10, S11, S12, S13 | Updated `docs/LAW-SPEC.md` with all 12 spot checks & 10 Codex boundary cases, marked `R0-VERIFIED`; cleared for build |
