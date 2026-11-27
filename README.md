# Quote Configurator — UX Prototype

**[→ Open Live Prototype](https://joharvi.github.io/Quote-Configuration/#/app)**

A front-end prototype built to validate quoting workflow designs for enterprise software sales. This project explores four distinct interaction patterns side-by-side, testing where and how sales reps should configure product bundles, how guidance surfaces when something is wrong, and which pattern best reduces configuration errors and time-to-close.

---

## Overview

Quoting complex enterprise bundles is error-prone: reps must assign fulfillment details per product, stay within entitlement limits, and meet business rules — all while keeping the sale moving. This prototype tests whether separating or merging these concerns into the core quoting flow improves usability for both experienced and new sellers.

The prototype covers a 7-step quoting journey across three live flows and one exploration variant.

---

## Flows

| Flow | Status | Hypothesis |
|------|--------|------------|
| **Flow A** — Inline Configuration | ✅ Live | Configuring assignments directly within the product selection step keeps context visible and works best for experienced sellers |
| **Flow B** — Dedicated Step | ✅ Live | Separating product selection and configuration into two distinct steps reduces cognitive load and improves error recovery |
| **Flow C** — Smart Defaults | ✅ Live | Auto-assigning sensible defaults with proactive warnings minimises seller intervention and reduces time-to-complete |
| **Flow D** — Action Menu | 🔬 Exploration | Labeled action menus per product row improve discoverability for new sellers without slowing down power users |

---

## Quote Journey

All flows navigate the same core quoting steps:

1. **Quote Header** — Opportunity context and quote metadata
2. **Product Selection** — Add bundle products
3. **Configuration** *(Flow B only as a separate step)* — Assign fulfillment details per product
4. **Pricing** — Review pricing, discounts, and totals
5. **Billing Information** — Billing schedule and preferences
6. **Special Terms** — Non-standard terms and approvals
7. **Review** — Final quote validation before submission

---

## Requirements Coverage

The prototype maps to 58 requirements across 10 UX and functional areas derived from stakeholder research:

| Area | Requirements |
|------|-------------|
| Product Selection | 6 |
| Configuration Management | 6 |
| Rule Framework | 6 |
| Asset-Aware Rules | 4 |
| Entitlement & Usage | 4 |
| Pricing | 9 |
| Lifecycle & Governance | 7 |
| Technical SKU Management | 5 |
| Billing Architecture | 6 |
| Accessibility & UX | 5 |

---

## How to Navigate

1. The **Home** page provides an overview and flow cards — click **Start Flow** on any card to begin
2. A **Prototype Flows** bar at the top of every page lets you switch between flows at any time without losing your place
3. Use the **Quotes** tab to explore the Quotes list and quote detail views
4. The **App Launcher** (top-left) switches between the Sales app, Console layout, and Builder views

---

## Key Design Principles

- **Commercial products only** — sellers see bundle-level products with list prices; technical line items are resolved behind the scenes and never exposed
- **Rules surface guidance, not errors** — validation fires at the technical level but presents seller-friendly, actionable messages
- **Multi-product, multi-provider** — the quote supports assigning different configuration details per product independently

---

## Tech Stack

Built with **Lightning Web Components (LWC)**, **Salesforce Lightning Design System (SLDS)**, and **Vite** — running fully client-side with no backend dependency.

---

## Running Locally

```bash
npm install
npm run dev
```

Runs at `http://localhost:3000`. To deploy to GitHub Pages: `npm run deploy`.
