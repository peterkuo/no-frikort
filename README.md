# Norway Frikort & Healthcare Co-Payment Cap Calculator (2026)

100% client-side, offline-ready calculator for Norway's **Frikort for helsetjenester** (*Egenandelstak*, Folketrygdloven § 5-3 & `FOR-2020-12-18-2990`) for calendar year **2026**.

## 2026 Statutory Highlights
- **Annual Cap (*Egenandelstak*)**: **NOK 3,278.00** (unchanged from 2025).
- ***Blå resept* 2026 Reform (eff. 1 Jan 2026)**: **60%** of statutory reimbursable base (*trinnpris*), capped at **NOK 400.00 per dispensing transaction (*utlevering*)**, computed per individual transaction in exact `BigInt` integer øre.
- **Under-18 Expansion (eff. 1 Aug 2026)**: General exemption expanded from `< 16` to `< 18` years (non-retroactive).
- **Mental Health / TSB Youth Exemption**: Exempt up to and including the calendar year turning 26 (`birthYear >= 2000` in 2026).
- ***Minstepensjonist*** (*blå resept* exempt) & **Approved *Yrkesskade* (§ 5-25)** exemptions.
- **Paid Cash Refund vs Post-Cap Waiver**: Separates actual paid overpayments above NOK 3,278 (100% automatically refunded with no NOK 200 minimum threshold since 2022) from post-card / planned waived co-payments.
- **Non-Qualifying Out-of-Pocket Separation**: Tracks *materiell*, white prescriptions, no-show fees, routine dental, and free-choice cross-region travel separately so they never inflate Frikort progress.

## License
MIT License — see [LICENSE](LICENSE).
