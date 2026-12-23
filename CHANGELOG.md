# Changelog

## 23 December 2026: improvements from [SRS.md](SRS.md)

"Local test" means a browser run against the real Express app with a throwaway in-memory copy of the data.
No live entry was added, edited or deleted during this work.

| SRS item | Change | Status | Commit | How it was checked |
|---|---|---|---|---|
| KH-2 retry duplicates | The form makes one id per entry and reuses it on retry | Done | 0deb180 | API test: same id twice stores one entry |
| PRV-2 logs | Server errors log the code and message, not row data | Done | 0deb180 | Code review |
| KH-3 permanent delete | Confirmation kept (lab requirement), Undo added | Partly: no 30-day restore (needs a database change) | 696e3dd | Local test |
| KH-4 lost draft | Editing opens its own dialog; a half-typed entry is kept | Done | 696e3dd | Local test |
| KH-5 faint focus and borders | SRS colours for focus ring and input borders | Done | 72202b7 | Visual check, no automated contrast scan |
| KH-6 phone layout | Add button opens a sheet; first entry is on the first screen | Done | 696e3dd | Local test at 320 and 375 px |
| KH-7 all-time totals | Month view with previous, next and All time; balance stays all-time | Partly: calendar months, no allowance cycle | 696e3dd | Local test, unit test |
| KH-9, TXN-5 filters | Title, category, type, date range and amount range, removable chips, kept on refresh | Partly: no account, tag or status yet | 696e3dd | Local test, unit test |
| KH-10, UX-6 confirmation | "Saved" and "Changes saved" messages with Undo | Done | 696e3dd | Local test |
| KH-11 lost focus | Focus returns to the button that opened a dialog | Done | 696e3dd | Local test |
| KH-12 everything at once | 100 entries drawn at a time | Partly: the API still returns all entries | 696e3dd | Local test with 20,000 entries: search 157 ms |
| KH-13 install | Web app manifest, icons and an Add expense shortcut | Partly: no offline mode | 72202b7 | Manifest served live; not installed on a phone |
| UX-8 themes | Light, dark and system | Done | 72202b7 | Visual check |
| UX-2 keyboard add | N focuses the form (desktop) | Done | 696e3dd | Local test |
| TXN-13 sums | Amount accepts 1,250, Rs 1,250 and 450+120 | Done | 696e3dd | Unit test |
| DAT-1, SEC-6 export | CSV and JSON of all entries; formula cells are neutralised | Partly: entries only | 696e3dd | Unit test, local test |
| Screen details | Amount first, category chips, past title suggestions, daily totals, loading blocks, offline notice | Done | 696e3dd | Local test |
| Wording | Type filter label no longer cut off | Done | bef9ab6 | Visual check |

## Not done

- **KH-1, AUTH, SEC-1: there is still no sign-in. Anyone with the link can read and change the data.**
- KH-8: separate income categories would break the lab's four categories (Food, Travel, Bills, Other).
- Optional title: the lab marks title validation, so the title stays required.
- KH-14 and releases 1C, 1D, 1.5, 2 and 3: bills, budgets, safe to spend, accounts, import, udhaar, reports.

## 23 December 2026: renamed

The app is now **Mera Wallet** (name, icon, API message, export file names). The web addresses are unchanged. SRS.md keeps the name it was written with.
