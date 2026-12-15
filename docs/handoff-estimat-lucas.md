# Handoff: a verifiable estimate for the Lucas deal

Written 15.12.2026 at the end of the session that built the intranet's investor pages.
Paste this file (or point the new session to it) to continue.

## 1. The goal

Lucas, Nøttanrop's landlord, wants to become a co-owner. Before Lego and Barbora send him a final offer, they need **one estimate of Nøttanrop's value and 2027–2029 outlook that both sides can check line by line**. That means:

- Every number traces to a source document that both sides can open.
- Measured facts, derived rates and assumptions stay visibly separate.
- Every assumption has a range, an owner and a way to be proven wrong.
- The deal itself absorbs the remaining uncertainty, so nobody has to "win" the estimate.

## 2. Where things stand

| Item | Status |
|---|---|
| Company | Nøttanrop is run inside **Ramen & Pho AS**. **Nøttanrop AS is not founded yet.** |
| Partner | Lucas, landlord, wants in. His role (active or passive) is not agreed. |
| Amount, valuation, share % | **Not set.** |
| Media | One article in Amta. Date and link are unknown; not found in Gmail. |
| Growth directions | Merch, collaborations, media, charity, export, public listing. All are goals, not done. Listing on a stock exchange is the north star, not a 2027 target. |

**The intranet (claude.ai artifact):** https://claude.ai/artifact/Ne6NRoUGusw9LaRK3zpdiP
- Slug `af3dbd89-ea36-4735-884a-a60c4369af18`. Live version after this session: `1797340721-3293`.
- File `project/Nøttanrop Intranett.dc.html`, page Investeringsunivers:
  - Nº 1–8 cover the problem, traction, unit economics, the 2027 scenarios, Nøttanrop AS, e-commerce and Fiken order data.
  - **Nº 9 Partneravtalen** is a deal calculator: investment plus pre-money gives the share split and use of funds in kroner.
  - **Nº 10 Regn ut 2027 selv** is the forecast calculator.
  - **Nº 11 Universet** lists the growth directions and the north star.
- File `project/Nøttanrop Investorpitch.dc.html` is the 8-slide pitch.
- Someone else added a "Leveranser & mediekit" page. Keep it intact.
- A daily scheduled refresh at 06:47 Oslo updates the dashboard data. It is read-only on all systems.

## 3. Numbers already established, with sources

| Fact | Value | Source | Status |
|---|---|---|---|
| Revenue 2026, Nøttanrop | 336 000 kr excl. VAT | Fiken export, 8.12.2026 | Not audited |
| Zettle Z-report #6 (period ending 13.12) | 53 414,40 incl. / 46 473,83 excl. VAT, 235 payments, 339 items | Zettle PDF | Not booked in Fiken; period start not stated |
| 2026 with Zettle | ca. 382 000 kr | Sum of the two rows above | Inference until booked |
| All counted sales, Nov 25 – 8.12.26 | 391 592 kr, 3 649 jars (ca. 3 800 incl. estimate) | Fiken invoices + Vipps + Zettle + Shopify | Not audited |
| Sales by channel | Dealer invoices 197 541; Vipps till 102 583; Zettle Oct–Dec 73 703; direct/Vippsnummer/web 17 765 | same | |
| Dealers | 13 invoiced 2026, 190 095 kr, avg 14 600 kr; top 5 avg 24 700; 10 of 13 reordered; 48 orders, avg 4 102 kr | Fiken | |
| Online shop | Opened 1.12; 5 paid orders, 14 jars, 2 876 kr incl. VAT by 15.12 | Shopify | |
| Monthly revenue Nov 25 – Nov 26 | 26, 23, 5, 2, 15, 10, 13, 26, 18, 51, 46, 76, 56 (thousand kr) | Fiken | Nov 26 vs Nov 25: +118 % |
| Unit cost, Mandelykke 230 g | Raw materials 34,00 + jar/lid 4,20 = 38,20 kr | Recipes page, May 2026 prices | Excludes label, labour, freight, fees |
| Contribution margin | 63 % direct (103,48 excl. VAT), 46 % to dealers (71,40) | Derived | Not gross margin |
| Avg price per jar | 107 kr | All counted sales | |
| Jars per production run | 58 | Intranet assumption | **Needs measuring** |
| Spleis | 5 050 kr from 15 backers; 4 722 kr after fee | Spleis email | |
| Ramen & Pho AS revenue split | Nøttanrop 336k (62 %), services 176k (32 %), other 33k (6 %) | Fiken | |
| Current 2027 scenarios | Cautious 473k · Base 878k · Ambitious 1 616k | Section Nº 5 | Assumptions, not data |

## 4. Method: how to make the estimate checkable

