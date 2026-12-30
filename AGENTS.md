# AGENTS.md — `no-frikort`

- **專案定位**：挪威 2026 醫療自付額上限（*Frikort for helsetjenester / Egenandelstak*）精確試算工具（`M20` 模型、`calculator-kit` v1.1.0、100% 離線單檔）。
- **語言**：雙語 `nb`（挪威語書面挪威語 Bokmål，預設）＋ `en`（英文）。
- **唯一法規真相來源**：[docs/LAW-SPEC.md](docs/LAW-SPEC.md)（`R0-VERIFIED`）。任何費率或規則變動必須先更新 `LAW-SPEC.md` 並通過 `check-law-spec.mjs --require-r0-verified`。
- **嚴禁浮點數**：所有金額計算一律使用 `BigInt` 整數 øre（`1 NOK = 100 øre`），`tools/calculator-kit/descriptor.json`（編譯為 `calc-descriptor.js`）與 `calc.js` 維持雙層一致驗證。
- **驗證指令**：
  - `node C:\projects\webApp\webapp-kit\tools\check-law-spec.mjs no-frikort --require-r0-verified`
  - `node C:\projects\webApp\webapp-kit\tools\verify-calc-app.mjs no-frikort --smoke --require-law-spec`
  - `node C:\projects\webApp\webapp-kit\tools\stability-lint.mjs . --strict`
  - `node C:\projects\webApp\webapp-kit\tools\test-profile.mjs . --require-confirmed`
