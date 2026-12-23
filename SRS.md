# Personal money manager: software requirements specification

Dec 23, 2026 · @Moshin

## Scope

The app answers one question first: how much can I safely spend before my next income? Everything else supports that number.

**Users**

- Release 1: one student or young earner in Pakistan, living on a monthly allowance plus occasional freelance income, using cash, bank and wallet accounts.
- Release 2: a household that shares some budgets and bills.
- Release 3: the public, with sign-up, plans and support.

**In scope:** accounts, transactions, statement import, budgets, bills, subscriptions, money lent and borrowed, savings goals, reports, alerts, export.

**Out of scope:** moving money, giving investment advice, tax filing, credit scoring, selling financial products, and storing bank passwords.

**Assumptions**

- Khaata, the existing webapp, is kept and improved. Its live site was reviewed on 23 December 2026. The API source code and database were not, so the audit in Release 1A must confirm them.
- The app is a responsive website that can be installed on a phone.
- Default currency is PKR. Other currencies are supported per account.

**Priority labels:** Must = Release 1 cannot ship without it. Should = Release 1 if time allows. Later = Release 2 or 3.

## Khaata today

Khaata is a clear, well-made single-page ledger, but anyone can read its data without signing in. Fix that before entering real finances or adding features.

This review covers the [live app](https://khaata-ledger.vercel.app/) on 23 December 2026, at desktop width and at 375 by 812 px. Nothing was added, edited or deleted.

### Keep these

- The name, the green and marigold banknote style, and the large balance figure.
- Entries grouped by day, with a plus or minus sign as well as colour.
- Form checks beside each field, with the cursor moved to the first mistake.
- The delete question that names the entry and its amount, with Keep it selected first.
- The loading, empty and error states, and Try again.
- Totals added in whole paisa, and dates stored as plain calendar dates.

### Problems found

| ID | Problem | Evidence | Required change | Release |
| --- | --- | --- | --- | --- |
| KH-1 | The ledger is public | The API returned all 9 entries with no sign-in. The app also sends no sign-in with add, edit or delete requests | Sign-in and owner checks on every request (AUTH-1, SEC-1) | 1A |
| KH-2 | A retry can create a duplicate | Add gives up after 15 seconds. If the server had already saved, trying again sends a new entry | One unique key per entry, reused on retry | 1A |
| KH-3 | Deleting is permanent | The dialog says the entry is removed for good | Undo, and restore for 30 days (TXN-2) | 1A |
| KH-4 | Starting an edit discards a half-typed new entry | The form is rebuilt when Edit is pressed | Keep the draft, or edit in a separate dialog | 1A |
| KH-5 | Keyboard focus and input borders are too faint | Focus ring 1.86:1 on white and 1.58:1 on the page. Input border 2.26:1. The target is 3:1 | Darker ring and border | 1A |
| KH-6 | On a phone the form hides the history | The first entry starts 1,206 px down an 812 px screen | Add button that opens a sheet, with entries on the first screen | 1B |
| KH-7 | Totals cover all time | The balance, income, expense and percentage have no period | Month or allowance cycle, with previous and next (REP-2) | 1B |
| KH-8 | Four fixed categories serve both income and expenses | Monthly allowance and freelance work are both filed under Other | Separate, editable income and expense categories (TXN-6) | 1B |
| KH-9 | Search covers titles only | There is no filter for type, date or amount | Full filters (TXN-5) | 1B |
| KH-10 | Saving gives no confirmation | The fields clear and the list changes, with no message | Saved, with Undo | 1B |
| KH-11 | After Cancel, keyboard focus is lost | Focus returned to the page body | Return focus to the Edit button that was used | 1A |
| KH-12 | Every entry is requested and shown at once | The list request has no page or date range | Load by period, then in pages | 1B |
| KH-13 | It cannot be installed and has no offline mode | No web app manifest was found | Install support first, offline adding later (UX-1, TXN-10) | 1D |
| KH-14 | It records the past but cannot plan | No bills, budgets, accounts or goals | Bills, budgets and safe to spend | 1C |

### Where the requirements stand

| Status | Requirements |
| --- | --- |
| Met on the screens tested | UX-4 |
| Partly met | TXN-2 (single edit and delete), TXN-5 (title and category), REP-2 (all-time totals), UX-1 (responsive), UX-3, UX-5, UX-12, REL-2 (keeps typed values) |
| Not visible in the app | All other ONB, ACC, TXN, IMP, BUD, BIL, DEBT, GOAL, REP, ALR and DAT items |
| Needs the API code | SEC-6, SEC-7, PRV-1, PRV-2, REL-1, REL-3 |

## Flaws in existing products and the answer to each

Broken bank sync is the largest complaint in the category, followed by price and wrong categories. The percentages come from [Unstar’s April 2026 analysis](https://unstar.app/blog/ynab-vs-rocket-money-vs-monarch-budgeting-apps-ranked-2026) of 1 to 3 star reviews of five apps: YNAB, Rocket Money, Monarch, Copilot and Empower. Unstar does not publish its sample size, so treat them as a ranking, not as precise measurements.

| Flaw | Evidence | Answer here |
| --- | --- | --- |
| Bank sync fails, sometimes silently | 34% of complaints | Works fully without sync (ONB-1). Every account shows its last update (ACC-4) |
| Duplicates after re-linking or importing | Quoted in the same reviews | Duplicate check and review before saving (IMP-2), undo a whole import (IMP-3) |
| Price and surprise renewals | 22% of complaints | Price before sign-up, notice before renewal (BIZ-1) |
| Wrong categories that ignore corrections | 17% of complaints | Visible rules learned from corrections (TXN-7) |
| Setup is too long, too many features | 12% of complaints | First useful number in under 3 minutes (ONB-1), two budget modes (BUD-6) |
| Banks not supported | 8% of complaints | Import from any bank by file or pasted text (IMP-1, IMP-4) |
| Cash is treated as money that vanished | [UC Irvine study](https://escholarship.org/uc/item/51m3h0kd) of 27 app users | Cash is a full account (ACC-1), withdrawals are transfers (ACC-2) |
| Built for a fixed monthly salary | Same study | Pay-cycle budgets and irregular income (BUD-2, BUD-3) |
| Red warnings and nagging cause stress | Same study | Neutral wording, alerts chosen by the user (ALR-1, ALR-3) |
| Ads and card offers contradict the goal | Same study | No ads or product referrals (BIZ-3) |
| Warning arrives after overspending | Only 8 of 45 apps warn before a limit, per a [Lancaster University review](https://eprints.lancs.ac.uk/222780/) | Early alerts at a level the user sets (ALR-1) |
| Data is hard to take out | 24 of 45 apps offer export, 14 of them behind payment (same review) | Full export, always free (DAT-1) |
| Few apps work in a browser | 3 of 45 apps had a web version (same review) | Web first, installable on phones (UX-1) |
| Transfers and refunds distort totals | Design judgement, common in ledger apps | Transfers and refunds are their own types (ACC-2, TXN-4) |

### Products compared

Nineteen products were compared. Weak spots come from reviews and published comparisons, so they describe what users report, not what was tested here.

| Product | Worth copying | Loophole or weak spot | Khaata’s counter |
| --- | --- | --- | --- |
| [YNAB](https://unstar.app/blog/ynab-rocket-money-monarch-everydollar-copilot-budget-apps-ranked-2026) | Plans money before it is spent | Hard to learn, no free plan, $109 a year | One number first, detailed budgeting optional (BUD-1, BUD-6) |
| [Monarch](https://unstar.app/blog/ynab-rocket-money-monarch-everydollar-copilot-budget-apps-ranked-2026) | Household view, broad overview | Connections break, phone app lacks some web features | Works without sync (ONB-1), same features on every screen size (UX-13) |
| [Copilot](https://unstar.app/blog/ynab-vs-rocket-money-vs-monarch-budgeting-apps-ranked-2026) | Polished design, sync status per account | Confident but wrong categories, Apple-first | Suggestions can be seen, changed and undone (TXN-7, AI-1) |
| [Rocket Money](https://unstar.app/blog/ynab-rocket-money-monarch-everydollar-copilot-budget-apps-ranked-2026) | Finds subscriptions | Takes 30 to 60% of negotiated savings, misses some charges | Free cancellation reminders, nothing added unconfirmed (BIL-5, BIL-8) |
| [EveryDollar](https://unstar.app/blog/ynab-rocket-money-monarch-everydollar-copilot-budget-apps-ranked-2026) | Simple zero-based budget | Bank import is paid only, brand content intrudes | File import is free, no promotions (IMP-1, BIZ-3) |
| [PocketGuard](https://www.thepennyhoarder.com/budgeting/pocketguard-review/) | One daily spending number | Number starts from expected income. Free plan allows two budgets | Uses money already held and shows the sum (BUD-3, REP-5) |
| [Goodbudget](https://www.experian.com/blogs/ask-experian/goodbudget-budgeting-app-review/) | Budgets that match pay dates | Free plan: 20 envelopes, one account, one year of history | No limits on entries or history (BIZ-4) |
| [Empower](https://unstar.app/blog/ynab-vs-rocket-money-vs-monarch-budgeting-apps-ranked-2026) | Net worth in one view | Repeated sales calls after sign-up | No phone number asked for, no sales contact (BIZ-3) |
| [Wallet](https://www.finder.com/uk/budgeting/wallet-budgetbakers-review) | CSV, Excel and OFX import | Features differ between phone and web, sync problems | One web app everywhere (UX-13) |
| [Spendee](https://uk.trustpilot.com/review/spendee.com) | Simple tracking | Users report losing years of data and slow support | Tested backups, restore and export (REL-1, DAT-1, DAT-2) |
| [Money Manager](https://apps.apple.com/app/560481810) | Calendar view, sub-categories | Moving data between devices by file can lose entries | One live copy on all devices, calendar view (REP-6) |
| [Monefy](https://apps.apple.com/sg/app/id1212024409) | Very fast entry, built-in calculator | Data could not move from Android to iPhone, no trip tags | Calculator in the amount box, tags (TXN-13, TXN-9) |
| [Splitwise](https://getfinny.app/blog/best-splitwise-alternatives-2026) | Shared costs and running balances | Reported limit of 3 to 5 free expenses a day, ads | No daily limit, no ads (DEBT-4, BIZ-4) |
| [Actual Budget](https://beancount.io/blog/2026/07/26/firefly-iii-vs-actual-budget-self-hosted-open-source-budgeting-guide) | Works offline, optional end-to-end encryption | The user has to host it | Hosted, with full export (DAT-1) |
| [Firefly III](https://beancount.io/blog/2026/07/26/firefly-iii-vs-actual-budget-self-hosted-open-source-budgeting-guide) | Strong rules, reports and an API | Steep learning curve, accounting terms | Plain words and visible rules (UX-12, TXN-7) |
| [Batwa](https://play.google.com/store/apps/details?id=com.batwa.app) | Reads Pakistani bank SMS and PDFs on the phone | Android app. One reviewer was confused by a balance warning | Runs in any browser, explains every gap (IMP-4, IMP-7, ACC-3) |
| [Hisaab Saaf](https://hisaabsaaf.com/) | Committees, udhaar and bills together | Rs 499 a month after 30 days | Udhaar, bills and safe to spend stay free (BIZ-4) |
| [Kepto](https://www.kepto.co/) | Statements from 13 banks and wallets, Zakat calculator | Free plan: one account, 3 months of history, no CSV export | Full history and export stay free (DAT-1, BIZ-4) |
| [DigiKhata](https://play.google.com/store/apps/details?id=com.androidapp.digikhata&hl=en&gl=US) | Customer ledgers, free payment reminders, PDF reports | Built for shops. Users report backup failures | Personal udhaar with reminders and PDF (DEBT-5, REP-7) |

### Feature coverage

Every common feature found in these products is listed here, with where it lands in Khaata.

| Feature | Khaata now | Requirement | Release |
| --- | --- | --- | --- |
| Income and expense entries | Yes | TXN-1 | Improve in 1B |
| Search and filters | Partly | TXN-5 | 1B |
| Custom categories | No | TXN-6 | 1B |
| Bills, reminders and calendar | No | BIL-1 to BIL-4 | 1C |
| Budgets, carry forward, yearly costs | No | BUD-2 to BUD-7, BUD-10 | 1C (BUD-6 in 1.5) |
| Safe to spend | No | BUD-1 | 1C |
| Savings goals | No | GOAL-1, GOAL-2 | 1C |
| Repeating entries | No | TXN-11 | 1C |
| Cash, bank and wallet accounts | No | ACC-1 to ACC-5 | 1D |
| Splits and refunds | No | TXN-3, TXN-4 | 1D |
| CSV and Excel import | No | IMP-1 to IMP-3 | 1D |
| Udhaar | No | DEBT-1 | 1D |
| Category and cash flow reports | No | REP-1, REP-2 | 1D |
| Export and restore | No | DAT-1, DAT-2 | Basic in 1A, full in 1D |
| SMS paste and PDF statements | No | IMP-4, IMP-5 | 1.5 |
| Subscriptions | No | BIL-5, BIL-6 | 1.5 |
| Committees, loans, shared costs | No | DEBT-2 to DEBT-5 | 1.5 |
| Receipts, tags, rules | No | TXN-7 to TXN-9 | 1.5 |
| Net worth and forecast | No | REP-3, BUD-8 | 1.5 |
| App lock, dark theme, Urdu | No | SEC-8, UX-8, UX-9 | 1.5 (dark theme in 1B) |
| Shared household | No | HH-1, HH-2 | 2 |
| Assistant | No | AI-1, AI-2 | 3 |
| Zakat worksheet, investments by value | No | GOAL-3, ACC-6 | 3 |
| Automatic bank connection | No | IMP-8 | After State Bank rules are final |

Left out on purpose: credit scores, bill negotiation, investment advice, tax filing, inventory and payroll. They pull Khaata away from personal money or create legal duties.

**Where Khaata can win:** Local apps already read SMS messages and statements. The opening is a calm web app that joins cash, bills, udhaar and planning in one number the user can check.

### Bank connections in Pakistan

Automatic bank sync is not a Release 1 feature. The State Bank’s [draft Open Banking Regulations 2026](https://www.sbp.org.pk/assets/document/Open_Banking_Regulations_for_Public_Consulatation_Draft.pdf) would require banks to share data with authorised providers. Providers would need State Bank authorisation and could not collect a customer’s bank login. [Consultation closed on 30 November 2026](https://www.investify.pk/news/100000159811/sbp-proposes-open-banking-rules-requiring-customer-authorised-data-sharing), and the final rules were not found.

## Functional requirements

### Onboarding

| ID | Requirement | Priority | Done when |
| --- | --- | --- | --- |
| ONB-1 | Ask only for account balances, next income date and known bills, then show safe to spend | Must | A new user sees the number in under 3 minutes with no bank link |
| ONB-2 | Let every question be skipped and offer sample data | Must | Sample data is removed completely in one action |
| ONB-3 | Import history from another app or a spreadsheet | Should | A CSV with date, amount and description loads through IMP-1 |

### Accounts

| ID | Requirement | Priority | Done when |
| --- | --- | --- | --- |
| ACC-1 | Support cash, bank, mobile wallet, credit card and savings accounts, each with a currency and opening balance | Must | One account of each type can be created, edited and archived |
| ACC-2 | Treat movement between own accounts as a transfer | Must | Withdrawing Rs 10,000 lowers bank, raises cash and leaves spending unchanged |
| ACC-3 | Reconcile: enter the real balance, see the gap, then find it or record an adjustment | Must | The adjustment is labelled and can be undone |
| ACC-4 | Show when each account was last updated and how | Must | An account untouched for 7 days is marked as possibly out of date |
| ACC-5 | Leave chosen accounts out of safe to spend | Must | Turning this off for savings changes the number at once |
| ACC-6 | Track property, gold and investments by value entered by hand | Later | They appear in net worth only |

### Transactions

| ID | Requirement | Priority | Done when |
| --- | --- | --- | --- |
| TXN-1 | Quick add from any screen, with account and date filled in | Must | A cash expense is saved in under 10 seconds |
| TXN-2 | Edit, delete, change in bulk and undo | Must | Deleted items can be restored for 30 days |
| TXN-3 | Split one payment across categories | Must | Parts must add up to the total before saving |
| TXN-4 | Link a refund to its purchase | Must | A refund lowers category spending and is not income |
| TXN-5 | Search and filter by text, amount range, date, category, account, tag and status | Must | Filters combine and survive a refresh. Search text and amounts stay out of the page address (PRV-2) |
| TXN-6 | Separate income and expense categories, in two levels, that can be added, renamed, merged and hidden | Must | Merging moves all past transactions |
| TXN-7 | Learn from corrections with visible rules | Should | After a correction the app offers a rule and shows which past items it would change |
| TXN-8 | Attach a receipt photo or PDF | Should | The file opens from the transaction and is included in the export |
| TXN-9 | Add notes and tags | Should | A tag such as Eid 2027 totals across categories |
| TXN-10 | Add transactions offline and sync later | Should | An item added offline appears once after reconnecting |
| TXN-11 | Repeat a transaction on a schedule | Must | A repeat can be skipped or changed once without altering the series |
| TXN-12 | Accept typed shorthand such as chai 150 cash | Later | The app shows its reading before saving |

### Import

| ID | Requirement | Priority | Done when |
| --- | --- | --- | --- |
| IMP-1 | Import CSV and Excel with column matching that is remembered per bank | Must | The second import from the same bank needs no matching |
| IMP-2 | Show new, duplicate and unclear rows for review before saving | Must | Importing the same file twice adds nothing |
| IMP-3 | Undo a whole import | Must | Balances return to their earlier values |
| IMP-4 | Paste bank or wallet SMS text and turn it into draft transactions | Should | Several messages can be pasted together, and unread lines are listed |
| IMP-5 | Import PDF statements, including locked ones | Should | The PDF password is used once and never stored |
| IMP-6 | Receive shared text and files from other apps when installed | Should | Works on Android. Paste and upload cover iPhone |
| IMP-7 | Check totals: opening balance plus transactions equals closing balance | Should | Any gap is shown before saving |
| IMP-8 | Connect to banks through an authorised provider | Later | The app never sees a bank password, PIN or one-time code |

### Budgets and planning

| ID | Requirement | Priority | Done when |
| --- | --- | --- | --- |
| BUD-1 | Show safe to spend until the next income, in total and per day | Must | The number matches the formula under Data and money rules |
| BUD-2 | Budget by week, month, pay cycle or custom start date | Must | A cycle starting on the 25th totals correctly across months |
| BUD-3 | Handle irregular income | Must | Expected income is shown separately and never counted as available |
| BUD-4 | Move money between categories, and offer this when one is overspent | Must | A move takes two steps or fewer and is recorded |
| BUD-5 | Carry leftovers forward or reset, per category | Must | The setting changes future periods only |
| BUD-6 | Offer Simple mode (one spending limit) and Detailed mode (every rupee assigned) | Should | Switching modes loses no data |
| BUD-7 | Set aside money each month for yearly costs such as Eid, school fees and insurance | Must | A Rs 60,000 cost due in 6 months reserves Rs 10,000 a month |
| BUD-8 | Forecast balances for 30, 60 and 90 days | Should | The first day below zero is named, with its cause |
| BUD-9 | Test a purchase before making it | Later | The test changes no real data |

### Bills and subscriptions

| ID | Requirement | Priority | Done when |
| --- | --- | --- | --- |
| BIL-1 | Record bills with due date, fixed or estimated amount, account and autopay | Must | Electricity can use an average of recent bills as its estimate |
| BIL-2 | Show bills as a list and a calendar with status: upcoming, due, paid, overdue, skipped | Must | Status changes without a page reload |
| BIL-3 | Mark as paid in one step and match imported payments | Must | Paying creates one transaction, never two |
| BIL-4 | Remind before the due date | Must | Lead time is set per bill |
| BIL-5 | Suggest subscriptions from repeated payments and flag price rises and trial endings | Should | Nothing is added until the user confirms |
| BIL-6 | Show the yearly cost of each subscription and the total | Should | Weekly, monthly and yearly plans convert correctly |
| BIL-7 | Store the consumer or reference number and a copy of the bill | Should | The number can be copied in one tap |

### Lending, debt and committees

| ID | Requirement | Priority | Done when |
| --- | --- | --- | --- |
| DEBT-1 | Track udhaar: money lent and borrowed by person, with part repayments | Must | Lending is not spending, and repayment is not income |
| DEBT-2 | Track loans and instalments with a payoff schedule | Should | Works for interest, fixed profit and interest-free loans |
| DEBT-3 | Track a committee: contribution, members, payout month | Should | Contributions show as money owed to the user until payout |
| DEBT-4 | Split an expense with other people | Should | Only the user’s share counts as spending |

### Goals

| ID | Requirement | Priority | Done when |
| --- | --- | --- | --- |
| GOAL-1 | Set a goal with target, date and amount saved | Must | The monthly amount needed updates after every change |
| GOAL-2 | Reserve goal money inside an account | Must | Reserved money is left out of safe to spend |
| GOAL-3 | Zakat worksheet using assets the user selects and a nisab the user enters | Later | It shows its arithmetic and gives no religious ruling |

### Reports

| ID | Requirement | Priority | Done when |
| --- | --- | --- | --- |
| REP-1 | Compare spending by category across periods | Must | Every figure opens the transactions behind it |
| REP-2 | Show money in, money out and the difference | Must | Transfers are excluded |
| REP-3 | Show net worth over time | Should | Lending, debt and committee balances are included |
| REP-4 | Weekly review: three things worth knowing and one suggested action | Should | It takes under 2 minutes and can be turned off |
| REP-5 | Explain every calculated number | Must | Tapping safe to spend lists each part of the sum |

### Alerts

| ID | Requirement | Priority | Done when |
| --- | --- | --- | --- |
| ALR-1 | Alerts for bills due, budget level reached, large payments and out-of-date accounts, each switchable | Must | The budget level is set by the user, 80% to start |
| ALR-2 | Combine alerts into a daily or weekly summary with quiet hours | Should | No alert is sent during quiet hours |
| ALR-3 | State facts and a next step, without blame | Must | Example: Groceries is Rs 1,200 over. Move money? |

### Data control

| ID | Requirement | Priority | Done when |
| --- | --- | --- | --- |
| DAT-1 | Export everything to CSV and JSON at any time, free | Must | The export includes accounts, rules, budgets and attachments |
| DAT-2 | Restore from an export | Must | Balances match after restoring into an empty account |
| DAT-3 | Delete the account and its data | Must | The user is told when backups expire |
| DAT-4 | Keep a history of changes to transactions and budgets | Should | Old and new values are shown with the time |

### Household, assistant and public launch

| ID | Requirement | Priority | Done when |
| --- | --- | --- | --- |
| HH-1 | Invite people with view, add or manage access | Later | Removing someone ends access at once |
| HH-2 | Mark each account and budget as private or shared | Later | Private items never appear in shared totals |
| AI-1 | Suggest categories and explain spending, off until turned on | Later | Each suggestion can be accepted, changed or undone |
| AI-2 | Answer questions with the transactions and sums used | Later | The assistant never changes data without confirmation |
| BIZ-1 | Show the price before sign-up and email 7 days before renewal | Later | Cancelling takes no more steps than subscribing |
| BIZ-2 | Keep viewing and export after a plan ends | Later | A lapsed user can download everything |
| BIZ-3 | Carry no ads or paid financial product referrals | Later | Stated in the privacy policy |

### Added after the competitor comparison

These close gaps that the first list of requirements missed.

| ID | Requirement | Priority | Done when |
| --- | --- | --- | --- |
| ONB-4 | Explain each feature in one sentence, beside where it is used | Should | No feature needs an outside tutorial |
| TXN-13 | Accept sums in the amount box, such as 450+120 | Should | The result shows before saving |
| TXN-14 | Repeat a past entry with Add again | Should | The new entry uses today’s date and can be edited first |
| BUD-10 | Repeat budgets each period automatically | Must | A new period opens with last period’s limits, which can be changed |
| BIL-8 | Store a cancellation link and remind before a trial or renewal | Should | Khaata never charges for this or cancels on the user’s behalf |
| DEBT-5 | Prepare a polite udhaar reminder to share by WhatsApp or SMS | Should | The user edits and sends it. Khaata sends nothing itself |
| DEBT-6 | Compare paying the smallest debt first with the costliest first | Later | Both show the end date and total cost |
| REP-6 | Show spending on a monthly calendar | Should | Tapping a day opens its entries |
| REP-7 | Save a period or a person’s udhaar history as PDF | Should | Totals match the screen |
| ACC-7 | Fetch exchange rates automatically | Later | The rate, source and date are shown and can be changed |
| DAT-5 | Export automatically on a schedule | Later | A failed export alerts the user |
| SEC-8 | Lock the app after a chosen idle time | Should | Reopening needs a passkey or password |
| UX-13 | Offer the same features on phone and desktop | Must | No task requires switching device |
| UX-14 | Add an Add expense shortcut to the installed app icon | Should | It opens the form directly where the phone supports it |
| BIZ-4 | Never limit entries, history, udhaar, safe to spend or export on the free plan | Later | The limits page lists only optional extras |
| BIZ-5 | Publish a support reply time and meet it | Later | Data-loss reports are answered within one working day |

## Data and money rules

### Safe to spend

Safe to spend is what is left after everything already promised.

| Step | Example (Rs) |
| --- | --- |
| Khaata balance on 23 December | 39,799.50 |
| Minus credit card balance owed | 0 |
| Minus unpaid bills due before the next income (example) | 5,700 |
| Minus money set aside for yearly costs (example) | 6,000 |
| Minus money reserved for goals | 0 |
| **Safe to spend** | **28,099.50** |
| Per day for 9 days, 23 to 31 December, rounded down | 3,122 |

The balance comes from the live app. The bills and yearly costs are examples, and the next allowance is assumed to arrive on 1 January.

- Money lent, committee contributions and expected income never count as available. Money reserved in an account already left out of spending is not subtracted again.
- Bills on a credit card are subtracted once: as a bill until paid, then as card balance.
- Category budgets are limits inside this number. They do not reduce it.
- If the result is negative, show the shortfall and the bills causing it.
- If no income date is set, use the end of the current budget period and say so.

### Rules that keep balances right

1. Store money exactly, as whole paisa or a fixed two-decimal type, with a currency code. Never use a floating-point column. Add totals in whole paisa, as Khaata already does.
2. An account balance equals its opening balance plus its transactions. Any cached balance must be rebuildable.
3. A transfer is one record with two sides, created, edited and deleted together.
4. Split parts always equal the parent amount.
5. Store the transaction date as a calendar date, separate from the time the record was created.
6. For a foreign currency payment, store the original amount, the rate and the converted amount. Later rate changes do not rewrite history.
7. Every save request carries a unique key, so a retry cannot create a second transaction.
8. Closed budget periods stay as they were unless the user edits a past transaction. The app then shows what changed.

### Entities

| Entity | Key fields |
| --- | --- |
| User | name, email, base currency, time zone, language, budget cycle |
| Account | type, currency, opening balance, in spending (yes/no), last updated, archived |
| Transaction | account, type (expense, income, transfer, refund, lending, repayment, adjustment), amount, date, payee, category, status, source, import |
| Split | transaction, category, amount |
| Category | name, parent, hidden |
| Rule | condition, action, order, on/off |
| Import | file or text source, account, counts, status |
| Budget | period, category, amount, carry forward |
| Bill | payee, amount type, schedule, account, autopay, reminder, reference number |
| Bill payment | bill, due date, status, transaction |
| Goal | target, date, account, reserved amount |
| Person and debt | person, direction, amount, repayments, due date |
| Committee | contribution, frequency, members, payout month |
| Attachment | owner record, file type, size |
| Change log | record, old value, new value, time, user |

### Moving from today’s entries

The API returns seven fields per entry: id, title, amount, type, category, date and created\_at. No existing entry may be lost or change value.

1. Back up the entries and record the count and totals. On review day these were 9 entries, Rs 53,500 income and Rs 13,700.50 expense.
2. Create the owner’s user record and attach every existing entry to it. Then make the owner field required.
3. Create one account called Main with a zero opening balance, and attach every entry to it.
4. Turn Food, Travel, Bills and Other into editable expense categories. Create Allowance, Freelance and Other income for income.
5. Leave income entries under Other income until the user confirms a better category.
6. Keep title as the payee or description. Do not split it automatically.
7. Compare the count and totals with step 1. Reverse the change if they differ.

## UX and UI requirements

The interface should feel calm and exact: one main number, plain words and no decoration competing with the figures. Users in the [UC Irvine study](https://escholarship.org/uc/item/51m3h0kd) preferred minimal, uncluttered designs and read visual quality as a sign of trust.

### Screens

| Screen | Question it answers | Change from Khaata today | Release |
| --- | --- | --- | --- |
| Home | Am I okay? | Keep the green balance card. Add the period, bills due and recent entries. Safe to spend becomes its main number in 1C | 1B |
| Entries | Where did it go? | Keep the day groups. Add filters, period and daily totals | 1B |
| Add | What just happened? | Move the form into a sheet on phones. Keep it beside the entries on desktop | 1B |
| Bills | What is due? | New: list first, calendar second, subscriptions tab | 1C |
| Plan | What is my money for? | New: category limits, yearly costs, goals | 1C |
| Settings | How does it behave? | New: categories, security and export, then accounts and alerts | 1A |
| People | Who owes whom? | New: udhaar first, then committees and shared costs | 1D |
| Reports | What is changing? | New: category comparison, money in and out, net worth | 1D |

Add navigation only when there is somewhere to go. Release 1A keeps one page with a Settings link. Release 1B adds Home, Add and Entries. Release 1C adds Bills and Plan, which completes the phone’s bottom bar. People, Reports and Settings sit under More on Home. On desktop, a left sidebar replaces the bar from Release 1C.

### Rules

| ID | Requirement | Priority |
| --- | --- | --- |
| UX-1 | Every task works from 320 px wide to desktop, and the site can be installed on a phone | Must |
| UX-2 | Add is reachable from every screen. On desktop, the N key opens it | Must |
| UX-3 | Amounts align right with equal-width digits, thousands separators and a currency sign | Must |
| UX-4 | Colour never carries meaning alone. Add a sign, icon or word | Must |
| UX-5 | Every screen has designed loading, empty, error, offline and out-of-date states | Must |
| UX-6 | Reversible actions run at once and offer undo. Only permanent actions ask for confirmation | Must |
| UX-7 | One tap hides all amounts for use in public | Should |
| UX-8 | Light and dark themes both meet contrast rules | Should |
| UX-9 | Text is ready for Urdu, including right-to-left layout | Should |
| UX-10 | Lakh and crore grouping (1,25,000) is available as a setting | Should |
| UX-11 | Charts have a text summary and a table view | Must |
| UX-12 | Technical terms are avoided: use Money in, not Inflow | Must |

### Accessibility

Meet [WCAG 2.2](https://www.w3.org/WAI/standards-guidelines/wcag/new-in-22/) level AA. The points most often missed in finance apps:

- Normal text has at least 4.5:1 contrast. Large text, icons and input borders have at least 3:1.
- Controls are at least 24 by 24 px as the standard requires. This app aims for 44 by 44 px on touch screens.
- Everything works by keyboard, and sticky bars never cover the focused item.
- Anything done by dragging, such as moving budget money, also has a button.
- Sign-in allows password managers and pasting, and never relies on a puzzle.
- Form errors name the field and say how to fix it.

## Security, privacy, speed and reliability

Khaata needs sign-in before any other security work, because its ledger is readable by anyone who has the address.

| ID | Requirement | Priority | Done when |
| --- | --- | --- | --- |
| AUTH-1 | Require sign-in for every read and write | Must | Each API request without a valid session is refused with status 401 |
| AUTH-2 | Provide sign-up, sign-in, sign-out and password reset through a maintained sign-in service | Must | Reset links expire and work once |
| AUTH-3 | Keep sign-up closed or invite-only during personal use | Must | A stranger cannot create an account before Release 3 |
| AUTH-4 | Take the owner from the session, never from the request | Must | Sending another user’s ID has no effect |

| ID | Requirement | Priority | Done when |
| --- | --- | --- | --- |
| SEC-1 | Check on the server that every record belongs to the signed-in user | Must | Automated tests try another user’s record on every endpoint and are refused |
| SEC-2 | Offer passkeys or an authenticator app alongside passwords | Should | Either can be added and removed after signing in again |
| SEC-3 | Allow passwords of at least 64 characters, block common ones and never force periodic changes | Must | Matches the [OWASP guidance](https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html) |
| SEC-4 | Keep sessions in secure, HTTP-only cookies and list active devices | Must | Signing out a device ends its session at once |
| SEC-5 | Ask for sign-in again before export, email change or deletion | Must | Applies to all three |
| SEC-6 | Treat imported files, SMS text and receipts as untrusted | Must | Type and size limits apply, and exported cells cannot run as spreadsheet formulas |
| SEC-7 | Limit repeated sign-in, reset and import attempts | Must | Limits apply per account and per network address |
| PRV-1 | Encrypt data in transit and at rest | Must | Includes backups and attachments |
| PRV-2 | Keep amounts, payees and SMS text out of logs, analytics and page addresses | Must | A log search for test amounts finds nothing |
| PRV-3 | Never ask for a bank password, PIN or one-time code | Must | Import warns if pasted text contains a one-time code and drops it |
| PRV-4 | Send data to an AI service only after consent, with the fields listed | Later | Turning it off stops all sending |
| PER-1 | Main content appears within 2.5 seconds on a mid-range Android phone on 4G | Must | Measured on Home and Transactions |
| PER-2 | Search returns within 300 ms with 20,000 transactions | Should | Tested with generated data |
| REL-1 | Back up daily and test a restore every 3 months | Must | The restore date is recorded |
| REL-2 | Never lose typed input after a network failure | Must | The form keeps its values and offers a retry |
| REL-3 | Test money rules automatically | Must | Tests cover transfers, splits, refunds, carry forward, safe to spend and rounding |

**Law in Pakistan:** no general data protection act was in force as of [November 2026](https://www.recordinglaw.com/world-laws/world-data-privacy-laws/pakistan-data-privacy-laws/), though drafts exist. Get legal advice before the public launch, especially on data location and on serving users in other countries. This section is not legal advice.

## Release plan

Each release has an exit test. Do not start the next one until it passes.

| Release | Contents | Exit test |
| --- | --- | --- |
| 1A. Safe | AUTH items, Must items in SEC, PRV and REL, KH-1 to KH-5, KH-11, existing entries moved, basic export | A request without sign-in is refused, and all totals match those before the move |
| 1B. Better ledger | KH-6 to KH-10, KH-12, TXN-1, TXN-2, TXN-5, TXN-6 | On a phone, a cash expense takes under 10 seconds and recent entries show on the first screen |
| 1C. Plan ahead | Must items in ONB, BUD, BIL and GOAL, plus TXN-11, REP-5 and ALR | Safe to spend matches a hand calculation for one full allowance cycle |
| 1D. Complete | All remaining Must items: ACC, IMP, DEBT, REP, DAT, the rest of TXN and UX, plus KH-13 | Every account reconciles to zero difference |
| 1.5. Comfort | Should items, starting with SMS paste, PDF import, committees and rules | At least 90% of imported rows keep their suggested category |
| 2. Household | HH items | Two people share a budget for a month without seeing each other’s private accounts |
| 3. Public | BIZ and AI items, all other Later items, open sign-up, support, legal review | An independent security test finds no high-risk issue |

Until Release 1D adds accounts, all money sits in the Main account and safe to spend uses the overall balance.

Keep a user ID on every record and check ownership from day one (SEC-1). Adding this later is the most expensive change on the road to a public product.

## Build instructions for the AI coding tool

Save this SRS as `SRS.md` in the project, then send the prompts below one at a time. Check each result before sending the next.

### What the code looks like

- **Frontend:** React 19 on Vercel, plain CSS with variables, one page, no routing.
- **API:** a separate Vercel deployment with GET, POST, PUT and DELETE on `/api/expenses`.
- **Page parts by CSS class:** `.summary` (totals), `.voucher` (form), `.ledger` (filters and entries), `.dialog` (delete).

### Working rules

1. Improve Khaata. Do not rebuild it, and ask before adding or replacing a library.
2. Read the code before proposing changes. Do not assume a feature is missing.
3. Do one release at a time, then stop for approval.
4. Back up the database before any schema change. Every migration must be reversible.
5. Test on a separate database. Never add, edit or delete live entries to test something.
6. Add no placeholder buttons, invented figures or empty screens for later features.
7. If a requirement conflicts with the code, explain it and offer two options.

### Visual style

Keep the existing look and variable names. These values fix the contrast problems and add a dark theme.

```css
:root {
  /* existing, unchanged */
  --ink: #132238;
  --muted: #55657a;
  --paper: #e8eeec;
  --sheet: #fff;
  --note: #0e4f49;
  --marigold: #f4b23e;
  --in: #12724f;
  --out: #b02f45;
  --line: #d3ddda;     /* decorative dividers only */

  /* new */
  --control: #75838f;  /* input and chip borders */
  --focus: #0e4f49;    /* focus ring */
}

:root[data-theme="dark"] {
  color-scheme: dark;
  --ink: #e6eeeb;
  --muted: #a2b3ae;
  --paper: #0e1a1a;
  --sheet: #172625;
  --in: #6ed3a3;
  --out: #ff97a6;
  --line: #2a3b39;
  --control: #718580;
  --focus: #6fc7b7;
}

:focus-visible { outline: 3px solid var(--focus); outline-offset: 2px; }
.card-balance :focus-visible { outline-color: var(--marigold); }

@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after { animation: none !important; transition: none !important; }
}
```

- Today `--ink` and `--note` are also used as backgrounds and link colours. Give those uses their own variables before adding the dark theme.
- Use marigold for the balance figure and one main button per screen, never for text or outlines on white.
- Make Edit and Delete 44 px high on touch screens. They are 32 px now.
- Keep the guilloche pattern on the balance card only, away from the figures.

### Screen details

**Home**

- Add a period control with previous and next. The balance stays all-time and is labelled Balance now.
- Replace “26% of your income has been spent” with a dated sentence: “Rs 13,700 of Rs 53,500 spent in December”.
- Show overdue bills and items to review only when there are some, then the five latest entries.

**Add entry**

- Ask for amount, category and title first, then type and date. Start with the cursor on the amount.
- Show categories as chips. Make the title optional, and suggest past titles with their usual category.
- Accept `1,250` and `Rs 1,250`. Only digits and a decimal point work today.
- Refresh the default date when the day changes.
- Show “Saved. Undo” for 6 seconds and announce it to screen readers.
- Create the entry’s unique key when the form opens, and reuse it on every retry.

**Entries**

- Add a total to each date heading.
- Show active filters as removable chips with a sentence: “4 of 9 entries. Rs 7,050.50 spent.”
- On phones, tap a row to edit. On desktop, keep the Edit and Delete links.
- After Delete, show Undo and keep the entry under Recently deleted for 30 days.

**Import**

- Use four steps: choose, match columns, review, done.
- Separate New, Possible duplicate and Could not read. Preselect only New.
- Show opening balance, change and closing balance before saving.

**Bills and Plan**

- Offer to start from past entries under Bills, and add nothing until the user confirms.
- Mark as paid asks for the real amount and creates exactly one entry.
- Show spent, limit and left per category, with a word: On track, Near limit or Over.

**People and Reports**

- State balances in words: “Ali owes you Rs 5,000”.
- Start each report with one sentence on the main change, then the chart. Every bar opens its entries.

### Required states

| State | What to show |
| --- | --- |
| Loading | Grey blocks in the final layout, not dashes |
| First use | “Add your first entry”, with sample data as an option |
| No results | The current message, plus Clear filters |
| Error | The current message and Try again, with a note that typed details are safe |
| Saving | Saving…, with a second press blocked |
| Signed out | Return to sign-in, then restore the unsaved entry |
| Offline | A notice that saving needs a connection, until TXN-10 is built |

### Wording

| Now | Change to |
| --- | --- |
| Add entry | Add expense or Add income, matching the type |
| Balance | Balance now |
| Income minus expenses | All income minus all expenses |
| Will be removed for good | Entry deleted. Undo |

Use the word Entries in the app. Do not mix it with Transactions or Records.

### Prompt 0: Audit

```text
Read SRS.md, then inspect the Khaata frontend and API. Do not change any code or data.
Report:
1. The stack, the database, the column type of amount, and how to run and test both projects.
2. Whether KH-1 to KH-14 are correct, with the file and line for each.
3. Which checks the API makes on title, amount, category, type and date, compared with the form.
4. Which websites may call the API, and whether any secret is in the frontend or repository.
5. Two sign-in options that suit this stack, with cost and effort.
Then stop.
```

### Prompt 1A: Safe

```text
Build Release 1A in SRS.md.
Start with sign-in and owner checks on every API request. Keep sign-up closed.
Follow "Moving from today's entries". Show me each migration and how to reverse it before running it.
Then fix KH-2, KH-3, KH-4, KH-5 and KH-11, and add export.
Write tests proving that:
- every endpoint refuses a request with no sign-in, and a request from a second user;
- the entry count and totals match those before the move;
- sending the same new entry twice stores it once.
List anything I must do myself, such as keys, backups and hosting settings. Then stop.
```

### Prompt 1B: Better ledger

```text
Build Release 1B in SRS.md, using the visual style, screen details, states and wording sections.
Keep Khaata's fonts, green balance card, day groups and form checks.
Add light, dark and system themes. Show screenshots at 320, 375, 768 and 1280 px in both themes.
Prove that a cash expense takes under 10 seconds on a 375 px screen, and works by keyboard alone.
Test with 0, 9 and 20,000 entries on a test database. Then stop.
```

### Prompt 1C: Plan ahead

```text
Build Release 1C in SRS.md: onboarding, bills, budgets, yearly costs, goals, alerts and safe to spend.
Write the safe to spend tests first. The SRS example must return Rs 28,099.50 and Rs 3,122 a day.
Also test a cycle starting on the 25th, a month with no income, a negative result, and freelance income mid-cycle.
Confirm that marking a bill as paid creates exactly one entry.
Tapping safe to spend must list every part of the sum. Then stop.
```

### Prompt 1D: Complete

```text
Build Release 1D in SRS.md in this order: accounts and transfers, splits and refunds, udhaar, import, reports, install support.
Stop after each one for my approval.
Test that a cash withdrawal is not spending, lending is not spending, and importing a file twice adds nothing.
Export everything, restore it into an empty test account, and show that every balance matches.
```

### Prompt 1.5: Comfort

```text
List the Should items in SRS.md that are not built, ranked by benefit against effort.
Start with SMS paste, PDF import, committees and rules. Build one at a time and stop after each.
Use real messages only after I remove account numbers and one-time codes from them.
```

### Final check

```text
Check every Must and KH item in SRS.md against its test. Report pass or fail with evidence.
Run an automated accessibility scan, then test by keyboard, at 200% zoom and with reduced motion.
Measure Home and Entries on a simulated mid-range phone on 4G.
List what still fails. Do not mark anything as passed that you did not test.
```

## Open questions

- [ ] Does your allowance arrive on the 1st each month? Current entries suggest so, with freelance income on top.
- [ ] Which banks and wallets do you use? Import should be built and tested on those first.
- [ ] Do you take part in committees? If not, DEBT-3 can move to Later.
- [ ] Are the 9 entries in Khaata real or sample data? If real, take the API offline until sign-in is ready.

## Sources

Review percentages are secondary analysis by a company that sells review tools. The two university studies are stronger evidence but smaller or older.

- [Khaata live app](https://khaata-ledger.vercel.app/), reviewed on 23 December 2026

* [Unstar: budgeting app reviews, April 2026](https://unstar.app/blog/ynab-vs-rocket-money-vs-monarch-budgeting-apps-ranked-2026)
* [UC Irvine and Filene: The Lessons of Fintech Apps, 2019](https://escholarship.org/uc/item/51m3h0kd)
* [Lancaster University: review of 45 budgeting apps](https://eprints.lancs.ac.uk/222780/)
* [State Bank of Pakistan: draft Open Banking Regulations 2026](https://www.sbp.org.pk/assets/document/Open_Banking_Regulations_for_Public_Consulatation_Draft.pdf)

Product pages and reviews opened:

- [Unstar: five budget apps ranked](https://unstar.app/blog/ynab-rocket-money-monarch-everydollar-copilot-budget-apps-ranked-2026)
- [The Penny Hoarder: PocketGuard](https://www.thepennyhoarder.com/budgeting/pocketguard-review/), [Experian: Goodbudget](https://www.experian.com/blogs/ask-experian/goodbudget-budgeting-app-review/), [Finder: Wallet](https://www.finder.com/uk/budgeting/wallet-budgetbakers-review)
- [Trustpilot: Spendee](https://uk.trustpilot.com/review/spendee.com), based on only 18 reviews
- App Store: [Money Manager](https://apps.apple.com/app/560481810), [Monefy](https://apps.apple.com/sg/app/id1212024409)
- [Finny: Splitwise alternatives](https://getfinny.app/blog/best-splitwise-alternatives-2026), written by a competitor
- [Beancount.io: Firefly III and Actual Budget](https://beancount.io/blog/2026/07/26/firefly-iii-vs-actual-budget-self-hosted-open-source-budgeting-guide)
- [Batwa](https://play.google.com/store/apps/details?id=com.batwa.app), [Hisaab Saaf](https://hisaabsaaf.com/), [Kepto](https://www.kepto.co/), [DigiKhata](https://play.google.com/store/apps/details?id=com.androidapp.digikhata&hl=en&gl=US)

Checked through search summaries only:

- [Investify: open banking consultation](https://www.investify.pk/news/100000159811/sbp-proposes-open-banking-rules-requiring-customer-authorised-data-sharing)
- [Recording Law: Pakistan data privacy](https://www.recordinglaw.com/world-laws/world-data-privacy-laws/pakistan-data-privacy-laws/)
- [W3C: What’s new in WCAG 2.2](https://www.w3.org/WAI/standards-guidelines/wcag/new-in-22/)
- [OWASP: Authentication Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html)
- [MDN: share\_target](https://developer.mozilla.org/en-US/docs/Web/Manifest/Reference/share_target)