### Step 1: Close and separate 2026
- Book the Zettle sales. Reconcile Fiken against the bank, Shopify payouts, Vipps settlements and Zettle Z-reports.
- Split Nøttanrop from Ramen & Pho AS, by project or department in Fiken. Allocate shared costs (rent, car, phone, software) with a stated key.
- **Output:** a Nøttanrop P&L for 2026 with *all* costs, plus a reconciliation table: each revenue line, each source, and the difference between them.

### Step 2: Full unit economics per product and size
- Add label, packaging, measured labour time per run, energy, freight and payment fees on top of raw materials and jar.
- Give dealer and direct prices separately.
- **Output:** true gross margin per jar. This replaces the "DB, labour not included" caveat.

### Step 3: Measure capacity
- Jars per run, runs per week today, and the bottleneck (melanger, time, people).
- The same figures with the planned equipment: machine, price, supplier.
- **Output:** the maximum jars per week now and after the investment. A forecast above capacity is invalid unless it includes capex.

### Step 4: Driver data from history
- Monthly revenue per channel.
- Dealer cohorts: orders per dealer per year, reorder interval, churn.
- Revenue per market day, from each Zettle or Vipps settlement per event.
- Online orders per week and basket size, once there is more than a month of data.
- Seasonality index by month, from Nov 25 – Nov 26.

### Step 5: Build the forecast model as a shared spreadsheet
- Use a Google Sheet that Lucas can open. Tabs:
  1. `Kilder`: links to every export.
  2. `Fakta`: 2026 actuals.
  3. `Drivere`: rates from step 4.
  4. `Antakelser`: each with low, base and high values, an owner, the evidence, and a review date.
  5. `Prognose`: monthly 2027–2029, by channel × seasonality.
  6. `Kontantstrøm`: capex, hire, rent, VAT timing.
  7. `Sensitivitet`: which three assumptions move the result most.
- Keep the intranet's Nº 10 calculator consistent with this sheet. The sheet is the master.

### Step 6: Value range, not a single number
Triangulate:
1. **Cost to recreate:** equipment, stock, recipes, brand, website with 43 nut profiles, the Helt Nøtta character, and dealer relationships. Each item needs a documented basis.
2. **Revenue multiple:** only with **sourced** comparable Norwegian or Nordic small food-brand transactions. No invented multiples.
3. **Forward method:** the base-case cash flow, discounted at a stated rate.

Agree a **range**, not a point.

### Step 7: Let the deal carry the uncertainty
Present these as options for Lego, Barbora and Lucas to choose from, not as advice:
- **Tranches tied to milestones:** e.g. part on founding, part when 3× capacity is installed.
- **Convertible loan with a valuation cap:** the price is set later by real 2027 numbers.
- **Price adjustment after the 2027 accounts:** a pre-agreed formula.
- **Rent converted to shares (tingsinnskudd):** needs valuation and documentation under the aksjeloven.
- A Norwegian AS needs at least 30 000 kr in share capital.
- Get a regnskapsfører or lawyer to review before signing.

### Step 8: Verification pack for Lucas
A shared folder with:
- the source exports
- the reconciliation table
- the model
- a one-page summary listing which numbers are fact, which are derived and which are assumed

Lucas should be able to spot-check any number in under five minutes.

## 5. Data that only Lego and Barbora can provide

1. Amount Lucas would invest, and the founders' view of the pre-money value. These are the last inputs, after steps 1–6.
2. Monthly rent, and whether part of it should become shares.
3. What moves from Ramen & Pho AS to Nøttanrop AS (equipment, stock, brand, domain), and at what price.
4. Equipment for 3× capacity: machines, price, supplier.
5. Today's capacity: jars per run, runs per week, hours per run.
6. Status of the 2026 goals: equipment, coconut sugar and cocoa butter recipe, first hire.
7. Hours Lego and Barbora spend per week, and what that labour would cost if paid.
8. Lucas's role: active or passive. Board seats.
9. The Amta article: date and link.
10. Access to the full Fiken export, bank statements and Vipps and Zettle settlements for 2025–2026.

## 6. Working rules for the next session

- Never guess. Label speculation, inference and assumptions.
- Keep the old value and say so when a source fails.
- Talk about pages, not files or tools. No emoji.
- **Privacy:** Lucas by first name only. No personal ID numbers, addresses or private customer names on any page.
- **Brand:** ink is #1B1108, never black; paper is cream, never white; text contrast at least 4.5:1.
- Don't touch the artifact's `index.html`, `SKILL.md` or `artifact-type/*`.
- Before publishing, compare the live version with the local copy. Preserve other people's edits.

## 7. Suggested first move in the new session

1. Ask Lego for items 10 and 5 from section 5: the exports and the capacity figures.
2. Do step 1, closing and separating 2026, in a shared Google Sheet.
3. Add a "Kilder og avstemming" block to Nº 9 on the intranet that links to it.
