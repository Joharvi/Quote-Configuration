/**
 * Central registry of all prototype flows.
 * Consumed by the home page navigation panel and the flow navigator bar.
 * Add or remove entries here to automatically surface changes in both places.
 */

export const FLOWS = [
    {
        id: 'version-a',
        label: 'Flow A',
        subtitle: 'Tenant & fulfillment configuration in product selection step',
        description:
            'Sellers configure tenant assignments and fulfillment providers inline within the product selection step, keeping full context visible at once. Best for experienced sellers familiar with bundle architecture.',
        entryPath: '/opportunities',
        badge: 'Discarded',
        badgeVariant: 'warning',
        steps: [
            'Quote Header',
            'Product Selection + Tenant Config',
            'Pricing',
            'Billing Information',
            'Special Terms',
            'Review',
        ],
    },
    {
        id: 'version-b',
        label: 'Flow B',
        subtitle: 'Tenant Configuration as a dedicated step after product selection',
        description:
            'Product selection and tenant configuration are separated into distinct sequential steps, reducing cognitive load on each screen. Hypothesis: separation improves error recovery and task completion rates.',
        entryPath: '/opportunities',
        badge: 'Recommended',
        badgeVariant: 'recommended',
        steps: [
            'Quote Header',
            'Product Selection',
            'Tenant Configuration',
            'Pricing',
            'Billing Information',
            'Special Terms',
            'Review',
        ],
    },
    {
        id: 'version-c',
        label: 'Flow C',
        subtitle: 'Products auto-assign default org; inline tenant editing with proactive warnings',
        description:
            'Intelligent defaults auto-assign existing tenants to products. Sellers only intervene when exceptions arise, with proactive warnings (e.g., Slack downgrade). Hypothesis: defaults reduce time-to-complete.',
        entryPath: '/opportunities',
        badge: 'Discarded',
        badgeVariant: 'warning',
        steps: [
            'Quote Header',
            'Product Selection',
            'Pricing',
            'Billing Information',
            'Special Terms',
            'Review',
        ],
    },
    {
        id: 'version-d',
        label: 'Flow D',
        subtitle: 'Dropdown action menu per product row — clearer labels for new users',
        description:
            'Each product row exposes an action menu with labeled options, improving discoverability for less-experienced sellers without slowing down power users. Hypothesis: labeled actions reduce training burden.',
        entryPath: '/opportunities',
        badge: 'Discarded',
        badgeVariant: 'warning',
        steps: [
            'Quote Header',
            'Product Selection',
            'Pricing',
            'Billing Information',
            'Special Terms',
            'Review',
        ],
    },
];

export function getFlowById(id) {
    return FLOWS.find((f) => f.id === id) ?? FLOWS[0];
}
