# Project Wilson — Quote Configurator Prototype

**[→ Open Live Prototype](https://git.soma.salesforce.com/pages/jgarciaconde/Quote-Configurator-V1.0/)**

---

## What This Is

An interactive prototype validating new quoting experiences for Portfolio 2.0 bundle customers (NBA Commercial Offering). The goal is to test four different seller workflows side-by-side — exploring where and how sellers should configure tenants, how guidance surfaces when something is wrong, and which interaction pattern best reduces quoting errors and time-to-close.

The prototype covers a 7-step quoting journey across three live flows and one exploration variant.

---

## Flows Available

| Flow | Status | Key Hypothesis |
|------|--------|----------------|
| **Flow A** — Inline Tenant Config | ✅ Live | Configuring tenant assignments directly within the product selection step keeps context visible and works best for experienced sellers |
| **Flow B** — Dedicated Tenant Step | ✅ Live | Separating product selection and tenant configuration into two distinct steps reduces cognitive load and improves error recovery |
| **Flow C** — Smart Defaults | ✅ Live | Auto-assigning tenants by default with proactive warnings (e.g. Slack downgrade) minimises seller intervention and reduces time-to-complete |
| **Flow D** — Action Menu | 🔬 Exploration | Labeled action menus per product row improve discoverability for new sellers without slowing down power users |

---

## Quote Journey

All flows navigate the same core quoting steps:

1. **Quote Header** — Opportunity context and quote metadata
2. **Product Selection** — Add Portfolio 2.0 bundle products
3. **Tenant Configuration** *(Flow B only as a separate step)* — Assign orgs and fulfillment providers
4. **Pricing** — Review pricing, discounts, and totals
5. **Billing Information** — Billing schedule and preferences
6. **Special Terms** — Non-standard terms and approvals
7. **Review** — Final quote validation before submission

---

## Requirements Coverage

The prototype maps to 58 requirements across 10 areas derived from stakeholder sessions (11/10 and 11/11):

| Area | Requirements |
|------|-------------|
| Product Selection | 6 |
| Tenant Management | 6 |
| Rule Framework | 6 |
| Asset-Aware Rules | 4 |
| Entitlement & Usage | 4 |
| Pricing | 9 |
| Lifecycle & Governance | 7 |
| Technical SKU Management | 5 |
| Billing Architecture | 6 |
| UX & Accessibility | 5 |

---

## How to Navigate

1. Open the [live prototype](https://git.soma.salesforce.com/pages/jgarciaconde/Quote-Configurator-V1.0/)
2. The **Home** page provides an overview and flow cards — click **Start Flow** on any card to begin
3. A **Prototype Flows** bar at the top of every page lets you switch between flows at any time without losing your place
4. Use the **Quotes** tab to explore the Quotes list and quote detail views
5. The **App Launcher** (waffle icon, top-left) switches between the Sales app, Console layout, and Builder

---

## Key Design Principles

- **Commercial SKUs only** — sellers see bundle-level products with list prices; technical SKUs are mapped behind the scenes and never exposed
- **Rules surface guidance, not errors** — validation fires at the technical SKU level but presents seller-friendly messages
- **Multi-tenant, multi-provider** — the quote supports assigning different orgs per product across Sales Cloud, Slack, and Spiff

---

## Running Locally

```bash
npm install
npm run dev
```

Runs at `http://localhost:3000`. To deploy: `npm run deploy` (builds and pushes to `gh-pages`).
