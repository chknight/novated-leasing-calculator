# Novated Lease Calculator — Product Requirements Document

## 1. Overview

### 1.1 Purpose
A static, single-page frontend calculator that helps Australian employees compare the financial outcomes of acquiring a vehicle via a novated lease versus alternative purchase methods (outright cash using home-loan offset, traditional car loan, or keeping an existing car). The calculator handles both **Electric Vehicles (EV)** — which are FBT-exempt — and **Internal Combustion Engine vehicles (ICE)** — which attract Fringe Benefits Tax (FBT).

### 1.2 Target Audience
Australian employees with access to novated leasing through their employer, typically:
- Higher-income earners (above the Medicare Levy Surcharge threshold)
- People weighing EV vs ICE vehicle choices
- Individuals comparing novated lease against offset/cash/car-loan options

### 1.3 Technical Constraints
- Static frontend only — no backend, no database, no API calls
- All calculations run client-side in JavaScript
- Deployable to any static hosting (Vercel, GitHub Pages, Netlify, S3)
- No user authentication or data persistence required
- Fully responsive (mobile, tablet, desktop)

---

## 2. Functional Requirements

### 2.1 Vehicle Selection Mode

The user selects one of two calculation modes via a toggle or segmented control:

| Mode | Description |
|------|-------------|
| **EV (FBT-Exempt)** | Electric/hybrid vehicles eligible for FBT exemption. No ECM required. |
| **ICE (FBT Applicable)** | Traditional vehicles that attract FBT. Uses Employee Contribution Method (ECM) to reduce FBT to zero. |

_Source: Sheet 3 (MAIN EV) and Sheet 4 (MAIN NON-EV)_

### 2.2 Input Parameters

The calculator collects the following inputs grouped into logical sections.

#### 2.2.1 Vehicle & Lease Details

| Field | EV | ICE | Notes |
|-------|----|-----|-------|
| Vehicle Dutiable Value (FBT Base Value) | Yes | Yes | From invoice before stamp duty, rego, CTP. |
| Driveaway Cost (on-road) | Yes | Yes | Total cash price. Must exclude EV rebates. |
| Estimated Market Value after Lease (Years) | Yes | Yes | Default ~40% of driveaway. |
| Annual Mileage (km) | Yes | Yes | Default 15,000 km. |
| Lease Documentation Fee | Yes | Yes | Financier start-up fee. Default $450. |
| Lease Start Date | Yes | Yes | Default 30 days from today. |
| Lease Duration (Years) | Yes | Yes | Integer: 1–5 years. |
| Vehicle Lease Payment (per fortnight) | Yes | Yes | Pre-tax, ex-GST, excluding running costs. |
| Luxury Vehicle Adjustment (per fortnight) | Yes | Yes | For vehicles > $68,108. Default $0. |

#### 2.2.2 Financial Details

| Field | EV | ICE | Notes |
|-------|----|-----|-------|
| Total Taxable Income | Yes | Yes | Sum of all incomes minus deductions. |
| Home Loan Offset Interest Rate | Yes | Yes | Post-tax equivalent rate. Default 6.1%. |
| State EV Rebate (outright/car loan) | Yes | No | State-specific rebate. |
| State EV Rebate (if leased) | Yes | No | State-specific rebate. |
| Super Guarantee on Pre-NL Income | Yes | Yes | Yes/No toggle. |

#### 2.2.3 Running Costs (Annual, ex-GST if applicable)

| Field | EV | ICE | Description |
|-------|----|-----|-------------|
| Service / Maintenance / Tyres | Yes | Yes | Combined annual cost. |
| Save Share (NSW Health only) | Yes | Yes | Default $0 for non-NSW-Health. |
| Registration | Yes | Yes | State-dependent. |
| Electricity (EV) or Fuel (ICE) | Yes | See below | |
| Insurance | Yes | Yes | Comprehensive insurance. |
| Management / Membership Fees | Yes | Yes | NL provider fees. |

