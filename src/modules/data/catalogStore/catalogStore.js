const FORCE_COM_DEFAULT_ORG = {
    mode: 'existing',
    orgId: 'prod',
    orgDisplayId: '00D500000018fT5EAI',
    environment: 'Production',
    name: 'Acme Corp Production',
    type: 'Production',
};

const SLACK_DEFAULT_ORG = {
    mode: 'existing',
    orgId: 'slack-eg',
    orgDisplayId: 'T01EG23ABCD',
    environment: 'Slack Enterprise Grid',
    name: 'Acme Corp — Enterprise Grid',
    type: 'Enterprise Grid',
};

const CORE_SKUS = [
    'Data 360 Provisioning',
    'Salesforce Foundations',
    'Flex Entitlements - Core',
    'Slack Provisioning - Core & Advanced (Business+), 1:1 qty',
];
const ADVANCED_SKUS = [
    'Data 360 Provisioning',
    'Salesforce Foundations',
    'Flex Entitlements - Advanced',
    'Slack Provisioning - Core & Advanced (Business+), 1:1 qty',
    'Backup & Recover (10GB data / 10GB files)',
    'Archive (10GB data / 10GB files)',
];
const MAX_SKUS = [
    'Data 360 Provisioning',
    'Salesforce Foundations',
    'Flex Entitlements - Max',
    'Slack Provisioning - Max (Enterprise+), 1:1 qty',
    'Backup & Recover (10GB data / 10GB files)',
    'Archive (10GB data / 10GB files)',
    'Spiff Provisioning, 1:1 qty',
];

export const ALL_CATALOG_ITEMS = [
    // Parent SKUs — Sales & Service Cloud
    { id: 'p1', name: 'Sales & Service Cloud - Core', price: '$325/user/mo', type: 'parent', technicalSkus: CORE_SKUS, defaultOrg: FORCE_COM_DEFAULT_ORG, provider: 'force.com' },
    { id: 'p2', name: 'Sales & Service Cloud - Advanced', price: '$525/user/mo', type: 'parent', technicalSkus: ADVANCED_SKUS, defaultOrg: FORCE_COM_DEFAULT_ORG, provider: 'force.com' },
    { id: 'p3', name: 'Sales & Service Cloud - Max', price: '$700/user/mo', type: 'parent', technicalSkus: MAX_SKUS, defaultOrg: FORCE_COM_DEFAULT_ORG, provider: 'force.com' },
    // Parent SKUs — Sales Cloud
    { id: 'p4', name: 'Sales Cloud - Core', price: '$195/user/mo', type: 'parent', technicalSkus: CORE_SKUS, defaultOrg: FORCE_COM_DEFAULT_ORG, provider: 'force.com' },
    { id: 'p5', name: 'Sales Cloud - Advanced', price: '$395/user/mo', type: 'parent', technicalSkus: ADVANCED_SKUS, defaultOrg: FORCE_COM_DEFAULT_ORG, provider: 'force.com' },
    { id: 'p6', name: 'Sales Cloud - Max', price: '$550/user/mo', type: 'parent', technicalSkus: MAX_SKUS, defaultOrg: FORCE_COM_DEFAULT_ORG, provider: 'force.com' },
    // Parent SKUs — Service Cloud
    { id: 'p7', name: 'Service Cloud - Core', price: '$195/user/mo', type: 'parent', technicalSkus: CORE_SKUS, defaultOrg: FORCE_COM_DEFAULT_ORG, provider: 'force.com' },
    { id: 'p8', name: 'Service Cloud - Advanced', price: '$395/user/mo', type: 'parent', technicalSkus: ADVANCED_SKUS, defaultOrg: FORCE_COM_DEFAULT_ORG, provider: 'force.com' },
    { id: 'p9', name: 'Service Cloud - Max', price: '$550/user/mo', type: 'parent', technicalSkus: MAX_SKUS, defaultOrg: FORCE_COM_DEFAULT_ORG, provider: 'force.com' },
    // Bundled products
    { id: 'b1', name: 'Tableau Next (with Tableau Agent)', price: '$75/user/mo', type: 'bundled', technicalSkus: [], defaultOrg: FORCE_COM_DEFAULT_ORG, provider: 'force.com' },
    { id: 'b2', name: 'Premier Success', price: '$45/user/mo', type: 'bundled', technicalSkus: [], defaultOrg: FORCE_COM_DEFAULT_ORG, provider: 'force.com' },
    // Standalone Slack SKUs
    { id: 's1', name: 'Slack Business+', price: '$12.50/user/mo', type: 'parent', technicalSkus: [], defaultOrg: SLACK_DEFAULT_ORG, provider: 'slack-standard' },
    { id: 's2', name: 'Slack Enterprise Grid', price: '$22.50/user/mo', type: 'parent', technicalSkus: [], defaultOrg: SLACK_DEFAULT_ORG, provider: 'slack-grid' },
    // Standalone Spiff
    { id: 'sp1', name: 'Spiff (Incentive Compensation)', price: '$65/user/mo', type: 'parent', technicalSkus: [], defaultOrg: null, provider: 'spiff' },
    // A la carte — Agentforce add-ons
    { id: 'a1', name: 'Agentforce for Sales', price: '$125/user/mo', type: 'alacarte', technicalSkus: [], defaultOrg: FORCE_COM_DEFAULT_ORG, provider: 'force.com' },
    { id: 'a2', name: 'Agentforce for Service', price: '$125/user/mo', type: 'alacarte', technicalSkus: [], defaultOrg: FORCE_COM_DEFAULT_ORG, provider: 'force.com' },
    { id: 'a3', name: 'Agentforce for Field Service', price: '$125/user/mo', type: 'alacarte', technicalSkus: [], defaultOrg: FORCE_COM_DEFAULT_ORG, provider: 'force.com' },
    { id: 'a4', name: 'Agentforce for Industries', price: '$150/user/mo', type: 'alacarte', technicalSkus: [], defaultOrg: FORCE_COM_DEFAULT_ORG, provider: 'force.com' },
    { id: 'a5', name: 'Agentforce for CRM (Sales + Service)', price: '$150/user/mo', type: 'alacarte', technicalSkus: [], defaultOrg: FORCE_COM_DEFAULT_ORG, provider: 'force.com' },
    { id: 'a6', name: 'Agentforce for Sales & Service - Core', price: '$125/user/mo', type: 'alacarte', technicalSkus: [], defaultOrg: FORCE_COM_DEFAULT_ORG, provider: 'force.com' },
    { id: 'a7', name: 'Agentforce for Sales & Service - Advanced', price: '$175/user/mo', type: 'alacarte', technicalSkus: [], defaultOrg: FORCE_COM_DEFAULT_ORG, provider: 'force.com' },
];

/** Returns the technicalSkus for a given product ID, or [] if not found. */
export function getTechnicalSkusById(productId) {
    const item = ALL_CATALOG_ITEMS.find(p => p.id === productId);
    return item ? (item.technicalSkus || []) : [];
}
