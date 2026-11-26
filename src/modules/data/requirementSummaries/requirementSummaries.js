export const FLOWS = {
    'version-a': {
        label: 'Version A',
        name: 'Standard Flow',
        description: 'Tenant & fulfillment configuration happens inline on the product selection step — the recommended path for experienced sellers who know their tenant data upfront.',
    },
    'version-b': {
        label: 'Version B',
        name: 'Dedicated Tenant Step',
        description: 'A dedicated tenant configuration step appears after product selection, separating product choice from org assignment for a clearer two-stage handoff.',
    },
    'version-c': {
        label: 'Version C',
        name: 'Auto-Assignment',
        description: 'Products auto-assign their default org when added. Sellers can override inline. Includes a Slack downgrade data-loss warning to protect customers.',
    },
    'version-d': {
        label: 'Version D',
        name: 'Dropdown Actions',
        description: 'Product row actions (configure, add tenant, remove) are consolidated in a dropdown menu with explicit labels — optimised for new users and onboarding.',
    },
};

export const STEP_SUMMARIES = {
    'page-opportunities': {
        stepLabel: 'Opportunities',
        stepDescription: 'Entry point. Select or create an opportunity to begin the quote flow.',
        requirements: [],
    },
    'page-quote-header': {
        stepLabel: 'Quote Header',
        stepDescription: 'Set the foundational metadata for the quote: account, term, and business type.',
        requirements: [
            {
                id: 'I-07',
                signal: 'MVP scope is new business only — amendments, renewals, and add-ons are deferred to a later phase.',
            },
        ],
    },
    'page-quote-product-selection': {
        stepLabel: 'Product Selection',
        stepDescription: 'Choose commercial offerings from the catalog and configure fulfillment tenant assignments.',
        requirements: [
            { id: 'A-01', signal: 'Only commercial offerings appear in the catalog — technical SKUs are hidden from all seller surfaces.' },
            { id: 'A-02', signal: 'Technical SKUs stay invisible on quote lines, order forms, and invoices for all personas.' },
            { id: 'B-01', signal: 'Tenant selection initiates inline on each product row — no separate screen needed.' },
            { id: 'B-04', signal: 'Single-tenant accounts auto-assign; multi-tenant accounts display a selection dropdown.' },
            { id: 'B-05', signal: 'Tenant fields should pre-populate from the account\'s active assets when available.' },
            { id: 'B-08', signal: 'One tenant per product line (MVP) — quantity splits across multiple tenants are not supported.' },
            { id: 'C-03', signal: 'Rules fire after every action to guide sellers proactively and prevent errors before they occur.' },
            { id: 'C-06', signal: 'Incompatible products are blocked immediately on add — not at submission.' },
            { id: 'D-02', signal: 'Required companion SKUs are auto-included at the correct matching quantity.' },
        ],
    },
    'page-quote-tenant-configuration': {
        stepLabel: 'Tenant Configuration',
        stepDescription: 'Flow B only — dedicated step to assign a fulfillment org to every selected product.',
        requirements: [
            { id: 'B-02', signal: 'Each fulfillment provider (Force.com, Slack, Spiff) requires individual tenant selection within the same quote.' },
            { id: 'B-03', signal: 'Tenant-level validation fires here — the quote cannot advance to pricing with unassigned required tenants.' },
            { id: 'B-04', signal: 'Existing org pre-selected for single-tenant accounts; a dropdown shown for multi-tenant accounts.' },
        ],
    },
    'page-quote-pricing': {
        stepLabel: 'Pricing',
        stepDescription: 'Review and adjust pricing for all selected commercial offerings before advancing.',
        requirements: [
            { id: 'G-01', signal: 'Parent commercial offerings hold list price — all technical SKUs carry $0.' },
            { id: 'G-02', signal: '$0 technical SKU lines are suppressed — only parent offering lines appear.' },
            { id: 'G-03', signal: 'Deal scores apply at the bundle header only — no score indicators on technical lines.' },
            { id: 'H-01', signal: 'Approval thresholds evaluate the commercial offering discount — not technical SKU lines.' },
        ],
    },
    'page-quote-billing-information': {
        stepLabel: 'Billing Information',
        stepDescription: 'Capture billing contact, invoice preferences, and payment method details.',
        requirements: [],
    },
    'page-quote-special-terms': {
        stepLabel: 'Special Terms',
        stepDescription: 'Add custom contract terms, exceptions, or legally required addenda.',
        requirements: [],
    },
    'page-quote-review': {
        stepLabel: 'Quote Review',
        stepDescription: 'Full quote summary reviewed before the quote is submitted for approval.',
        requirements: [
            { id: 'B-09', signal: 'High-level tenant-to-product mapping summary sellers can verify before submission.' },
            { id: 'I-02', signal: 'Any amendment or cancellation cascades holistically to all bundle components as a single unit.' },
        ],
    },
};
