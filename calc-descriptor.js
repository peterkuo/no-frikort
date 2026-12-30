'use strict';
// Auto-generated calculator-kit descriptor payload for classic script & CommonJS adapters.
(function (root) {
  const descriptor = Object.freeze({
  "schemaVersion": "1.0.0",
  "id": "no-frikort",
  "revision": "1.1.0",
  "mode": "production",
  "templates": [
    "A",
    "D",
    "E"
  ],
  "crossPeriodPolicy": "eventDate",
  "LAW_META": {
    "region": "NO",
    "jurisdiction": "Norway",
    "taxYear": 2026,
    "effectiveFrom": "2026-01-01",
    "effectiveTo": "2026-12-31",
    "reviewDue": "2027-01-01",
    "authority": "Stortinget / Helse- og omsorgsdepartementet / Helsedirektoratet / Helfo — Folketrygdloven § 5-3 & § 5-25, Forskrift om egenandelstak (FOR-2020-12-18-2990), Blåreseptforskriften § 8 (2026 reform)",
    "officialUrl": "https://www.helsenorge.no/betaling-for-helsetjenester/egenandeler-for-helsetjenester/",
    "checkedAt": "2026-12-30",
    "timeZone": "Europe/Oslo",
    "sources": [
      "Lovdata — Folketrygdloven (LOV-1997-02-28-19) § 5-3 (Utgiftstak for egenandeler) & § 5-25 (Yrkesskade); Forskrift om egenandelstak (FOR-2020-12-18-2990).",
      "Helsedirektoratet — Rundskriv til folketrygdloven § 5-3 (2026 cap NOK 3,278, abolition of NOK 200 minimum refund threshold eff. 2022-01-01, paid overpayment refund vs post-card waiver).",
      "Helfo / Helsedirektoratet — Blåreseptforskriften § 8 (eff. 2026-01-01: 60% co-payment, max NOK 400 per dispensing transaction utlevering on statutory trinnpris base).",
      "Regjeringen / Helfo — Expansion of general age exemption from under 16 to under 18 effective 2026-08-01 (non-retroactive); calendar-year <= 26 mental health / TSB exemption.",
      "Helsenorge / Helsedirektoratet — 2026 official tariffs: GP 179/301, specialist GP 235/357, lab 64, GP X-ray 287, hospital somatic outpatient 443, hospital imaging 387, psychologist/mental health 443/664, physio 144/+46, manual therapy 188/+68, patient travel up to 171/way."
    ],
    "exclusions": [
      "Excludes Helfo dental disease exception points (stønadspunkt 5 & 6), inpatient rehabilitation daily rates, speech therapy/orthoptist/audiopedagog, unnotified >1h hospital delay waivers, HIV/smittevernloven exemptions, maternity checkups, opted-out manual claims, and EEA cross-border reimbursement.",
      "Free-choice cross-region patient travel (up to NOK 400), routine clinic consumables (materiell), white prescriptions, trinnpris generic-refusal surcharges, breast screening (387 NOK), no-show fees, and routine dental care do not count toward Frikort."
    ],
    "assumptions": [
      "All arithmetic uses exact BigInt integer øre (1 NOK = 100 øre; zero floats). Blå resept 60% co-payments are computed per individual dispensing transaction (min(60% × reimbursable base, NOK 400.00)) to preserve concavity.",
      "Actual paid overpayments above NOK 3,278.00 generate automatic cash refunds (no NOK 200 minimum threshold since 2022), whereas visits after Frikort is active or estimated planned visits above the cap are shown as waived co-payments, not cash refunds.",
      "Yrkesskade (§ 5-25) exemption assumes NAV approval and, for medications more than 3 months post-accident, required Helfo approval."
    ]
  },
  "privacy": {
    "storage": "optIn",
    "share": "none",
    "shareFields": [],
    "allowSensitiveShare": false
  },
  "ruleSets": [
    {
      "id": "no-frikort-2026",
      "from": "2026-01-01",
      "toExclusive": "2027-01-01",
      "paramsRef": "no2026"
    }
  ],
  "format": {
    "currency": "NOK",
    "moneyDigits": 2,
    "decimal": ".",
    "group": ",",
    "date": "YYYY-MM-DD",
    "rounding": "HALF_UP"
  },
  "inputs": [
    {
      "id": "birthYear",
      "type": "integer",
      "min": "1900",
      "max": "2026",
      "default": "1985",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "ageBand",
      "type": "enum",
      "options": [
        "adult_18_plus",
        "age_16_17",
        "under_16"
      ],
      "default": "adult_18_plus",
      "privacy": "private",
      "required": true
    },
    {
      "id": "servicePeriod",
      "type": "enum",
      "options": [
        "post_2026_08_01",
        "pre_2026_08_01"
      ],
      "default": "post_2026_08_01",
      "privacy": "public",
      "required": true
    },
    {
      "id": "isMinstepensjonist",
      "type": "enum",
      "options": [
        "0",
        "1"
      ],
      "default": "0",
      "privacy": "private",
      "required": true
    },
    {
      "id": "yrkesskadeExempt",
      "type": "enum",
      "options": [
        "0",
        "1"
      ],
      "default": "0",
      "privacy": "private",
      "required": true
    },
    {
      "id": "priorYtdPaidNok",
      "type": "money",
      "min": "0",
      "max": "5000000",
      "default": "0.00",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "alreadyHoldsFrikort",
      "type": "enum",
      "options": [
        "0",
        "1"
      ],
      "default": "0",
      "privacy": "private",
      "required": true
    },
    {
      "id": "newVisitsPaymentMode",
      "type": "enum",
      "options": [
        "paid",
        "planned"
      ],
      "default": "paid",
      "privacy": "public",
      "required": true
    },
    {
      "id": "gpDayCount",
      "type": "integer",
      "min": "0",
      "max": "200",
      "default": "0",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "gpEveningCount",
      "type": "integer",
      "min": "0",
      "max": "200",
      "default": "0",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "gpSpecDayCount",
      "type": "integer",
      "min": "0",
      "max": "200",
      "default": "3",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "gpSpecEveningCount",
      "type": "integer",
      "min": "0",
      "max": "200",
      "default": "0",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "labTestCount",
      "type": "integer",
      "min": "0",
      "max": "200",
      "default": "2",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "gpXrayCount",
      "type": "integer",
      "min": "0",
      "max": "200",
      "default": "0",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "outpatientSomaticCount",
      "type": "integer",
      "min": "0",
      "max": "200",
      "default": "0",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "hospitalImagingCount",
      "type": "integer",
      "min": "0",
      "max": "200",
      "default": "0",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "mentalHealthStandardCount",
      "type": "integer",
      "min": "0",
      "max": "200",
      "default": "0",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "mentalHealthExtendedCount",
      "type": "integer",
      "min": "0",
      "max": "200",
      "default": "0",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "physioCount",
      "type": "integer",
      "min": "0",
      "max": "200",
      "default": "0",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "physioExtra10MinCount",
      "type": "integer",
      "min": "0",
      "max": "400",
      "default": "0",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "manualTherapyCount",
      "type": "integer",
      "min": "0",
      "max": "200",
      "default": "0",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "manualExtra10MinCount",
      "type": "integer",
      "min": "0",
      "max": "400",
      "default": "0",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "patientTravelQualifyingNok",
      "type": "money",
      "min": "0",
      "max": "5000000",
      "default": "0.00",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "blaaDispensing1Nok",
      "type": "money",
      "min": "0",
      "max": "5000000",
      "default": "500.00",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "blaaDispensing2Nok",
      "type": "money",
      "min": "0",
      "max": "5000000",
      "default": "900.00",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "blaaDispensing3Nok",
      "type": "money",
      "min": "0",
      "max": "5000000",
      "default": "0.00",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "blaaDispensing4Nok",
      "type": "money",
      "min": "0",
      "max": "5000000",
      "default": "0.00",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "blaaCappedCount",
      "type": "integer",
      "min": "0",
      "max": "200",
      "default": "0",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "materiellNok",
      "type": "money",
      "min": "0",
      "max": "5000000",
      "default": "0.00",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "whitePrescriptionNok",
      "type": "money",
      "min": "0",
      "max": "5000000",
      "default": "0.00",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "noShowFeeNok",
      "type": "money",
      "min": "0",
      "max": "5000000",
      "default": "0.00",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "routineDentalNok",
      "type": "money",
      "min": "0",
      "max": "5000000",
      "default": "0.00",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "freeChoiceTravelNok",
      "type": "money",
      "min": "0",
      "max": "5000000",
      "default": "0.00",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "otherNonQualifyingNok",
      "type": "money",
      "min": "0",
      "max": "5000000",
      "default": "0.00",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    }
  ],
  "presets": [
    {
      "id": "routineAdultBelowCap",
      "kind": "official",
      "values": {
        "birthYear": "1985",
        "ageBand": "adult_18_plus",
        "servicePeriod": "post_2026_08_01",
        "isMinstepensjonist": "0",
        "yrkesskadeExempt": "0",
        "priorYtdPaidNok": "0.00",
        "alreadyHoldsFrikort": "0",
        "newVisitsPaymentMode": "paid",
        "gpDayCount": "0",
        "gpEveningCount": "0",
        "gpSpecDayCount": "3",
        "gpSpecEveningCount": "0",
        "labTestCount": "2",
        "gpXrayCount": "0",
        "outpatientSomaticCount": "0",
        "hospitalImagingCount": "0",
        "mentalHealthStandardCount": "0",
        "mentalHealthExtendedCount": "0",
        "physioCount": "0",
        "physioExtra10MinCount": "0",
        "manualTherapyCount": "0",
        "manualExtra10MinCount": "0",
        "patientTravelQualifyingNok": "0.00",
        "blaaDispensing1Nok": "500.00",
        "blaaDispensing2Nok": "900.00",
        "blaaDispensing3Nok": "0.00",
        "blaaDispensing4Nok": "0.00",
        "blaaCappedCount": "0",
        "materiellNok": "0.00",
        "whitePrescriptionNok": "0.00",
        "noShowFeeNok": "0.00",
        "routineDentalNok": "0.00",
        "freeChoiceTravelNok": "0.00",
        "otherNonQualifyingNok": "0.00"
      }
    },
    {
      "id": "exceedsCapPaidRefund",
      "kind": "official",
      "values": {
        "birthYear": "1980",
        "ageBand": "adult_18_plus",
        "servicePeriod": "post_2026_08_01",
        "isMinstepensjonist": "0",
        "yrkesskadeExempt": "0",
        "priorYtdPaidNok": "0.00",
        "alreadyHoldsFrikort": "0",
        "newVisitsPaymentMode": "paid",
        "gpDayCount": "0",
        "gpEveningCount": "0",
        "gpSpecDayCount": "0",
        "gpSpecEveningCount": "0",
        "labTestCount": "0",
        "gpXrayCount": "0",
        "outpatientSomaticCount": "4",
        "hospitalImagingCount": "2",
        "mentalHealthStandardCount": "0",
        "mentalHealthExtendedCount": "0",
        "physioCount": "2",
        "physioExtra10MinCount": "0",
        "manualTherapyCount": "0",
        "manualExtra10MinCount": "0",
        "patientTravelQualifyingNok": "0.00",
        "blaaDispensing1Nok": "0.00",
        "blaaDispensing2Nok": "0.00",
        "blaaDispensing3Nok": "0.00",
        "blaaDispensing4Nok": "0.00",
        "blaaCappedCount": "3",
        "materiellNok": "0.00",
        "whitePrescriptionNok": "0.00",
        "noShowFeeNok": "0.00",
        "routineDentalNok": "0.00",
        "freeChoiceTravelNok": "0.00",
        "otherNonQualifyingNok": "0.00"
      }
    },
    {
      "id": "youthMentalHealth26",
      "kind": "official",
      "values": {
        "birthYear": "2000",
        "ageBand": "adult_18_plus",
        "servicePeriod": "post_2026_08_01",
        "isMinstepensjonist": "0",
        "yrkesskadeExempt": "0",
        "priorYtdPaidNok": "0.00",
        "alreadyHoldsFrikort": "0",
        "newVisitsPaymentMode": "paid",
        "gpDayCount": "0",
        "gpEveningCount": "0",
        "gpSpecDayCount": "2",
        "gpSpecEveningCount": "0",
        "labTestCount": "0",
        "gpXrayCount": "0",
        "outpatientSomaticCount": "0",
        "hospitalImagingCount": "0",
        "mentalHealthStandardCount": "4",
        "mentalHealthExtendedCount": "1",
        "physioCount": "0",
        "physioExtra10MinCount": "0",
        "manualTherapyCount": "0",
        "manualExtra10MinCount": "0",
        "patientTravelQualifyingNok": "0.00",
        "blaaDispensing1Nok": "0.00",
        "blaaDispensing2Nok": "0.00",
        "blaaDispensing3Nok": "0.00",
        "blaaDispensing4Nok": "0.00",
        "blaaCappedCount": "0",
        "materiellNok": "0.00",
        "whitePrescriptionNok": "0.00",
        "noShowFeeNok": "0.00",
        "routineDentalNok": "0.00",
        "freeChoiceTravelNok": "0.00",
        "otherNonQualifyingNok": "0.00"
      }
    },
    {
      "id": "minstepensjonistCap",
      "kind": "official",
      "values": {
        "birthYear": "1955",
        "ageBand": "adult_18_plus",
        "servicePeriod": "post_2026_08_01",
        "isMinstepensjonist": "1",
        "yrkesskadeExempt": "0",
        "priorYtdPaidNok": "0.00",
        "alreadyHoldsFrikort": "0",
        "newVisitsPaymentMode": "paid",
        "gpDayCount": "0",
        "gpEveningCount": "0",
        "gpSpecDayCount": "0",
        "gpSpecEveningCount": "5",
        "labTestCount": "0",
        "gpXrayCount": "0",
        "outpatientSomaticCount": "4",
        "hospitalImagingCount": "0",
        "mentalHealthStandardCount": "0",
        "mentalHealthExtendedCount": "0",
        "physioCount": "0",
        "physioExtra10MinCount": "0",
        "manualTherapyCount": "0",
        "manualExtra10MinCount": "0",
        "patientTravelQualifyingNok": "0.00",
        "blaaDispensing1Nok": "0.00",
        "blaaDispensing2Nok": "0.00",
        "blaaDispensing3Nok": "0.00",
        "blaaDispensing4Nok": "0.00",
        "blaaCappedCount": "8",
        "materiellNok": "0.00",
        "whitePrescriptionNok": "0.00",
        "noShowFeeNok": "0.00",
        "routineDentalNok": "0.00",
        "freeChoiceTravelNok": "0.00",
        "otherNonQualifyingNok": "0.00"
      }
    }
  ],
  "params": {
    "no2026": {
      "capOre": "327800",
      "blaaRatePct": "60",
      "blaaCapOre": "40000",
      "gpDayOre": "17900",
      "gpEveningOre": "30100",
      "gpSpecDayOre": "23500",
      "gpSpecEveningOre": "35700",
      "labTestOre": "6400",
      "gpXrayOre": "28700",
      "outpatientSomaticOre": "44300",
      "hospitalImagingOre": "38700",
      "mentalHealthStandardOre": "44300",
      "mentalHealthExtendedOre": "66400",
      "physioOre": "14400",
      "physioExtra10MinOre": "4600",
      "manualTherapyOre": "18800",
      "manualExtra10MinOre": "6800",
      "maxMoneyOre": "5000000"
    }
  },
  "nodes": [
    {
      "id": "zero",
      "op": "const",
      "value": {
        "int": "0"
      }
    },
    {
      "id": "one",
      "op": "const",
      "value": {
        "int": "1"
      }
    },
    {
      "id": "year2026",
      "op": "const",
      "value": {
        "int": "2026"
      }
    },
    {
      "id": "age16",
      "op": "const",
      "value": {
        "int": "16"
      }
    },
    {
      "id": "age18",
      "op": "const",
      "value": {
        "int": "18"
      }
    },
    {
      "id": "age26",
      "op": "const",
      "value": {
        "int": "26"
      }
    },
    {
      "id": "capOre",
      "op": "const",
      "value": "$p.capOre"
    },
    {
      "id": "blaaRatePct",
      "op": "const",
      "value": "$p.blaaRatePct"
    },
    {
      "id": "blaaCapOre",
      "op": "const",
      "value": "$p.blaaCapOre"
    },
    {
      "id": "turningAgeIn2026",
      "op": "math.sub",
      "args": [
        "$n.year2026",
        "$in.birthYear"
      ]
    },
    {
      "id": "isUnder16Band",
      "op": "logic.eq",
      "args": [
        "$in.ageBand",
        "under_16"
      ]
    },
    {
      "id": "isAge1617Band",
      "op": "logic.eq",
      "args": [
        "$in.ageBand",
        "age_16_17"
      ]
    },
    {
      "id": "isAdultBand",
      "op": "logic.eq",
      "args": [
        "$in.ageBand",
        "adult_18_plus"
      ]
    },
    {
      "id": "isPostAug1",
      "op": "logic.eq",
      "args": [
        "$in.servicePeriod",
        "post_2026_08_01"
      ]
    },
    {
      "id": "isMinstepensjonistBool",
      "op": "logic.eq",
      "args": [
        "$in.isMinstepensjonist",
        "1"
      ]
    },
    {
      "id": "isYrkesskadeBool",
      "op": "logic.eq",
      "args": [
        "$in.yrkesskadeExempt",
        "1"
      ]
    },
    {
      "id": "alreadyHoldsFrikortBool",
      "op": "logic.eq",
      "args": [
        "$in.alreadyHoldsFrikort",
        "1"
      ]
    },
    {
      "id": "isPaidMode",
      "op": "logic.eq",
      "args": [
        "$in.newVisitsPaymentMode",
        "paid"
      ]
    },
    {
      "id": "ageLte16",
      "op": "logic.lte",
      "args": [
        "$n.turningAgeIn2026",
        "$n.age16"
      ]
    },
    {
      "id": "ageGte16",
      "op": "logic.gte",
      "args": [
        "$n.turningAgeIn2026",
        "$n.age16"
      ]
    },
    {
      "id": "ageLte18",
      "op": "logic.lte",
      "args": [
        "$n.turningAgeIn2026",
        "$n.age18"
      ]
    },
    {
      "id": "ageGte18",
      "op": "logic.gte",
      "args": [
        "$n.turningAgeIn2026",
        "$n.age18"
      ]
    },
    {
      "id": "ageIn1618",
      "op": "logic.and",
      "args": [
        "$n.ageGte16",
        "$n.ageLte18"
      ]
    },
    {
      "id": "validUnder16",
      "op": "logic.and",
      "args": [
        "$n.isUnder16Band",
        "$n.ageLte16"
      ]
    },
    {
      "id": "validAge1617",
      "op": "logic.and",
      "args": [
        "$n.isAge1617Band",
        "$n.ageIn1618"
      ]
    },
    {
      "id": "validAdult",
      "op": "logic.and",
      "args": [
        "$n.isAdultBand",
        "$n.ageGte18"
      ]
    },
    {
      "id": "ageBandConsistent",
      "op": "logic.or",
      "args": [
        "$n.validUnder16",
        "$n.validAge1617",
        "$n.validAdult"
      ]
    },
    {
      "id": "guardAgeBandNum",
      "op": "logic.if",
      "args": [
        "$n.ageBandConsistent",
        "$n.one",
        "$n.zero"
      ]
    },
    {
      "id": "guardAgeBand",
      "op": "round.clamp",
      "args": [
        "$n.guardAgeBandNum"
      ],
      "hardMin": "1",
      "hardMax": "1",
      "errorField": "ageBand"
    },
    {
      "id": "notMinstepensjonist",
      "op": "logic.not",
      "args": [
        "$n.isMinstepensjonistBool"
      ]
    },
    {
      "id": "minsteOk",
      "op": "logic.or",
      "args": [
        "$n.notMinstepensjonist",
        "$n.isAdultBand"
      ]
    },
    {
      "id": "guardMinsteNum",
      "op": "logic.if",
      "args": [
        "$n.minsteOk",
        "$n.one",
        "$n.zero"
      ]
    },
    {
      "id": "guardMinste",
      "op": "round.clamp",
      "args": [
        "$n.guardMinsteNum"
      ],
      "hardMin": "1",
      "hardMax": "1",
      "errorField": "isMinstepensjonist"
    },
    {
      "id": "physioExtraZero",
      "op": "logic.eq",
      "args": [
        "$in.physioExtra10MinCount",
        "$n.zero"
      ]
    },
    {
      "id": "physioCountPos",
      "op": "logic.gt",
      "args": [
        "$in.physioCount",
        "$n.zero"
      ]
    },
    {
      "id": "physioExtraOk",
      "op": "logic.or",
      "args": [
        "$n.physioExtraZero",
        "$n.physioCountPos"
      ]
    },
    {
      "id": "guardPhysioExtraNum",
      "op": "logic.if",
      "args": [
        "$n.physioExtraOk",
        "$n.one",
        "$n.zero"
      ]
    },
    {
      "id": "guardPhysioExtra",
      "op": "round.clamp",
      "args": [
        "$n.guardPhysioExtraNum"
      ],
      "hardMin": "1",
      "hardMax": "1",
      "errorField": "physioExtra10MinCount"
    },
    {
      "id": "manualExtraZero",
      "op": "logic.eq",
      "args": [
        "$in.manualExtra10MinCount",
        "$n.zero"
      ]
    },
    {
      "id": "manualCountPos",
      "op": "logic.gt",
      "args": [
        "$in.manualTherapyCount",
        "$n.zero"
      ]
    },
    {
      "id": "manualExtraOk",
      "op": "logic.or",
      "args": [
        "$n.manualExtraZero",
        "$n.manualCountPos"
      ]
    },
    {
      "id": "guardManualExtraNum",
      "op": "logic.if",
      "args": [
        "$n.manualExtraOk",
        "$n.one",
        "$n.zero"
      ]
    },
    {
      "id": "guardManualExtra",
      "op": "round.clamp",
      "args": [
        "$n.guardManualExtraNum"
      ],
      "hardMin": "1",
      "hardMax": "1",
      "errorField": "manualExtra10MinCount"
    },
    {
      "id": "priorZero",
      "op": "logic.eq",
      "args": [
        "$in.priorYtdPaidNok",
        "$n.zero"
      ]
    },
    {
      "id": "priorGteCap",
      "op": "logic.gte",
      "args": [
        "$in.priorYtdPaidNok",
        "$n.capOre"
      ]
    },
    {
      "id": "notHoldsFrikort",
      "op": "logic.not",
      "args": [
        "$n.alreadyHoldsFrikortBool"
      ]
    },
    {
      "id": "holdsFrikortOk",
      "op": "logic.or",
      "args": [
        "$n.notHoldsFrikort",
        "$n.priorZero",
        "$n.priorGteCap"
      ]
    },
    {
      "id": "guardHoldsFrikortNum",
      "op": "logic.if",
      "args": [
        "$n.holdsFrikortOk",
        "$n.one",
        "$n.zero"
      ]
    },
    {
      "id": "guardHoldsFrikort",
      "op": "round.clamp",
      "args": [
        "$n.guardHoldsFrikortNum"
      ],
      "hardMin": "1",
      "hardMax": "1",
      "errorField": "priorYtdPaidNok"
    },
    {
      "id": "guards12",
      "op": "math.mul",
      "args": [
        "$n.guardAgeBand",
        "$n.guardMinste"
      ]
    },
    {
      "id": "guards34",
      "op": "math.mul",
      "args": [
        "$n.guardPhysioExtra",
        "$n.guardManualExtra"
      ]
    },
    {
      "id": "guards14",
      "op": "math.mul",
      "args": [
        "$n.guards12",
        "$n.guards34"
      ]
    },
    {
      "id": "guardsAll",
      "op": "math.mul",
      "args": [
        "$n.guards14",
        "$n.guardHoldsFrikort"
      ]
    },
    {
      "id": "capOreGuarded",
      "op": "math.mul",
      "args": [
        "$n.capOre",
        "$n.guardsAll"
      ]
    },
    {
      "id": "gpDaySub",
      "op": "math.mul",
      "args": [
        "$in.gpDayCount",
        "$p.gpDayOre"
      ]
    },
    {
      "id": "gpEvSub",
      "op": "math.mul",
      "args": [
        "$in.gpEveningCount",
        "$p.gpEveningOre"
      ]
    },
    {
      "id": "gpSpecDaySub",
      "op": "math.mul",
      "args": [
        "$in.gpSpecDayCount",
        "$p.gpSpecDayOre"
      ]
    },
    {
      "id": "gpSpecEvSub",
      "op": "math.mul",
      "args": [
        "$in.gpSpecEveningCount",
        "$p.gpSpecEveningOre"
      ]
    },
    {
      "id": "labSub",
      "op": "math.mul",
      "args": [
        "$in.labTestCount",
        "$p.labTestOre"
      ]
    },
    {
      "id": "gpXraySub",
      "op": "math.mul",
      "args": [
        "$in.gpXrayCount",
        "$p.gpXrayOre"
      ]
    },
    {
      "id": "gpSum1",
      "op": "math.add",
      "args": [
        "$n.gpDaySub",
        "$n.gpEvSub"
      ]
    },
    {
      "id": "gpSum2",
      "op": "math.add",
      "args": [
        "$n.gpSpecDaySub",
        "$n.gpSpecEvSub"
      ]
    },
    {
      "id": "gpSum3",
      "op": "math.add",
      "args": [
        "$n.labSub",
        "$n.gpXraySub"
      ]
    },
    {
      "id": "gpSum12",
      "op": "math.add",
      "args": [
        "$n.gpSum1",
        "$n.gpSum2"
      ]
    },
    {
      "id": "gpGrossOre",
      "op": "math.add",
      "args": [
        "$n.gpSum12",
        "$n.gpSum3"
      ]
    },
    {
      "id": "outpatientSub",
      "op": "math.mul",
      "args": [
        "$in.outpatientSomaticCount",
        "$p.outpatientSomaticOre"
      ]
    },
    {
      "id": "hospImgSub",
      "op": "math.mul",
      "args": [
        "$in.hospitalImagingCount",
        "$p.hospitalImagingOre"
      ]
    },
    {
      "id": "hospitalSomaticGrossOre",
      "op": "math.add",
      "args": [
        "$n.outpatientSub",
        "$n.hospImgSub"
      ]
    },
    {
      "id": "mhStdSub",
      "op": "math.mul",
      "args": [
        "$in.mentalHealthStandardCount",
        "$p.mentalHealthStandardOre"
      ]
    },
    {
      "id": "mhExtSub",
      "op": "math.mul",
      "args": [
        "$in.mentalHealthExtendedCount",
        "$p.mentalHealthExtendedOre"
      ]
    },
    {
      "id": "mentalHealthGrossOre",
      "op": "math.add",
      "args": [
        "$n.mhStdSub",
        "$n.mhExtSub"
      ]
    },
    {
      "id": "physioSub",
      "op": "math.mul",
      "args": [
        "$in.physioCount",
        "$p.physioOre"
      ]
    },
    {
      "id": "physioExtSub",
      "op": "math.mul",
      "args": [
        "$in.physioExtra10MinCount",
        "$p.physioExtra10MinOre"
      ]
    },
    {
      "id": "manualSub",
      "op": "math.mul",
      "args": [
        "$in.manualTherapyCount",
        "$p.manualTherapyOre"
      ]
    },
    {
      "id": "manualExtSub",
      "op": "math.mul",
      "args": [
        "$in.manualExtra10MinCount",
        "$p.manualExtra10MinOre"
      ]
    },
    {
      "id": "physioSum1",
      "op": "math.add",
      "args": [
        "$n.physioSub",
        "$n.physioExtSub"
      ]
    },
    {
      "id": "physioSum2",
      "op": "math.add",
      "args": [
        "$n.manualSub",
        "$n.manualExtSub"
      ]
    },
    {
      "id": "physioGrossOre",
      "op": "math.add",
      "args": [
        "$n.physioSum1",
        "$n.physioSum2"
      ]
    },
    {
      "id": "travelGrossOre",
      "op": "math.add",
      "args": [
        "$in.patientTravelQualifyingNok",
        "$n.zero"
      ]
    },
    {
      "id": "blaaRaw1",
      "op": "math.mulDivRound",
      "args": [
        "$in.blaaDispensing1Nok",
        "$n.blaaRatePct",
        "100"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "blaaCap1",
      "op": "math.min",
      "args": [
        "$n.blaaRaw1",
        "$n.blaaCapOre"
      ]
    },
    {
      "id": "blaaRaw2",
      "op": "math.mulDivRound",
      "args": [
        "$in.blaaDispensing2Nok",
        "$n.blaaRatePct",
        "100"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "blaaCap2",
      "op": "math.min",
      "args": [
        "$n.blaaRaw2",
        "$n.blaaCapOre"
      ]
    },
    {
      "id": "blaaRaw3",
      "op": "math.mulDivRound",
      "args": [
        "$in.blaaDispensing3Nok",
        "$n.blaaRatePct",
        "100"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "blaaCap3",
      "op": "math.min",
      "args": [
        "$n.blaaRaw3",
        "$n.blaaCapOre"
      ]
    },
    {
      "id": "blaaRaw4",
      "op": "math.mulDivRound",
      "args": [
        "$in.blaaDispensing4Nok",
        "$n.blaaRatePct",
        "100"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "blaaCap4",
      "op": "math.min",
      "args": [
        "$n.blaaRaw4",
        "$n.blaaCapOre"
      ]
    },
    {
      "id": "blaaCappedExtra",
      "op": "math.mul",
      "args": [
        "$in.blaaCappedCount",
        "$n.blaaCapOre"
      ]
    },
    {
      "id": "blaaSum12",
      "op": "math.add",
      "args": [
        "$n.blaaCap1",
        "$n.blaaCap2"
      ]
    },
    {
      "id": "blaaSum34",
      "op": "math.add",
      "args": [
        "$n.blaaCap3",
        "$n.blaaCap4"
      ]
    },
    {
      "id": "blaaSum14",
      "op": "math.add",
      "args": [
        "$n.blaaSum12",
        "$n.blaaSum34"
      ]
    },
    {
      "id": "blaaGrossOre",
      "op": "math.add",
      "args": [
        "$n.blaaSum14",
        "$n.blaaCappedExtra"
      ]
    },
    {
      "id": "newGrossSum1",
      "op": "math.add",
      "args": [
        "$n.gpGrossOre",
        "$n.hospitalSomaticGrossOre"
      ]
    },
    {
      "id": "newGrossSum2",
      "op": "math.add",
      "args": [
        "$n.mentalHealthGrossOre",
        "$n.physioGrossOre"
      ]
    },
    {
      "id": "newGrossSum3",
      "op": "math.add",
      "args": [
        "$n.travelGrossOre",
        "$n.blaaGrossOre"
      ]
    },
    {
      "id": "newGrossSum12",
      "op": "math.add",
      "args": [
        "$n.newGrossSum1",
        "$n.newGrossSum2"
      ]
    },
    {
      "id": "allNewServicesGrossOre",
      "op": "math.add",
      "args": [
        "$n.newGrossSum12",
        "$n.newGrossSum3"
      ]
    },
    {
      "id": "youthPostAugExempt",
      "op": "logic.and",
      "args": [
        "$n.isAge1617Band",
        "$n.isPostAug1"
      ]
    },
    {
      "id": "isGenerallyExempt",
      "op": "logic.or",
      "args": [
        "$n.isUnder16Band",
        "$n.youthPostAugExempt",
        "$n.isYrkesskadeBool"
      ]
    },
    {
      "id": "isMentalHealthYouthExempt",
      "op": "logic.lte",
      "args": [
        "$n.turningAgeIn2026",
        "$n.age26"
      ]
    },
    {
      "id": "mhPayableIfNotGen",
      "op": "logic.if",
      "args": [
        "$n.isMentalHealthYouthExempt",
        "$n.zero",
        "$n.mentalHealthGrossOre"
      ]
    },
    {
      "id": "blaaPayableIfNotGen",
      "op": "logic.if",
      "args": [
        "$n.isMinstepensjonistBool",
        "$n.zero",
        "$n.blaaGrossOre"
      ]
    },
    {
      "id": "gpPayableOre",
      "op": "logic.if",
      "args": [
        "$n.isGenerallyExempt",
        "$n.zero",
        "$n.gpGrossOre"
      ]
    },
    {
      "id": "hospitalSomaticPayableOre",
      "op": "logic.if",
      "args": [
        "$n.isGenerallyExempt",
        "$n.zero",
        "$n.hospitalSomaticGrossOre"
      ]
    },
    {
      "id": "mentalHealthPayableOre",
      "op": "logic.if",
      "args": [
        "$n.isGenerallyExempt",
        "$n.zero",
        "$n.mhPayableIfNotGen"
      ]
    },
    {
      "id": "physioPayableOre",
      "op": "logic.if",
      "args": [
        "$n.isGenerallyExempt",
        "$n.zero",
        "$n.physioGrossOre"
      ]
    },
    {
      "id": "travelPayableOre",
      "op": "logic.if",
      "args": [
        "$n.isGenerallyExempt",
        "$n.zero",
        "$n.travelGrossOre"
      ]
    },
    {
      "id": "blaaPayableOre",
      "op": "logic.if",
      "args": [
        "$n.isGenerallyExempt",
        "$n.zero",
        "$n.blaaPayableIfNotGen"
      ]
    },
    {
      "id": "newPaySum1",
      "op": "math.add",
      "args": [
        "$n.gpPayableOre",
        "$n.hospitalSomaticPayableOre"
      ]
    },
    {
      "id": "newPaySum2",
      "op": "math.add",
      "args": [
        "$n.mentalHealthPayableOre",
        "$n.physioPayableOre"
      ]
    },
    {
      "id": "newPaySum3",
      "op": "math.add",
      "args": [
        "$n.travelPayableOre",
        "$n.blaaPayableOre"
      ]
    },
    {
      "id": "newPaySum12",
      "op": "math.add",
      "args": [
        "$n.newPaySum1",
        "$n.newPaySum2"
      ]
    },
    {
      "id": "newQualifyingOre",
      "op": "math.add",
      "args": [
        "$n.newPaySum12",
        "$n.newPaySum3"
      ]
    },
    {
      "id": "exemptionSavingsOre",
      "op": "math.sub",
      "args": [
        "$n.allNewServicesGrossOre",
        "$n.newQualifyingOre"
      ]
    },
    {
      "id": "priorPaidOre",
      "op": "math.add",
      "args": [
        "$in.priorYtdPaidNok",
        "$n.zero"
      ]
    },
    {
      "id": "priorOverRaw",
      "op": "math.sub",
      "args": [
        "$n.priorPaidOre",
        "$n.capOre"
      ]
    },
    {
      "id": "priorOverpaymentRefundOre",
      "op": "math.max",
      "args": [
        "$n.priorOverRaw",
        "$n.zero"
      ]
    },
    {
      "id": "totalBeforeCapNotHold",
      "op": "math.add",
      "args": [
        "$n.priorPaidOre",
        "$n.newQualifyingOre"
      ]
    },
    {
      "id": "priorBasisIfHold",
      "op": "math.max",
      "args": [
        "$n.priorPaidOre",
        "$n.capOre"
      ]
    },
    {
      "id": "totalQualifyingBeforeCapOre",
      "op": "logic.if",
      "args": [
        "$n.alreadyHoldsFrikortBool",
        "$n.priorBasisIfHold",
        "$n.totalBeforeCapNotHold"
      ]
    },
    {
      "id": "reachedNotHold",
      "op": "logic.gte",
      "args": [
        "$n.totalBeforeCapNotHold",
        "$n.capOre"
      ]
    },
    {
      "id": "frikortReached",
      "op": "logic.or",
      "args": [
        "$n.alreadyHoldsFrikortBool",
        "$n.reachedNotHold"
      ]
    },
    {
      "id": "remRaw",
      "op": "math.sub",
      "args": [
        "$n.capOre",
        "$n.totalQualifyingBeforeCapOre"
      ]
    },
    {
      "id": "remainingToFrikortOre",
      "op": "math.max",
      "args": [
        "$n.remRaw",
        "$n.zero"
      ]
    },
    {
      "id": "effQualNotHold",
      "op": "math.min",
      "args": [
        "$n.totalBeforeCapNotHold",
        "$n.capOre"
      ]
    },
    {
      "id": "effectiveQualifyingOutOfPocketOre",
      "op": "logic.if",
      "args": [
        "$n.alreadyHoldsFrikortBool",
        "$n.capOre",
        "$n.effQualNotHold"
      ]
    },
    {
      "id": "excessNotHoldRaw",
      "op": "math.sub",
      "args": [
        "$n.totalBeforeCapNotHold",
        "$n.capOre"
      ]
    },
    {
      "id": "excessNotHoldOre",
      "op": "math.max",
      "args": [
        "$n.excessNotHoldRaw",
        "$n.zero"
      ]
    },
    {
      "id": "plannedWaivedNotHold",
      "op": "math.sub",
      "args": [
        "$n.excessNotHoldOre",
        "$n.priorOverpaymentRefundOre"
      ]
    },
    {
      "id": "refundNotHold",
      "op": "logic.if",
      "args": [
        "$n.isPaidMode",
        "$n.excessNotHoldOre",
        "$n.priorOverpaymentRefundOre"
      ]
    },
    {
      "id": "waivedNotHold",
      "op": "logic.if",
      "args": [
        "$n.isPaidMode",
        "$n.zero",
        "$n.plannedWaivedNotHold"
      ]
    },
    {
      "id": "automaticCashRefundOre",
      "op": "logic.if",
      "args": [
        "$n.alreadyHoldsFrikortBool",
        "$n.priorOverpaymentRefundOre",
        "$n.refundNotHold"
      ]
    },
    {
      "id": "waivedAfterCapOre",
      "op": "logic.if",
      "args": [
        "$n.alreadyHoldsFrikortBool",
        "$n.newQualifyingOre",
        "$n.waivedNotHold"
      ]
    },
    {
      "id": "capRoomBeforeNewRaw",
      "op": "math.sub",
      "args": [
        "$n.capOre",
        "$n.priorPaidOre"
      ]
    },
    {
      "id": "capRoomBeforeNew",
      "op": "math.max",
      "args": [
        "$n.capRoomBeforeNewRaw",
        "$n.zero"
      ]
    },
    {
      "id": "newOutOfPocketPlanned",
      "op": "math.min",
      "args": [
        "$n.newQualifyingOre",
        "$n.capRoomBeforeNew"
      ]
    },
    {
      "id": "newOutOfPocketNotHold",
      "op": "logic.if",
      "args": [
        "$n.isPaidMode",
        "$n.newQualifyingOre",
        "$n.newOutOfPocketPlanned"
      ]
    },
    {
      "id": "newPaidOutOfPocketOre",
      "op": "logic.if",
      "args": [
        "$n.alreadyHoldsFrikortBool",
        "$n.zero",
        "$n.newOutOfPocketNotHold"
      ]
    },
    {
      "id": "nqSum1",
      "op": "math.add",
      "args": [
        "$in.materiellNok",
        "$in.whitePrescriptionNok"
      ]
    },
    {
      "id": "nqSum2",
      "op": "math.add",
      "args": [
        "$in.noShowFeeNok",
        "$in.routineDentalNok"
      ]
    },
    {
      "id": "nqSum3",
      "op": "math.add",
      "args": [
        "$in.freeChoiceTravelNok",
        "$in.otherNonQualifyingNok"
      ]
    },
    {
      "id": "nqSum12",
      "op": "math.add",
      "args": [
        "$n.nqSum1",
        "$n.nqSum2"
      ]
    },
    {
      "id": "nonQualifyingTotalOre",
      "op": "math.add",
      "args": [
        "$n.nqSum12",
        "$n.nqSum3"
      ]
    },
    {
      "id": "grandTotalOutOfPocketOre",
      "op": "math.add",
      "args": [
        "$n.effectiveQualifyingOutOfPocketOre",
        "$n.nonQualifyingTotalOre"
      ]
    },
    {
      "id": "progressRawTenths",
      "op": "math.mulDivRound",
      "args": [
        "$n.effectiveQualifyingOutOfPocketOre",
        "1000",
        "$n.capOre"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "thousand",
      "op": "const",
      "value": {
        "int": "1000"
      }
    },
    {
      "id": "progressPctTenths",
      "op": "math.min",
      "args": [
        "$n.progressRawTenths",
        "$n.thousand"
      ]
    }
  ],
  "outputs": [
    {
      "id": "capOre",
      "ref": "$n.capOreGuarded",
      "type": "money",
      "role": "secondary"
    },
    {
      "id": "turningAgeIn2026",
      "ref": "$n.turningAgeIn2026",
      "type": "integer",
      "role": "secondary"
    },
    {
      "id": "isGenerallyExempt",
      "ref": "$n.isGenerallyExempt",
      "type": "boolean",
      "role": "secondary"
    },
    {
      "id": "isMentalHealthYouthExempt",
      "ref": "$n.isMentalHealthYouthExempt",
      "type": "boolean",
      "role": "secondary"
    },
    {
      "id": "gpPayableOre",
      "ref": "$n.gpPayableOre",
      "type": "money",
      "role": "secondary"
    },
    {
      "id": "hospitalSomaticPayableOre",
      "ref": "$n.hospitalSomaticPayableOre",
      "type": "money",
      "role": "secondary"
    },
    {
      "id": "mentalHealthPayableOre",
      "ref": "$n.mentalHealthPayableOre",
      "type": "money",
      "role": "secondary"
    },
    {
      "id": "physioPayableOre",
      "ref": "$n.physioPayableOre",
      "type": "money",
      "role": "secondary"
    },
    {
      "id": "travelPayableOre",
      "ref": "$n.travelPayableOre",
      "type": "money",
      "role": "secondary"
    },
    {
      "id": "blaaPayableOre",
      "ref": "$n.blaaPayableOre",
      "type": "money",
      "role": "secondary"
    },
    {
      "id": "allNewServicesGrossOre",
      "ref": "$n.allNewServicesGrossOre",
      "type": "money",
      "role": "secondary"
    },
    {
      "id": "newQualifyingOre",
      "ref": "$n.newQualifyingOre",
      "type": "money",
      "role": "secondary"
    },
    {
      "id": "exemptionSavingsOre",
      "ref": "$n.exemptionSavingsOre",
      "type": "money",
      "role": "secondary"
    },
    {
      "id": "totalQualifyingBeforeCapOre",
      "ref": "$n.totalQualifyingBeforeCapOre",
      "type": "money",
      "role": "secondary"
    },
    {
      "id": "frikortReached",
      "ref": "$n.frikortReached",
      "type": "boolean",
      "role": "secondary"
    },
    {
      "id": "remainingToFrikortOre",
      "ref": "$n.remainingToFrikortOre",
      "type": "money",
      "role": "primary"
    },
    {
      "id": "effectiveQualifyingOutOfPocketOre",
      "ref": "$n.effectiveQualifyingOutOfPocketOre",
      "type": "money",
      "role": "secondary"
    },
    {
      "id": "automaticCashRefundOre",
      "ref": "$n.automaticCashRefundOre",
      "type": "money",
      "role": "secondary"
    },
    {
      "id": "waivedAfterCapOre",
      "ref": "$n.waivedAfterCapOre",
      "type": "money",
      "role": "secondary"
    },
    {
      "id": "newPaidOutOfPocketOre",
      "ref": "$n.newPaidOutOfPocketOre",
      "type": "money",
      "role": "secondary"
    },
    {
      "id": "nonQualifyingTotalOre",
      "ref": "$n.nonQualifyingTotalOre",
      "type": "money",
      "role": "secondary"
    },
    {
      "id": "grandTotalOutOfPocketOre",
      "ref": "$n.grandTotalOutOfPocketOre",
      "type": "money",
      "role": "secondary"
    },
    {
      "id": "progressPctTenths",
      "ref": "$n.progressPctTenths",
      "type": "integer",
      "role": "secondary"
    }
  ],
  "layout": {
    "blocks": [
      {
        "type": "header"
      },
      {
        "type": "quickInputs"
      },
      {
        "type": "kpi",
        "refs": [
          "remainingToFrikortOre",
          "effectiveQualifyingOutOfPocketOre",
          "automaticCashRefundOre",
          "nonQualifyingTotalOre"
        ]
      },
      {
        "type": "compare"
      },
      {
        "type": "breakdown"
      },
      {
        "type": "actions"
      },
      {
        "type": "sources"
      }
    ],
    "mobileTabs": [
      "result",
      "input",
      "detail"
    ]
  },
  "oracles": {
    "manifest": "tools/oracles/index.json",
    "required": [
      "no-01-routine-adult-below-cap",
      "no-02-exceeds-cap-paid-refund",
      "no-03-exceeds-cap-planned-waived",
      "no-04-blaa-exact-ore-333-666-1250",
      "no-05-blaa-same-tx-500-900-cap-400",
      "no-06-blaa-separate-tx-500-900-700",
      "no-07-cap-boundary-3277",
      "no-08-cap-boundary-3278-exact",
      "no-09-cap-boundary-3279-refund-1",
      "no-10-already-holds-frikort-443-waived",
      "no-11-already-holds-frikort-prior-overpay",
      "no-12-travel-approved-90-free-choice-400",
      "no-13-non-qualifying-separation-full",
      "no-14-youth-17-pre-aug1-gp-179",
      "no-15-youth-17-post-aug1-gp-0",
      "no-16-youth-17-pre-aug1-mental-health-exempt",
      "no-17-young-adult-born-2000-mh-exempt",
      "no-18-adult-born-1999-mh-payable",
      "no-19-minstepensjonist-blaa-exempt-cap",
      "no-20-yrkesskade-full-exempt",
      "no-21-child-under-16-pre-aug1-exempt",
      "no-22-physio-manual-extra-time-gp-xray",
      "no-23-small-refund-51-no-min-threshold",
      "no-24-gp-evening-and-spec-evening",
      "no-25-blaa-666-67-exact-cap-boundary",
      "no-26-blaa-zero-dispensing",
      "no-27-planned-with-prior-overpay-split",
      "no-28-all-zeros-clean-start",
      "no-29-hospital-somatic-and-imaging-combo",
      "no-30-already-holds-frikort-zero-prior-default-cap"
    ]
  },
  "acceptance": {
    "capabilities": [
      "amount",
      "boundary",
      "field"
    ],
    "print": true,
    "offline": true
  }
});
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = descriptor;
  } else {
    root.CalculatorDescriptor = descriptor;
  }
})(typeof globalThis !== 'undefined' ? globalThis : (typeof self !== 'undefined' ? self : this));
