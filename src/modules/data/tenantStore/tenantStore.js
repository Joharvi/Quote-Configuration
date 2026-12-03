// Maps technical SKU names (as used in ALL_CATALOG_ITEMS) to fulfillment provider display names
const TECHNICAL_SKU_PROVIDER_MAP = {
    'Data 360 Provisioning': 'force.com',
    'Salesforce Foundations': 'force.com',
    'Flex Entitlements - Core': 'force.com',
    'Flex Entitlements - Advanced': 'force.com',
    'Flex Entitlements - Max': 'force.com',
    'Slack Provisioning - Core & Advanced (Business+), 1:1 qty': 'Slack',
    'Slack Provisioning - Max (Enterprise+), 1:1 qty': 'Slack',
    'Backup & Recover (10GB data / 10GB files)': 'Backup & Recover',
    'Archive (10GB data / 10GB files)': 'Archive Next',
    'Spiff Provisioning, 1:1 qty': 'Spiff',
};

// Mock tenant availability per fulfillment provider
const CHILD_SKU_PROVIDER_TENANTS = {
    'force.com': {
        tenantCount: 1,
        tenants: [{ label: 'force.com-001', value: 'fc-001' }],
        defaultTenantId: 'fc-001',
    },
    'Slack': {
        tenantCount: 0,
        tenants: [],
        defaultTenantId: null,
    },
    'Backup & Recover': {
        tenantCount: 2,
        tenants: [
            { label: 'backup-prod-001', value: 'bkp-001' },
            { label: 'backup-sandbox-002', value: 'bkp-002' },
        ],
        defaultTenantId: null,
    },
    'Archive Next': {
        tenantCount: 1,
        tenants: [{ label: 'archive-001', value: 'arc-001' }],
        defaultTenantId: 'arc-001',
    },
    'Spiff': {
        tenantCount: 0,
        tenants: [],
        defaultTenantId: null,
    },
};

/**
 * Returns one row per unique fulfillment provider for the given technical SKU names.
 * Used by tenantConfigModal to render the Child SKUs section.
 */
export function getChildSkuProviders(technicalSkus) {
    if (!technicalSkus || technicalSkus.length === 0) return [];
    const seen = new Set();
    const result = [];
    for (const sku of technicalSkus) {
        const provider = TECHNICAL_SKU_PROVIDER_MAP[sku];
        if (provider && !seen.has(provider)) {
            seen.add(provider);
            const data = CHILD_SKU_PROVIDER_TENANTS[provider] || { tenantCount: 0, tenants: [], defaultTenantId: null };
            result.push({
                id: provider.replace(/[^a-z0-9]/gi, '-').toLowerCase(),
                providerName: provider,
                tenantCount: data.tenantCount,
                tenants: data.tenants,
                defaultTenantId: data.defaultTenantId,
            });
        }
    }
    return result;
}

export const ORGS = [
    {
        id: 'prod',
        orgId: '00D500000018fT5EAI',
        name: 'Acme Corp Production',
        type: 'Production',
        environment: 'Production',
        region: 'Hyperforce US-East',
        status: 'Active',
        provider: 'force.com',
        slackTierRank: 0,
    },
    {
        id: 'sandbox',
        orgId: '00D500000018fT5EBB',
        name: 'Acme Corp Sandbox',
        type: 'Sandbox',
        environment: 'Sandbox',
        region: 'Hyperforce US-East',
        status: 'Active',
        provider: 'force.com',
        slackTierRank: 0,
    },
    {
        id: 'slack-eg',
        orgId: 'T01EG23ABCD',
        name: 'Acme Corp — Enterprise Grid',
        type: 'Enterprise Grid',
        environment: 'Slack Enterprise Grid',
        region: 'US',
        status: 'Active',
        provider: 'slack',
        slackTierRank: 2,
    },
    {
        id: 'slack-bp',
        orgId: 'T02BP45EFGH',
        name: 'Acme Corp — Business+',
        type: 'Business+',
        environment: 'Slack Business+',
        region: 'US',
        status: 'Active',
        provider: 'slack',
        slackTierRank: 1,
    },
];

export function getOrgById(id) {
    return ORGS.find(o => o.id === id) || null;
}

export function getTenantSelectOptions() {
    return [
        { label: '— Select tenant —', value: '' },
        ...ORGS.map(o => ({ label: `${o.name} · ${o.environment}`, value: o.id })),
    ];
}

export function buildAssignmentFromOrg(org) {
    if (!org) return null;
    return {
        mode: 'existing',
        orgId: org.id,
        orgDisplayId: org.orgId,
        environment: org.environment,
        name: org.name,
        type: org.type,
    };
}
