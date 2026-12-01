# State test data

The shared HO3, HO4, and HO6 tests select their data with the `STATE` environment variable. Supported state codes are `NJ`, `CO`, `AZ`, `CT`, `FL`, `GA`, `IL`, `PA`, `TX`, and `VA`. If `STATE` is omitted, the tests use `NJ`.

NJ is the source dataset. The other state entries in `stateTestData.ts` are cloned NJ placeholders, not verified state-specific data. Replace their property addresses and Turborator location values before using them for real quotes.

PowerShell example:

```powershell
$env:STATE = 'CO'
npx playwright test tests/NJ/NJ_HO3.spec.ts
```

Run a different HO test by substituting `NJ_HO4.spec.ts` or `NJ_HO6.spec.ts`. Run all three for the selected state with:

```powershell
$env:STATE = 'CO'
npx playwright test
```
