# Methodology: CysecIn Cyber Risk Cost Estimator (`/check-cost`)

**Last data review:** December 2, 2026 (primary US claims and federal crime reports read November 13, 2026; IBM 2025, Verizon DBIR 2025, Microsoft MDDR, and US Census 2024 figures added December 2, 2026).

This document explains how CysecIn estimates potential annual cyber incident costs for US businesses and US households. It is an informational estimate built from published loss data. It is not legal, insurance, financial, or security advice.

---

## 1. Standards Followed

The engine follows three public risk standards:

1. **Open FAIR Risk Taxonomy (O-RT)** and **Open FAIR Risk Analysis (O-RA)** (The Open Group) — defines risk as **Loss Event Frequency × Loss Magnitude**, models distinct loss scenarios, and categorizes losses into six forms of loss where source data permits ([O-RT](https://publications.opengroup.org/c20b), [O-RA](https://publications.opengroup.org/c20a)).
2. **NIST IR 8286A Rev. 1** — guides how risk estimates are stated to business owners as ranges, percentiles, and loss exceedance curves rather than a single number ([NIST IR 8286A Rev. 1](https://csrc.nist.gov/pubs/ir/8286/a/r1/final)).
3. **NIST SP 800-30 Rev. 1** — guides how data sources, explicit assumptions, and uncertainty are disclosed alongside results ([NIST SP 800-30 Rev. 1](https://csrc.nist.gov/pubs/sp/800/30/r1/final)).

All calculations run locally in your browser in plain JavaScript. No AI models and no remote servers are used at runtime.

---

## 2. What Is Calculated

For each profile, the engine runs **50,000 simulated years** (configurable) using a deterministic seeded pseudo-random generator (**Mulberry32**, default seed `0x43595345`). The same answers always produce the exact same numbers.

In each simulated year, the engine draws the number of loss events for each scenario from a **Poisson distribution** and the dollar size of each event from a **Lognormal distribution**, then adds all scenarios together for that year.

From the 50,000 simulated years, the engine reports:

- **Expected yearly cost (Annualized Loss Exposure, ALE):** the mean total yearly loss across all 50,000 simulated years.
- **Chance of an incident this year:** the share of simulated years with at least one loss event ($P(\text{loss} > 0)$).
- **A typical incident:** the median (50th percentile) dollar cost of a single incident, given that an incident occurs.
- **A bad incident (1 in 10):** the 90th percentile dollar cost of a single incident.
- **A bad year (1 in 10):** the 90th percentile total yearly cost. (For low-frequency profiles with less than a 10% annual chance of an incident, a 1-in-10 year can be \$0.)
- **A severe year (1 in 100):** the 99th percentile total yearly cost.
- **Loss exceedance curve:** the probability that total yearly loss exceeds threshold $X$, plotted on a logarithmic dollar axis.
- **Breakdown by scenario and by Open FAIR form of loss:** where a published source reports cost categories (IBM 2025 for data breaches; NetDiligence business interruption for productivity), costs are mapped to Open FAIR forms of loss. Where a source reports only a combined claim total, it is kept as a combined total and not artificially split.
- **What changes it:** counterfactual simulations showing expected yearly cost with and without each security control that has a published effect size.

---

## 3. Formulas

### 3.1 Event Frequency (Poisson)
For each scenario $s$ with adjusted annual event rate $\lambda_s$:

$$K_s \sim \text{Poisson}(\lambda_s), \quad P(K_s = 0) = e^{-\lambda_s}$$

### 3.2 Event Magnitude (Lognormal)
Each event's dollar loss $L$ follows $\text{Lognormal}(\mu, \sigma)$, where $\ln(L) \sim \mathcal{N}(\mu, \sigma^2)$. Parameters are fitted from two published figures:

- **From published mean ($\bar{x}$) and median ($m$):**
  $$\mu = \ln(m), \qquad \sigma = \sqrt{2 \ln(\bar{x} / m)}$$
- **From published mean ($\bar{x}$) and largest of $n$ claims ($x_{\max}$):**
  Using the expected maximum standard normal order statistic $z_n = \Phi^{-1}\!\left(1 - \frac{1}{n+1}\right)$:
  $$\sigma = z_n - \sqrt{z_n^2 - 2\ln(x_{\max}/\bar{x})}, \qquad \mu = \ln(\bar{x}) - \frac{1}{2}\sigma^2$$

### 3.3 Business Scenarios (4 Scenarios)
Base annual claim frequency is anchored to Coalition 2026 by revenue band and split across four scenarios using Verizon DBIR 2025 pattern weights (normalized so total baseline frequency matches the revenue band):

1. **Ransomware & extortion:** weighted by Verizon DBIR 2025 ransomware share (88% for organizations under 1,000 users; 39% for 1,000+ users). Severity is anchored to NetDiligence 2025 Table 9 (\$631,000), scaled by revenue band (NetDiligence Table 3 / IBM US for >\$2B) and IBM 2025 industry ratio.
2. **Business email compromise & wire fraud:** weighted by Verizon DBIR 2025 social engineering share (22%). Severity is anchored to the claim-weighted average of NetDiligence 2025 Table 9 BEC (\$98,000, $n=1{,}864$) and wire transfer fraud (\$171,000, $n=438$), scaled sub-linearly with revenue ($\sqrt{\text{revenue scale}}$) and industry ratio.
3. **Data breach (personal records exposed):** weighted by Verizon DBIR 2025 credential-abuse share (22%). Severity uses IBM 2025 per-record cost (\$160 customer PII; \$168 employee PII / SSN) multiplied by the record-band cap. Small and midsize businesses (<\$300M) remain anchored to NetDiligence revenue-band claim ceilings; large enterprises (\$300M+) use IBM US enterprise benchmarks. Costs split across Open FAIR forms of loss using IBM 2025 cost centers: Response (Detection & Escalation 33.1% + Notification 8.8%), Fines & Judgments / Post-Breach (27.0%), and Reputation / Lost Business (31.1%).
4. **Business interruption (other incidents):** weighted by offline operating tolerance ("Yes" = 0.05, "A few hours" = 0.15, "No" = 0.25). Severity is anchored to NetDiligence 2025 average business interruption cost (\$1.8M) scaled by revenue band and offline tolerance, mapped to Open FAIR **Productivity**.

**Published Business Control Modifiers:**
- **Remote Desktop (RDP) exposed to the internet:** multiplies frequency by **2.51×** on network-entry scenarios (Coalition 2024).
- **Multi-factor sign-in on email:** reduces frequency by $1 - (0.22 \times 0.992) = 0.7818\times$, combining Verizon DBIR 2025 credential-abuse share (22%) with Microsoft's published MFA account-compromise reduction (99.2%).
- **Written incident response plan:** multiplies severity by $1 - (250{,}000 / 4{,}880{,}000) = 0.9488\times$ (IBM 2024 IR planning & testing cost reduction).
- **Security training at least yearly:** multiplies severity by $1 - (258{,}629 / 4{,}880{,}000) = 0.9470\times$ (IBM 2024 employee training cost reduction).
- **Not modelled:** Offline tested backups (no single published claim-cost multiplier in the primary sources) and cyber insurance (transfers out-of-pocket loss rather than reducing gross incident cost; Coalition 2026 notes 64% of closed insured claims ended with no out-of-pocket loss).

### 3.4 Home & Family Scenarios (3 Scenarios)
1. **Identity theft:** frequency = BJS 2021 Table 2 12-month rate by household income × 58.9% (share losing \$1 or more) × adults age 16+. Severity fitted to BJS Table 5 mean (\$1,160) and median (\$200).
2. **Online scam losses:** frequency = FBI IC3 2025 complaint counts (tech support, romance, government impersonation, plus investment scams if applicable) divided by US adult population (Census 2024), scaled by household adults. If anyone is age 60+, blends FBI IC3 2025 age 60+ complaint rate and mean loss (\$38,496).
3. **Account takeover:** frequency = BJS 2021 email/social (2%) + bank account (3%) misuse rates × 58.9% financial-loss share × adults. If every email and bank account uses MFA, frequency is multiplied by $1 - 0.992 = 0.008\times$ (Microsoft MDDR). Severity fitted to BJS bank account misuse mean (\$670) and BJS Table 5 median (\$200).

---

## 4. Published Data Sources

| Publisher & Title | Edition | Scope | Role in Engine | URL |
|---|---|---|---|---|
| NetDiligence, *Cyber Claims Study* | 2025 (2020–2024 claims, $n=10{,}402$) | US | Small/midsize claim severity by revenue (Table 3), by cause (Table 9), and business interruption (\$1.8M) | https://netdiligence.com/cyber-claims-study-2025-report/ |
| Coalition, *Cyber Claims Report* | 2026 | US | Base annual claims frequency by revenue band; 64% no out-of-pocket insured claims share | https://www.coalitioninc.com/claims-report/2026 |
| Coalition, *Cyber Claims Report* | 2024 | US | 2.51× claim frequency multiplier for internet-exposed Remote Desktop (RDP) | https://www.coalitioninc.com/claims-report/2024 |
| IBM / Ponemon Institute, *Cost of a Data Breach Report* | 2025 & 2024 | US & Global | US enterprise mean (\$10.22M), global mean (\$4.44M), 17 industry ratios, per-record costs, 4 cost categories, and IR/training cost reductions | https://www.ibm.com/reports/data-breach |
| Verizon, *Data Breach Investigations Report (DBIR)* | 2025 | Global | Scenario weighting (ransomware 88% SMB / 39% large, social engineering 22%, credential abuse 22%) | https://www.verizon.com/business/resources/reports/dbir/ |
| Microsoft, *Digital Defense Report / Entra Telemetry* | 2024 | Global | 99.2% reduction in credential-based cloud account compromise with MFA | https://www.microsoft.com/en-us/security/security-insider/microsoft-digital-defense-report |
| FBI, *IC3 Internet Crime Report* | 2025 | US | Consumer scam and BEC complaint counts and dollar losses, including age 60+ elder fraud | https://www.ic3.gov/AnnualReport/Reports/2025_IC3Report.pdf |
| US Bureau of Justice Statistics, *Victims of Identity Theft* | 2021 (released Oct 2023) | US | 12-month identity theft rates by income (Table 2), financial-loss share, mean (\$1,160), and median (\$200) (Table 5) | https://bjs.ojp.gov/library/publications/victims-identity-theft-2021 |
| US Census Bureau, *Vintage 2024 Population Estimates* | 2024 | US | US adult (18+) and 60+ population denominators for per-adult IC3 rates | https://www.census.gov/programs-surveys/popest.html |

---

## 5. Explicit Assumptions

Every assumption in `crq-data.js` is flagged `assumption: true` and labelled **Assumption** on the results screen:

1. **Intermediate & enterprise revenue-band frequencies:** Coalition 2026 publishes claim frequency for under \$25M (1.21%) and over \$100M (5.72%). Bands between \$25M and \$100M are log-linearly interpolated (2.15%, 3.60%), and bands above \$300M use conservative step-ups (7.80%, 11.00%).
2. **Record-band caps:** Per-record data breach calculations use representative band caps (500; 5,000; 35,000; and 100,000 records) rather than unbounded record counts.
3. **Offline operating tolerance weights:** Business interruption scenario weights are set to 0.05 (can run a full day offline), 0.15 (a few hours), and 0.25 (cannot run without computers).
4. **IC3 scam median-to-mean ratio (0.20):** FBI IC3 publishes total losses and complaint counts (means) but not medians; a 0.20 median-to-mean ratio mirrors BJS identity theft skew (\$200 / \$1,160 = 0.172).
5. **Unmapped NAICS industries (1.0×):** NAICS sectors not separately broken out by IBM (Agriculture, Construction, Real Estate, Wholesale Trade, Nonprofit) default to the 1.0× cross-industry baseline.
6. **US age 60+ denominator (78,000,000):** Approximated from Census ACS S0102 because Vintage 2024 headline estimates report age 65+ (61.2M) rather than 60+.

---

## 6. Limits of This Estimate

- **Insurance claims vs. all incidents:** NetDiligence and Coalition measure insured cyber claims, which undercount small unfiled incidents and reflect insured populations.
- **Under-reporting in crime data:** FBI IC3 captures reported complaints; actual consumer scam frequency is higher, while reported losses skew toward larger incidents.
- **Global vs. US scope:** Where a US-specific breakdown is not published (IBM industry ratios, IBM per-record costs, Verizon DBIR shares, Microsoft MFA telemetry), global figures are used and labelled `Global` in the results.
- **Gross vs. net loss:** Results estimate gross incident cost before any cyber insurance reimbursement, deductibles, or policy sublimits.
- **Verification flags:** Figures read from secondary summaries rather than directly from primary PDF tables are flagged `verify: true` in `crq-data.js` and badged **Verify** on the results page until checked against the primary report page.