**EV-specific electricity inputs:**
- Average AUD per kWh (default $0.15)
- Average Wh per km efficiency (default 165 Wh/km)
- Override annual charging expense (optional)
- Auto-calculated charging expense = mileage × efficiency × rate
- ATO claim method: $0.042/km → annual claim = mileage × 0.042
- Charging Delta = claim amount − actual expense

**ICE-specific fuel inputs:**
- Fuel consumption (L/100km, default 9.0)
- Fuel price per litre (ex-GST, default $1.75)
- Auto-calculated annual fuel = mileage/100 × consumption × price

#### 2.2.4 Optional Comparison Sections

**Keeping Current Car (Optional):**
- Current Market Value of existing car
- Estimated Market Value after 5 years
- Current car annual running costs (maintenance: $800, tyres: $900, fuel: $2,362.50, insurance: $1,000)

**Traditional Car Loan (Optional):**
- Initial Deposit Amount
- Loan Term (Years) — locked to lease duration
- Interest Rate (default 6%)
- Monthly Fee (default $25)

### 2.3 Calculation Engine

All calculations are performed client-side in JavaScript. The engine processes data fortnightly across the full lease term (26 fortnights per year × lease duration).

#### 2.3.1 Core Calculations

**Pre-Tax Salary Sacrifice (per fortnight):**
```
Total Pre-Tax = Vehicle Lease + Luxury Vehicle Adjustment + Running Cost Allocation
```

**For EV (FBT-Exempt):**
- Full amount is salary-sacrificed pre-tax
- Post-tax equivalent = Pre-Tax × (1 − marginal_tax_rate)
- No FBT, no ECM required

**For ICE (FBT Applicable):**
- Employee Contribution Method (ECM): A post-tax amount calculated to reduce FBT to zero
- ECM = (Lease payment + Running costs) × ECM_factor
- Pre-tax salary sacrifice = Total − ECM
- ECM is paid from post-tax income

**Tax Calculation:**
- FY2025–26 Australian marginal tax rates + Medicare Levy (2%)
- Taxable income post-NL = Original taxable income − Pre-tax sacrifice
- Tax saving = Tax_on_original − Tax_on_reduced
- Take-home impact per fortnight = (Pre-tax sacrifice × (1 − rate)) + ECM_portion

**GST Saving:**
- GST is saved on the lease payment portion (1/11th of lease component)
- User toggle: "GST saving passed on in NL?" (default Yes)
- If Yes, the amount financed is reduced by the GST saved

**Residual Value (ATO-mandated):**
- Based on lease duration and vehicle type:
  - 1 year: ~65.63%
  - 2 years: ~56.25%
  - 3 years: ~46.88%
  - 4 years: ~37.50%
  - 5 years: 28.13%
- Residual value = Amount Financed × Residual %
- Payable at end of lease (inc. GST)

**Electricity Calculation (EV-specific):**
- kWh/year = Annual Mileage × Wh_per_km / 1000
- Actual charging expense = kWh/year × AUD_per_kWh
- ATO claim method expense = Annual Mileage × 0.042
- Charging Delta = ATO claim − Actual expense
- Charging Delta represents extra tax saving via NL

#### 2.3.2 Home Loan Interest Impact

For each scenario, the additional home loan interest accrued over the lease term is calculated:

```
Additional Interest = Σ(cumulative_cash_outflow × offset_rate × time_fraction)
```

This requires tracking cumulative cash flows across fortnights.

#### 2.3.3 Scenario Comparisons

The calculator compares **five scenarios** side-by-side at the end of the lease term:

| Scenario | Description |
|----------|-------------|
| **New Vehicle — Novated Lease** | Lease payments + residual + running costs through NL |
| **New Vehicle — Offset Cash** | Driveaway cost + running costs paid from offset account |
| **New Vehicle — Car Loan** | Deposit + loan payments + running costs (optional section) |
| **Keep Old Car** | Running costs of existing vehicle (optional section) |
| **Reference (No Car)** | All cash available, no car expenses |

For each scenario, the following metrics are computed:

**Cash Flow (over lease term):**
- Extra cash from sale of old car (if applicable)
- Upfront cost (driveaway or deposit)
- State EV rebate
- Lease / loan payments
- Running costs
- Charging Delta (EV NL only)
- Residual value payable (NL only)
- Total cash flow

**Asset / Liability:**
- Car asset value at end of term (estimated market value)
- Additional home loan interest accrued (vs. no car)
- Net position = Cash Flow + Asset/Liability

#### 2.3.4 Breakdown by Financial Year

For each financial year within the lease term, show:
- Original taxable income
- Original income tax + Medicare levy
- Original take-home pay
- Post-NL taxable income
- Post-NL income tax + Medicare levy
- Post-NL take-home pay
- Fortnight count
- Take-home impact per pay
- Effective tax bracket for NL that FY

#### 2.3.5 Adjusted Taxable Income (Section 3)

Show the impact on adjusted taxable income (relevant for Child Care Subsidy, Medicare Levy Surcharge, etc.):
- For EV (FBT-exempt): Reportable Fringe Benefits Amount = total packaged amount × FBT gross-up rate
- Adjusted Taxable Income = Post-NL Taxable Income + Reportable FBT Amount
- For ICE (ECM used): Reportable FBT Amount = $0 (reduced to zero via ECM)
- Impact on ATI shown for each FY

#### 2.3.6 Super Guarantee Impact (Section 5)

If employer calculates SG on post-NL income:
- Loss in SG contribution = Reduced pre-tax income × SG rate (12%)
- Warning to check with payroll

### 2.4 Output / Results Display

#### 2.4.1 Summary Comparison Table

At the top of results, a clear comparison table showing all five scenarios with:
- Total cash flow (row by row)
- Net asset/liability position
- Net saving compared to offset cash option
- Winner indicator

#### 2.4.2 Detailed Breakdown Sections

1. **Lease Payments** — Pre-tax breakdown (Vehicle Lease, Running Cost, Total) and Post-tax equivalent (fortnightly, annual, lease lifetime)
2. **Financial Summary** — @ 5 year comparison across all scenarios with cash flow and asset/liability breakdown
3. **Detailed Worksheet Per Scenario** — Drill-down for each of the 4 scenarios
4. **Adjusted Taxable Income** — Impact on ATI by FY
5. **Super Guarantee Impact** — SG loss (if applicable)

#### 2.4.3 Charts & Visualizations

- **Net Position Bar Chart** — Comparison of net position across all 5 scenarios
- **Cash Flow Breakdown** — Stacked bar showing components of cash flow per scenario
- **Take-Home Impact Over Time** — Line chart showing cumulative take-home impact month by month
- **Year-by-Year Tax Saving** — Bar chart showing tax saved each FY

### 2.5 Data Persistence

All input state is saved to `localStorage` so users do not lose their data on refresh.

---

## 3. UI / UX Requirements

### 3.1 Layout

- **Single scrollable page** with clear section headers
- **Sticky input summary bar** showing key numbers as user scrolls
- **Left: Input Panel** (collapsible sections), **Right: Results**
- On mobile: stacked layout (inputs above results)

### 3.2 Input Sections

1. Vehicle Type — Segmented control: EV / ICE
2. Vehicle & Lease Details
3. Financials (Income, Offset Rate)
4. Running Costs (dynamic based on EV/ICE selection)
5. Current Car Comparison (optional — collapsible)
6. Car Loan Comparison (optional — collapsible)

### 3.3 Results Layout

1. **Comparison Summary** — Prominent table comparing all scenarios
2. **Key Metrics Cards** — Total saving, cash flow difference, interest saved
3. **Breakdown Sections** — Accordion-style detailed views
4. **Charts** — Interactive Chart.js or D3-based visualizations

### 3.4 Design Principles

- Clean, professional, financial-tool aesthetic
- Clear typography for numbers
- Color-coded scenarios (green for positive, red for negative)
- Visual indicators for "best option"
- Tooltips explaining each input field
- Responsive: works on mobile, tablet, desktop
- Print-friendly output

---

## 4. Data Sources & Assumptions

| Item | Source / Assumption |
|------|---------------------|
| ATO Marginal Tax Rates (2025–26) | Standard ATO rates + 2% Medicare Levy |
| Medicare Levy Surcharge | 1–1.5% based on income tier (informational) |
| ATO FBT Rates | FBT rate 47%; gross-up rate 1.8868 for Type 1, 1.9608 for Type 2 |
| ATO Residual Values | Statutory percentages based on lease term |
| ATO Electric Car FBT Exemption | Effective from 1 July 2025 (luxury car limit $89,332 for FBT-exempt EVs) |
| ATO Electricity Claim Rate | $0.042/km (standard rate for 2025–26) |
| GST | 1/11th of GST-inclusive amounts |
| Super Guarantee Rate | 12% (current) |
| ECM Post-Tax Adjustment | Statutory formula for FBT reduction |
| Home Loan Offset | Post-tax opportunity cost of cash |

---

## 5. Edge Cases & Validation

| Condition | Handling |
|-----------|----------|
| Lease duration > 5 years | Not supported (1–5 years only) |
| Zero or negative income | Show validation error |
| Driveaway cost < $5,000 | Show warning |
| Mileage < 1,000 km/year | Show warning |
| Missing running costs | Default all to $0 if blank |
| EV with FBT exemption over luxury threshold | Show notice if dutiable value > $89,332 |
| Employer calculates SG on post-NL income | Show warning and SG loss calculation |
| GST saving NOT passed on | Toggle; affects amount financed |
| Late lease start in FY | Prorate calculations for first FY |
| Same-day comparison | Cache-busting for recalc on any input change |

---

## 6. Non-Functional Requirements

| Requirement | Detail |
|-------------|--------|
| Performance | Calculations complete in < 100ms on modern hardware |
| Bundle Size | < 500 KB total (gzipped) |
| Browser Support | Latest 2 versions of Chrome, Firefox, Safari, Edge |
| Accessibility | WCAG 2.1 AA compliant |
| Mobile Support | Full responsive down to 320px width |
| Print | Print stylesheet for results section |
| SEO | Meta tags for sharing (title, description, OG tags) |
| Offline | Service worker for offline access (bonus) |

---

## 7. Future Considerations

- Multi-language support
- PWA installation
- Comparison with PHEV (plugin hybrid)
- Integration with car price databases
- Scenario sharing via URL (encoded params)
- NL provider comparison (rate comparison tool from Sheet 5)
- Saved scenarios comparison
- Export to CSV/PDF

---

## 8. Reference

This PRD is based on the spreadsheet `EV & ICE Novated Lease Calculators.xlsx` by Chang Yang (Tesla referral: ts.la/chang705436), which contains detailed formulas for EV and ICE novated lease calculations under Australian tax law.

### Spreadsheet Structure Reference

| Sheet | Content |
|-------|---------|
| 1 | WE HAVE MOVED |
| 2 | START HERE |
| 3 | MAIN (EV) — Full EV NL calculator (FBT-exempt) |
| 4 | MAIN (NON-EV) — Full ICE NL calculator (FBT applicable) |
| 5 | INTEREST RATE CALCULATOR — Rate comparison methodology |
| 6 | FAQ — Frequently asked questions |
| 7 | ADJUSTED TAXABLE INCOME — ATI impact analysis |
| 8 | GST — GST savings mechanics |
| 9 | RELEASE NOTES |

